import { Effect, FileSystem, Option, Path, Schema } from "effect";

import { FILE_KIND_DIRECTORIES } from "../../../../../shared/classify-package-paths.ts";
import {
  PACKAGE_MANIFEST_FILE,
  FORMAT_CONFIG_FILE,
} from "../../../../../shared/config-file-names.ts";
import type { MODULE_REQUEST_KINDS } from "../../../../../shared/module-request-syntax.ts";
import {
  PackageManifestFieldInvalid,
  SourceFileUnparsable,
} from "../../../../../shared/project-input-errors.ts";
import type { ModuleRequestUnresolvable } from "../../../../../shared/project-input-errors.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import {
  isDeclarationFile,
  isNamedLikeABunTest,
  isTopLevelScript,
  isRootSupportFile,
  isScript,
  moduleDirectoriesAmong,
  packagePathOf,
} from "../../../shared/classify-files-by-role.ts";
import { lineOfTheFirstLabel } from "../../../shared/count-the-line-of-an-offset.ts";
import {
  CUSTOM_CONDITIONS,
  effectiveCompilerOptions,
} from "../../../shared/query-the-typescript-project.ts";
import { packageEntrySourcesAmong } from "./find-package-entry-sources.ts";
import { makesATaskInItsDefaultExport } from "./recognise-task-default-exports.ts";

const { exportRoots, exportPlacement } = RULE_REGISTRY;

const CURRENT_DIRECTORY_PREFIX = /^\.\//u;

const fromPackageRoot = (importer: string, specifier: string) =>
  specifier.startsWith("/")
    ? specifier
    : `${"../".repeat(importer.split("/").length - 1) || "./"}${specifier.replace(CURRENT_DIRECTORY_PREFIX, "")}`;

const failedAlsoInTheImportBoundaryCheck = Effect.mapError(
  (failure: ModuleRequestUnresolvable) =>
    new exportPlacement.ImportUnresolvableInTheImportBoundaryCheck({
      request: failure.request,
      importingFile: failure.importingFile,
    }),
);

const moduleUsesIn = (
  path: string,
  {
    text,
    parsed,
    lineAt,
    moduleRequests,
  }: Effect.Success<ReturnType<ProjectModel["Service"]["sourceAt"]>>,
  resolve: (
    specifier: string,
  ) => Effect.Effect<
    string | undefined,
    ModuleRequestUnresolvable,
    Effect.Services<ReturnType<ProjectModel["Service"]["resolveModuleRequest"]>>
  >,
) =>
  Effect.gen(function* () {
    if (parsed.errors.length > 0) {
      return yield* new SourceFileUnparsable({
        file: path,
        ...lineOfTheFirstLabel(
          text,
          parsed.errors.flatMap((error) => error.labels),
        ),
        reason: parsed.errors.map((error) => error.message).join("; "),
      });
    }
    const uses: {
      readonly file: string;
      readonly names: readonly string[];
      readonly line: number;
      readonly kind: (typeof MODULE_REQUEST_KINDS)[number];
    }[] = [];
    const { requests } = yield* moduleRequests;
    for (const request of requests) {
      const specifier =
        request.base === "package" ? fromPackageRoot(path, request.specifier) : request.specifier;
      const isSkippedByTheImportBoundaryCheck = exportRoots.skipsBoundaryFailure(
        request.kind,
        isScript(request.specifier),
      );
      const resolution = resolve(specifier);
      const file = yield* isSkippedByTheImportBoundaryCheck
        ? resolution
        : resolution.pipe(failedAlsoInTheImportBoundaryCheck);
      if (file !== undefined) {
        uses.push({
          file,
          names: request.names,
          line: lineAt(request.locationStart),
          kind: request.typeOnly ? "type" : request.kind,
        });
      }
    }
    return { uses, parsed, text };
  });

