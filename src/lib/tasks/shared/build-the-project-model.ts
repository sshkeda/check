import { Cache, Context, Effect, FileSystem, Layer, Option, Path } from "effect";
import { parseSync } from "oxc-parser";

import { fileKindOf } from "../../../shared/classify-package-paths.ts";
import { PACKAGE_MANIFEST_FILE } from "../../../shared/config-file-names.ts";
import { ModuleRequestUnresolvable } from "../../../shared/project-input-errors.ts";
import { projectDirectory as checkedProjectDirectory } from "../../project-directory/index.ts";
import { isScript, packagePathOf } from "./classify-files-by-role.ts";
import { lineNumbersIn } from "./count-the-line-of-an-offset.ts";
import { moduleRequestsIn } from "./find-module-requests.ts";
import { writeDestinationsByFile } from "./find-module-urls-written-to-files.ts";
import { enclosingPackageManifestsOf } from "./find-named-package-manifests.ts";
import { packageTargetOfSubpathImport } from "./find-subpath-import-targets.ts";
import { findIgnoredImportedFiles } from "./list-ignored-files-imported-by-source.ts";
import {
  isInsideAnyDirectory,
  listedPackageFiles,
  nestedPackageDirectoriesAmong,
  nestedPackageDirectoriesWithARun,
} from "./list-package-files.ts";
import { TYPESCRIPT_PROJECT_FILE } from "./load-typescript-project.ts";
import { ProjectQueryCachesLive } from "./provide-project-query-caches.ts";
import {
  checkedSourceFilesAmong,
  openTypeScriptProjects,
  programFiles,
} from "./query-the-typescript-project.ts";
import { ProjectConfigs } from "./read-project-configs.ts";
import { readProjectManifest } from "./read-project-manifest.ts";
import { ModuleResolutions } from "./resolve-module-requests.ts";

const SUBPATH_IMPORT_PREFIX = "#";

const CHECKED_PROJECT = ".";

const readSourceText = (file: string) =>
  FileSystem.FileSystem.use((fileSystem) => fileSystem.readFileString(file));

const sourceFactsOf = (file: string, text: string) =>
  Effect.gen(function* () {
    const parsed = parseSync(file, text);
    const moduleRequests = yield* Effect.cached(Effect.sync(() => moduleRequestsIn(parsed)));
    return { text, parsed, lineAt: lineNumbersIn(text), moduleRequests } as const;
  });

export const readProjectSource = (file: string) =>
  Effect.flatMap(readSourceText(file), (text) => sourceFactsOf(file, text));

