import { Effect, FileSystem, Path, Result, Schema } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../../../shared/config-file-names.ts";
import {
  isFileSpecifier,
  fileNameOf,
} from "../../../../../shared/match-file-names-and-path-prefixes.ts";
import { URL_REQUESTS } from "../../../../../shared/module-request-syntax.ts";
import type { ModuleRequestUnresolvable } from "../../../../../shared/project-input-errors.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import {
  isScript,
  moduleDirectoriesAmong,
  packagePathOf,
} from "../../../shared/classify-files-by-role.ts";
import { ignoredPackagePathsAmong } from "../../../shared/list-ignored-files-imported-by-source.ts";
import {
  includedFiles,
  openTypeScriptProjects,
  programFiles,
  CUSTOM_CONDITIONS,
  effectiveCompilerOptions,
} from "../../../shared/query-the-typescript-project.ts";
import { importMetaFactsByFile } from "./find-module-filenames-used-to-build-paths.ts";
import { dependencyNamesIn } from "./read-import-dependency-names.ts";

const { importBoundaries } = RULE_REGISTRY;
const { violation: IMPORT_BOUNDARY_VIOLATION, restrictions } = importBoundaries;
const {
  ImportCaseMismatch,
  ImportOutsidePackage,
  ImportOfMissingIgnoredFile,
  ImportResolvesToNoFile,
} = importBoundaries.resolution;
const { DevDependencyImported, TestImported } = importBoundaries.visibility;

const NODE_MODULES_DIRECTORY = "node_modules";

const resultOfResolving = <Resolved, Requirements>(
  resolving: Effect.Effect<Resolved, ModuleRequestUnresolvable, Requirements>,
) =>
  resolving.pipe(
    Effect.map(Result.succeed),
    Effect.catchTag("ModuleRequestUnresolvable", (unresolvable) =>
      Effect.succeed(Result.fail(unresolvable)),
    ),
  );