export const findTheImporterGraph = (projectFile: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const packageDirectory = yield* fileSystem.realPath(path.dirname(projectFile));
    const { customConditions = [] } = yield* Schema.decodeEffect(CUSTOM_CONDITIONS)(
      yield* effectiveCompilerOptions(projectFile),
    );
    const { textRefused: isFormatConfigRefused } = yield* project.formatConfigIn(packageDirectory);
    const paths = (yield* project.checkedSourceFilesFor(projectFile)).filter(
      (file) => !isFormatConfigRefused || file !== FORMAT_CONFIG_FILE,
    );
    const known = new Set(paths);
    const knownPackagePathOf = (file: string) => {
      const relative = packagePathOf(path, packageDirectory, file);
      return known.has(relative) ? relative : undefined;
    };
    const resolverFor = (importer: string) => (specifier: string) =>
      project
        .resolveModuleRequest({
          request: specifier,
          importingFile: path.join(packageDirectory, importer),
          customConditions,
          projectDirectory: packageDirectory,
        })
        .pipe(
          Effect.map((resolved) =>
            resolved === undefined ? undefined : knownPackagePathOf(resolved.file),
          ),
        );
    const files = new Map<string, Effect.Success<ReturnType<typeof moduleUsesIn>>>();
    for (const file of paths) {
      const source = yield* project.sourceAt(path.join(packageDirectory, file));
      files.set(file, yield* moduleUsesIn(file, source, resolverFor(file)));
    }
    const listedFiles = yield* project.listedFilesIn(path.dirname(projectFile));
    const manifestFile = path.join(packageDirectory, PACKAGE_MANIFEST_FILE);
    const manifest = listedFiles.includes(PACKAGE_MANIFEST_FILE)
      ? yield* project.manifestAt(manifestFile)
      : undefined;
    const entrySources = yield* packageEntrySourcesAmong(packageDirectory, paths, manifest);
    const bunConfigPath = path.join(packageDirectory, exportRoots.bunConfigFile);
    const bunConfig = listedFiles.includes(exportRoots.bunConfigFile)
      ? yield* fileSystem.readFileString(bunConfigPath).pipe(Effect.asSome)
      : Option.none();
    const bunOptions = Option.isNone(bunConfig)
      ? {}
      : yield* exportRoots.decodeBunConfig(bunConfigPath, bunConfig.value);
    const knownPreload = (preload: string) =>
      knownPackagePathOf(path.join(packageDirectory, preload));
    const preloaded = exportRoots.preloadedBy(bunOptions.preload, knownPreload);
    const testPreloaded = exportRoots.preloadedBy(bunOptions.test?.preload, knownPreload);

    const reach = (
      seeds: Iterable<string>,
      isFollowed: (
        use: Effect.Success<ReturnType<typeof moduleUsesIn>>["uses"][number],
      ) => boolean = () => true,
    ) => {
      const reached = new Set<string>();
      const pending = [...seeds];
      for (const next of pending) {
        const parsed = files.get(next);
        const isUnreachedParsedFile = !reached.has(next) && parsed !== undefined;
        if (!isUnreachedParsedFile) {
          continue;
        }
        reached.add(next);
        pending.push(...parsed.uses.filter(isFollowed).map((use) => use.file));
      }
      return reached;
    };
    const { exportsAreReadFromOutside, roots } = exportRoots.exportsReadFromOutside(
      paths,
      entrySources,
      preloaded,
      testPreloaded,
      isTopLevelScript,
      isRootSupportFile,
    );
    const binaryEntries = (
      manifest === undefined ? [] : [...(yield* Effect.fromResult(manifest.binaryFiles))]
    ).flatMap((entry) => {
      const file = knownPackagePathOf(path.resolve(packageDirectory, entry));
      return file === undefined ? [] : [file];
    });
    const listedUnderBin = new Set(binaryEntries);
    const defaultExportsReadFromOutside = new Set(
      [...files].flatMap(([file, { parsed }]) => {
        const hasAnExternalLoader = exportRoots.hasExternalLoader(
          file,
          listedUnderBin.has(file),
          () => makesATaskInItsDefaultExport(parsed),
        );
        return hasAnExternalLoader ? [file] : [];
      }),
    );
    const scripts =
      manifest?.scripts === undefined
        ? {}
        : yield* Effect.fromResult(manifest.scripts.decoded).pipe(
            Effect.mapError(
              (error) =>
                new PackageManifestFieldInvalid({
                  path: manifestFile,
                  reason: `scripts must contain command strings. ${error.message}`,
                }),
            ),
          );
    const commandEntries = Object.values(scripts).flatMap((command) => {
      const file = exportRoots.fileFromCommand(command);
      const namesAScriptFile = file !== undefined && isScript(file);
      if (!namesAScriptFile) {
        return [];
      }
      const entry = knownPackagePathOf(path.resolve(packageDirectory, file));
      return entry === undefined ? [] : [entry];
    });
    const runnerSuites = paths.filter((file) => isNamedLikeABunTest(file));
    const runnerFixtures = reach(runnerSuites, (use) => use.kind !== "type");
    const reachable = reach([
      ...roots,
      ...binaryEntries,
      ...commandEntries,
      ...defaultExportsReadFromOutside,
      ...exportRoots.otherRoots(paths, isDeclarationFile),
    ]);
    const importers = new Map<string, Set<string>>();
    for (const [importer, parsed] of files) {
      const isCountedImporter = reachable.has(importer);
      for (const use of isCountedImporter ? parsed.uses : []) {
        if (exportRoots.countsUse(importer, use.file)) {
          importers.set(use.file, (importers.get(use.file) ?? new Set()).add(importer));
        }
      }
    }
    const importersOf = (file: string) => [...(importers.get(file) ?? [])];
    const moduleDirectories = new Set([
      ...Object.values(FILE_KIND_DIRECTORIES),
      ...moduleDirectoriesAmong(paths),
    ]);
    return {
      paths,
      files,
      entrySources,
      reach,
      exportsAreReadFromOutside,
      roots,
      defaultExportsReadFromOutside,
      runnerFixtures,
      binaryEntries,
      reachable,
      moduleDirectories,
      importersOf,
    };
  });