const makeProjectModel = Effect.gen(function* () {
  const path = yield* Path.Path;
  const fileSystem = yield* FileSystem.FileSystem;
  const resolutions = yield* ModuleResolutions;
  const configs = yield* ProjectConfigs;
  const inventories = yield* Cache.make({
    capacity: Infinity,
    lookup: (directory: string) => listedPackageFiles(directory, []),
  });
  const inventoryIn = (directory: string) => Cache.get(inventories, path.resolve(directory));
  const listedFilesIn = (directory: string) =>
    Effect.map(inventoryIn(directory), ({ packageFiles }) => packageFiles);
  const checked = yield* Cache.make({
    capacity: Infinity,
    lookup: (projectFile: string) =>
      listedFilesIn(path.dirname(projectFile)).pipe(
        Effect.flatMap((files) => checkedSourceFilesAmong(projectFile, files)),
      ),
  });
  const manifests = yield* Cache.make({ capacity: Infinity, lookup: readProjectManifest });
  const texts = yield* Cache.make({ capacity: Infinity, lookup: readSourceText });
  const textAt = (file: string) => Cache.get(texts, path.resolve(file));
  const sources = yield* Cache.make({
    capacity: Infinity,
    lookup: (file: string) => Effect.flatMap(textAt(file), (text) => sourceFactsOf(file, text)),
  });
  const sourceAt = (file: string) => Cache.get(sources, path.resolve(file));
  const checkedSourceFilesFor = (projectFile: string) =>
    Cache.get(checked, path.normalize(projectFile));
  const ignoredImports = yield* Cache.make({
    capacity: Infinity,
    lookup: (projectFile: string) =>
      Effect.flatMap(checkedSourceFilesFor(projectFile), (files) =>
        findIgnoredImportedFiles(
          projectFile,
          files,
          sourceAt,
          resolutions.resolveModuleRequest,
          (packageDirectory) =>
            Effect.flatMap(openTypeScriptProjects(projectFile), (projects) =>
              writeDestinationsByFile(packageDirectory, projects),
            ),
        ),
      ),
  });
  const ignoredFilesImportedIn = (projectFile: string) =>
    Cache.get(ignoredImports, path.normalize(projectFile));
  const packageDirectoriesWithARun = Effect.gen(function* () {
    const checkedProject = yield* checkedProjectDirectory;
    const { nestedPackageDirectories } = yield* inventoryIn(checkedProject);
    return nestedPackageDirectoriesWithARun(nestedPackageDirectories).map((nested) =>
      path.resolve(checkedProject, nested),
    );
  });
  const lintedFileSetAmong = (
    directory: string,
    tracked: readonly string[],
    compiled: readonly string[],
    candidates: readonly string[],
  ) =>
    Effect.gen(function* () {
      const isOwnedByItsListedPath = new Set([...tracked, ...compiled]);
      const unowned = [...new Set(candidates)].filter((file) => !isOwnedByItsListedPath.has(file));
      const packageDirectory = path.resolve(directory);
      const packagesWithARun = new Set(
        (yield* packageDirectoriesWithARun).map((nested) =>
          packagePathOf(path, packageDirectory, nested),
        ),
      );
      const nestedPackagesWithARun = (yield* nestedPackageDirectoriesAmong(
        directory,
        unowned,
      )).filter((nested) => packagesWithARun.has(nested));
      const insideNestedPackages = new Set(
        unowned.filter((file) => isInsideAnyDirectory(file, nestedPackagesWithARun)),
      );
      const realDirectory = yield* fileSystem.realPath(directory);
      return {
        linted: [...new Set([...tracked, ...compiled, ...candidates])]
          .filter((file) => !insideNestedPackages.has(file))
          .toSorted(),
        insideNestedPackages: [...insideNestedPackages].map((file) =>
          path.join(realDirectory, file),
        ),
      };
    });
  const ownLintedFileSets = yield* Cache.make({
    capacity: Infinity,
    lookup: (projectFile: string) =>
      Effect.gen(function* () {
        const directory = path.dirname(projectFile);
        const tracked = (yield* listedFilesIn(directory)).filter((file) => isScript(file));
        const compiled = yield* programFiles(projectFile);
        const imported = yield* Effect.filter(
          (yield* ignoredFilesImportedIn(projectFile)).filter((file) => isScript(file)),
          (file) => fileSystem.exists(path.join(directory, file)),
        );
        const own = yield* lintedFileSetAmong(directory, tracked, compiled, imported);
        return { tracked, compiled, imported, ...own } as const;
      }),
  });
  const ownLintedFileSetFor = (projectFile: string) =>
    Cache.get(ownLintedFileSets, path.normalize(projectFile));
  const filesHandedDownTo = (directory: string) =>
    Effect.gen(function* () {
      const checkedProject = yield* checkedProjectDirectory;
      const packageDirectory = path.resolve(directory);
      const { nestedPackageDirectories } = yield* inventoryIn(checkedProject);
      const enclosingPackages = [CHECKED_PROJECT, ...nestedPackageDirectories].filter(
        (enclosing) => {
          const inside = path.relative(path.resolve(checkedProject, enclosing), packageDirectory);
          return inside !== "" && !inside.startsWith("..") && !path.isAbsolute(inside);
        },
      );
      const handedDownByEach = yield* Effect.forEach(enclosingPackages, (enclosing) =>
        ownLintedFileSetFor(path.join(checkedProject, enclosing, TYPESCRIPT_PROJECT_FILE)).pipe(
          Effect.map(({ insideNestedPackages }) => insideNestedPackages),
          Effect.catchTags({
            TypeScriptProjectFileMissing: () => Effect.succeed([]),
            TypeScriptConfigUnparsable: () => Effect.succeed([]),
            ProjectReferencesUndecodable: () => Effect.succeed([]),
            AbsoluteProjectReference: () => Effect.succeed([]),
            ProgramFilesOutsideProject: () => Effect.succeed([]),
          }),
        ),
      );
      const handedDown = handedDownByEach.flat();
      const realDirectory = yield* fileSystem.realPath(directory);
      return handedDown
        .map((real) => packagePathOf(path, realDirectory, real))
        .filter((file) => !file.startsWith(".."));
    });
  const lintedFiles = yield* Cache.make({
    capacity: Infinity,
    lookup: (projectFile: string) =>
      Effect.gen(function* () {
        const directory = path.dirname(projectFile);
        const own = yield* ownLintedFileSetFor(projectFile);
        const handedDown = yield* filesHandedDownTo(directory);
        if (handedDown.length === 0) {
          return own.linted;
        }
        const withHandedDown = yield* lintedFileSetAmong(directory, own.tracked, own.compiled, [
          ...own.imported,
          ...handedDown,
        ]);
        return withHandedDown.linted;
      }),
  });
  const ownedFiles = yield* Cache.make({
    capacity: Infinity,
    lookup: (directory: string) =>
      Effect.flatMap(listedFilesIn(directory), (files) =>
        configs.ownedFilesAmong(directory, files),
      ),
  });
  const subpathManifests = yield* Cache.make({
    capacity: Infinity,
    lookup: ([directory, projectDirectory]: readonly [string, string]) =>
      Effect.findFirst(enclosingPackageManifestsOf(directory, projectDirectory), fileSystem.exists),
  });
  const manifestAt = (file: string) => Cache.get(manifests, path.resolve(file));
  const subpathTargets = yield* Cache.make({
    capacity: Infinity,
    lookup: ({
      request,
      importingFile,
      customConditions,
      projectDirectory,
    }: Parameters<typeof resolutions.resolveModuleRequest>[0]) =>
      Effect.gen(function* () {
        const file = yield* Cache.get(subpathManifests, [
          path.dirname(importingFile),
          projectDirectory,
        ]);
        if (Option.isNone(file)) {
          return;
        }
        const { object } = yield* manifestAt(file.value);
        const { imports } = yield* Effect.fromResult(object);
        return packageTargetOfSubpathImport(request, customConditions, imports);
      }).pipe(
        Effect.mapError(
          (error) =>
            new ModuleRequestUnresolvable({ request, importingFile, reason: error.message }),
        ),
      ),
  });
  return {
    ...resolutions,
    packageRequestBehindSubpathImport: (
      request: Parameters<typeof resolutions.resolveModuleRequest>[0],
    ) =>
      request.request.startsWith(SUBPATH_IMPORT_PREFIX)
        ? Cache.get(subpathTargets, request)
        : Effect.undefined,
    textAt,
    sourceAt,
    fileKindOf,
    ...configs,
    ownedFilesIn: (directory: string) => Cache.get(ownedFiles, path.resolve(directory)),
    inventoryIn,
    listedFilesIn,
    checkedSourceFilesFor,
    ignoredFilesImportedIn,
    lintedFilesFor: (projectFile: string) => Cache.get(lintedFiles, path.normalize(projectFile)),
    manifestAt,
    rootManifestIn: (directory: string) =>
      Effect.flatMap(listedFilesIn(directory), (files) =>
        files.includes(PACKAGE_MANIFEST_FILE)
          ? manifestAt(path.join(directory, PACKAGE_MANIFEST_FILE))
          : Effect.undefined,
      ),
  } as const;
});

export class ProjectModel extends Context.Service<
  ProjectModel,
  Effect.Success<typeof makeProjectModel>
>()("@sshkeda/check/ProjectModel") {}

export const ProjectModelLive = Layer.effect(ProjectModel, makeProjectModel).pipe(
  Layer.provideMerge(ProjectQueryCachesLive),
);

const WORKER_PROJECT_LAYERS = Layer.makeMemoMapUnsafe();

export const ProjectModelForWorker = Layer.fromBuild((_memoMap, scope) =>
  Layer.buildWithMemoMap(ProjectModelLive, WORKER_PROJECT_LAYERS, scope),
);