export const findImportBoundaryViolations = (
  projectFile: string,
  openedProjects?: Effect.Effect<Effect.Success<ReturnType<typeof openTypeScriptProjects>>>,
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const { grants } = yield* project.lintConfigIn(path.dirname(projectFile));
    const boundaries = restrictions.boundariesFor(grants);
    const packageDirectory = yield* fileSystem.realPath(path.dirname(projectFile));
    const { customConditions = [] } = yield* Schema.decodeEffect(CUSTOM_CONDITIONS)(
      yield* effectiveCompilerOptions(projectFile),
    );
    const placeOf = (fileName: string) => {
      const relativePath = path.relative(packageDirectory, fileName);
      const segments = relativePath.split(path.sep);
      if (segments.includes(NODE_MODULES_DIRECTORY)) {
        return { scope: "installed" } as const;
      }
      const isOutsideThePackage = relativePath.startsWith("..") || path.isAbsolute(relativePath);
      if (isOutsideThePackage) {
        return { scope: "outside" } as const;
      }
      const packagePath = segments.join("/");
      return { scope: "local", packagePath, kind: project.fileKindOf(packagePath) } as const;
    };
    const checkedFiles = yield* project.checkedSourceFilesFor(projectFile);
    const projects = yield* openedProjects ?? openTypeScriptProjects(projectFile);
    const importMetaFacts = yield* importMetaFactsByFile(packageDirectory, projects);
    const dependencies = yield* dependencyNamesIn(packageDirectory);
    const typeCheckedFiles = new Set(yield* programFiles(projectFile));
    const includedByTheProject = yield* includedFiles(projectFile);
    const moduleDirectories = moduleDirectoriesAmong(checkedFiles);
    const violations = new Map<string, typeof IMPORT_BOUNDARY_VIOLATION.Type>();
    const unresolved: {
      location: string;
      specifier: string;
      missingPath: string;
      isTypeChecked: boolean;
      isReportedByNoRequireImports: boolean;
    }[] = [];
    const addViolation = (found: typeof IMPORT_BOUNDARY_VIOLATION.Type) =>
      violations.set(`${found.location} ${found.message}`, found);
    const violationsIn = (displayName: string) =>
      Effect.gen(function* () {
        const found: (typeof IMPORT_BOUNDARY_VIOLATION.Type)[] = [];
        const add = (violation: typeof IMPORT_BOUNDARY_VIOLATION.Type) => {
          found.push(violation);
        };
        const unresolvedInFile = new Array<(typeof unresolved)[number]>();
        const importingFile = path.join(packageDirectory, displayName);
        const { parsed, lineAt, moduleRequests } = yield* project.sourceAt(importingFile);
        const kind = project.fileKindOf(displayName);
        const policy = importBoundaries.policyByKind[kind];
        const bans = restrictions.bansForImporter(boundaries, displayName, kind);
        const typedFacts = importMetaFacts.get(displayName);
        found.push(
          ...importBoundaries.urls.violationsIn(
            parsed,
            (start) => `${displayName}:${lineAt(start)}`,
            typedFacts,
          ),
        );
        const { requests, reportedByNoRequireImports } = yield* moduleRequests;
        const aliasedResolutions = (typedFacts?.literalResolutions ?? []).map(
          ({ start, specifier }) => ({ kind: "resolve" as const, specifier, start }),
        );
        for (const request of [...requests, ...aliasedResolutions]) {
          const isWriteDestination =
            request.kind === "url" && (typedFacts?.writeDestinations.has(request.start) ?? false);
          const isNoImport = request.kind === "build" || isWriteDestination;
          if (isNoImport) {
            continue;
          }
          const resolvesAPackage =
            request.kind === "resolve" && !isFileSpecifier(request.specifier);
          const isUrlToNonScript =
            URL_REQUESTS.has(request.kind) && !isScript(request.specifier) && !resolvesAPackage;
          if (isUrlToNonScript) {
            continue;
          }
          const location = `${displayName}:${lineAt(request.start)}`;
          const isTypeChecked =
            importBoundaries.checksResolutionOf(request.kind) && typeCheckedFiles.has(displayName);
          const specifierText = request.specifier;
          const resolution = {
            request: specifierText,
            importingFile,
            customConditions,
            projectDirectory: packageDirectory,
          };
          const resolvedOrUnresolvable = yield* resultOfResolving(
            project.resolveModuleRequest(resolution),
          );
          if (Result.isFailure(resolvedOrUnresolvable)) {
            add(resolvedOrUnresolvable.failure);
            continue;
          }
          const resolved = resolvedOrUnresolvable.success;
          if (resolved === undefined) {
            if (isFileSpecifier(specifierText)) {
              unresolvedInFile.push({
                location,
                specifier: specifierText,
                missingPath: packagePathOf(
                  path,
                  packageDirectory,
                  path.resolve(path.dirname(importingFile), specifierText),
                ),
                isTypeChecked,
                isReportedByNoRequireImports: reportedByNoRequireImports.has(request.start),
              });
            }
            continue;
          }
          const written = path.resolve(path.dirname(importingFile), specifierText);
          const importedFile = path.relative(packageDirectory, resolved.file);
          const differsFromWrittenPathOnlyInCase =
            !(isTypeChecked && includedByTheProject.has(importedFile)) &&
            isFileSpecifier(specifierText) &&
            importBoundaries.isCaseMismatch(written, resolved.file);
          if (differsFromWrittenPathOnlyInCase) {
            add(
              new ImportCaseMismatch({
                location,
                specifier: specifierText,
                importedFile,
              }),
            );
          }
          const isUrlLoad = request.kind === "url" || request.kind === "launch";
          const { packageName, packageRoot } = resolved;
          const requestedPackage = importBoundaries.barePackageOf(specifierText);
          const isDeclaredDependency =
            requestedPackage !== undefined && dependencies.declared.has(requestedPackage);
          const dependencyName = isDeclaredDependency ? requestedPackage : packageName;
          const isDevOnlyPackageImportedBySource =
            !isUrlLoad &&
            !policy.mayImportDevDependencies &&
            dependencyName !== null &&
            packageRoot !== packageDirectory &&
            dependencies.devOnly.has(dependencyName);
          if (isDevOnlyPackageImportedBySource) {
            add(
              new DevDependencyImported({
                location,
                specifier: specifierText,
                packageName: dependencyName,
              }),
            );
          }
          const place = placeOf(resolved.file);
          const packageRequestOrUnresolvable = yield* resultOfResolving(
            project.packageRequestBehindSubpathImport(resolution),
          );
          if (Result.isFailure(packageRequestOrUnresolvable)) {
            add(packageRequestOrUnresolvable.failure);
            continue;
          }
          const packageRequest = packageRequestOrUnresolvable.success;
          const importedThroughPackage = importBoundaries.importsPackageEntry(
            packageRequest ?? specifierText,
            resolved,
          );
          const importsFileOutsidePackage = place.scope === "outside" && !importedThroughPackage;
          if (importsFileOutsidePackage) {
            add(
              new ImportOutsidePackage({
                location,
                specifier: specifierText,
                importedFile: resolved.file,
              }),
            );
          }
          if (place.scope !== "local") {
            continue;
          }
          const importedPath = place.packagePath;
          const isRefusedTestImport = place.kind === "test" && !policy.mayImportTests;
          if (isRefusedTestImport) {
            add(new TestImported({ location, importedPath }));
          }
          if (isUrlLoad) {
            continue;
          }
          const crossedBans = restrictions.crossedBans(bans, importedPath, place.kind);
          for (const ban of crossedBans) {
            add(
              new restrictions.Crossed({
                location,
                importedPath,
                grantPath: ban.grantPath,
                target: ban.target,
              }),
            );
          }
          if (isRefusedTestImport) {
            continue;
          }
          const isResolvedIntoAnotherPackage =
            packageRoot !== null && packageRoot !== packageDirectory;
          const isExemptFromVisibilityCheck =
            crossedBans.some((ban) => ban.isBuiltIn) ||
            (importedThroughPackage && packageRoot !== packageDirectory) ||
            fileNameOf(importedPath) === PACKAGE_MANIFEST_FILE ||
            policy.seesPastModuleBoundaries({
              path: importedPath,
              kind: place.kind,
              isInAnotherPackage: isResolvedIntoAnotherPackage,
              moduleDirectories,
            });
          const hidden = isExemptFromVisibilityCheck
            ? undefined
            : importBoundaries.visibilityViolationOf(
                displayName,
                importedPath,
                moduleDirectories,
                location,
                isResolvedIntoAnotherPackage
                  ? packagePathOf(path, packageDirectory, packageRoot)
                  : undefined,
              );
          if (hidden !== undefined) {
            add(hidden);
          }
        }
        return { found, unresolvedInFile };
      });
    const scannedFiles = yield* Effect.forEach(checkedFiles, violationsIn, {
      concurrency: "unbounded",
    });
    for (const { found, unresolvedInFile } of scannedFiles) {
      for (const violation of found) {
        addViolation(violation);
      }
      unresolved.push(...unresolvedInFile);
    }
    const ignored = new Set(
      yield* ignoredPackagePathsAmong(
        unresolved.map(({ missingPath }) => missingPath),
        packageDirectory,
      ),
    );
    for (const {
      location,
      specifier,
      missingPath,
      isTypeChecked,
      isReportedByNoRequireImports,
    } of unresolved) {
      const isReportedByTheTypeCheckOrNoRequireImports =
        isTypeChecked || isReportedByNoRequireImports;
      if (ignored.has(missingPath)) {
        addViolation(new ImportOfMissingIgnoredFile({ location, specifier, missingPath }));
      } else if (!isReportedByTheTypeCheckOrNoRequireImports) {
        addViolation(new ImportResolvesToNoFile({ location, specifier }));
      }
    }
    if (violations.size > 0) {
      return yield* new importBoundaries.Failure({ violations: [...violations.values()] });
    }
  }).pipe(Effect.scoped);
