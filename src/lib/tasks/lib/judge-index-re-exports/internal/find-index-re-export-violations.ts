import { Effect, FileSystem, Option, Path, Result } from "effect";
import type { ResolveResult } from "oxc-resolver";

import {
  directoryHolding,
  fileNameOf,
  INTERNAL_DIRECTORY_NAME,
  isEntryFileName,
} from "../../../../../shared/match-file-names-and-path-prefixes.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import {
  directoriesAFailedResolutionReads,
  resolutionNamesNoFile,
} from "../../../shared/find-named-package-manifests.ts";
import type { PackageManifestUnreadable } from "../../../shared/project-config-and-tool-errors.ts";

const { indexReExports } = RULE_REGISTRY;

const relativePathFrom = (directory: string, file: string) => {
  const directorySegments = directory.split("/");
  const fileSegments = file.split("/");
  const differingSegment = directorySegments.findIndex(
    (segment, at) => segment !== fileSegments[at],
  );
  const firstOwnSegment = differingSegment === -1 ? directorySegments.length : differingSegment;
  const parents = directorySegments.slice(firstOwnSegment).map(() => "..");
  const start = parents.length === 0 ? "." : parents.join("/");
  return [start, ...fileSegments.slice(firstOwnSegment)].join("/");
};

const realIndexOf = Effect.fn("realIndexOf")(function* (indexFile: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const file = yield* fileSystem.realPath(indexFile);
  const directory = directoryHolding(file);
  const project = yield* ProjectModel;
  return { file, directory, namedPackage: yield* project.namedPackageForIndex(directory) };
});

const badManifestOf = (directory: string, failure: PackageManifestUnreadable) =>
  ({
    judgment: indexReExports.messages.badManifest(
      relativePathFrom(directory, failure.location),
      failure.reason,
    ),
  }) as const;

const unresolvedFactOf = Effect.fn("unresolvedFactOf")(function* (
  index: Effect.Success<ReturnType<typeof realIndexOf>>,
  request: string,
  resolved: ResolveResult,
) {
  const project = yield* ProjectModel;
  for (const directory of directoriesAFailedResolutionReads({
    importingFile: index.file,
    request,
  })) {
    const named = yield* project.namedPackageForIndex(directory);
    if (Result.isFailure(named)) {
      return badManifestOf(index.directory, named.failure);
    }
  }
  const reason = resolved.error ?? "returned no file and no error";
  return resolutionNamesNoFile(resolved, reason)
    ? undefined
    : ({ judgment: indexReExports.messages.unresolvable(reason) } as const);
});

const resolvedFactOf = Effect.fn("resolvedFactOf")(function* (
  index: Effect.Success<ReturnType<typeof realIndexOf>>,
  source: string,
) {
  if (indexReExports.isBuiltInModule(source)) {
    return { judgment: indexReExports.messages.fromPackage() } as const;
  }
  const project = yield* ProjectModel;
  const resolved = yield* project.resolveIndexRequest(index.file, source);
  const file = resolved.path;
  if (file === undefined) {
    return yield* unresolvedFactOf(index, source, resolved);
  }
  if (Result.isFailure(index.namedPackage)) {
    return badManifestOf(index.directory, index.namedPackage.failure);
  }
  const filePackage = yield* project.namedPackageForIndex(directoryHolding(file));
  if (Result.isFailure(filePackage)) {
    return badManifestOf(index.directory, filePackage.failure);
  }
  const isInAnotherPackage =
    Option.getOrNull(filePackage.success) !== Option.getOrNull(index.namedPackage.success);
  return indexReExports.judgeResolvedFile(index.directory, file, isInAnotherPackage);
});

const exportedName = (name: {
  readonly type: string;
  readonly name?: string;
  readonly value?: string;
}) => name.name ?? name.value;

const exportsOwnInternalNames = Effect.fn("exportsOwnInternalNames")(function* (
  index: Effect.Success<ReturnType<typeof realIndexOf>>,
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const project = yield* ProjectModel;
  const { parsed } = yield* project.sourceAt(index.file);
  const hasStatements = parsed.errors.length === 0 && parsed.program.body.length > 0;
  if (!hasStatements) {
    return false;
  }
  for (const statement of parsed.program.body) {
    if (statement.type !== "ExportNamedDeclaration") {
      return false;
    }
    const { source } = statement;
    const isDirectReExport = source !== null && statement.declaration === null;
    if (!isDirectReExport) {
      return false;
    }
    const fact = yield* resolvedFactOf(index, source.value);
    const isAllowedReExport = fact !== undefined && "file" in fact;
    if (!isAllowedReExport) {
      return false;
    }
    const ownInternalDirectory = `${index.directory}/${INTERNAL_DIRECTORY_NAME}`;
    const isInOwnInternalDirectory =
      directoryHolding(yield* fileSystem.realPath(fact.file)) === ownInternalDirectory;
    const exportsUnrenamedNames =
      statement.specifiers.length > 0 &&
      statement.specifiers.every(
        (specifier) => exportedName(specifier.local) === exportedName(specifier.exported),
      );
    const isOwnInternalReExport = exportsUnrenamedNames && isInOwnInternalDirectory;
    if (!isOwnInternalReExport) {
      return false;
    }
  }
  return true;
});

const exportsChildModuleNamespace = Effect.fn("exportsChildModuleNamespace")(function* (
  index: Effect.Success<ReturnType<typeof realIndexOf>>,
  source: string,
) {
  if (!indexReExports.isNamespaceIndex(source)) {
    return false;
  }
  const project = yield* ProjectModel;
  const resolved = (yield* project.resolveIndexRequest(index.file, source)).path;
  if (resolved === undefined) {
    return false;
  }
  const child = yield* realIndexOf(resolved);
  const isOwnChildIndex = child.file === `${index.directory}/${source.slice("./".length)}`;
  const isSamePackage =
    Result.isSuccess(index.namedPackage) &&
    Result.isSuccess(child.namedPackage) &&
    Option.getOrNull(index.namedPackage.success) === Option.getOrNull(child.namedPackage.success);
  const isOwnChildModule = isOwnChildIndex && isSamePackage;
  return isOwnChildModule && (yield* exportsOwnInternalNames(child));
});

export const indexReExportJudgmentsOf = Effect.fn("indexReExportJudgmentsOf")(function* (
  indexFile: string,
  { parsed: { program }, text }: Effect.Success<ReturnType<ProjectModel["Service"]["sourceAt"]>>,
) {
  const judgments: { readonly start: number; readonly judgment: string }[] = [];
  const exportsFromAModule = program.body.some(
    (statement) =>
      (statement.type === "ExportNamedDeclaration" && statement.source !== null) ||
      (statement.type === "ExportAllDeclaration" && statement.exported !== null),
  );
  if (!exportsFromAModule) {
    return judgments;
  }
  const index = yield* realIndexOf(indexFile);
  for (const statement of program.body) {
    if (statement.type === "ExportAllDeclaration") {
      const namespace = statement.exported;
      const namespaceSource = statement.source.value;
      const isChildModuleNamespace =
        namespace === null || (yield* exportsChildModuleNamespace(index, namespaceSource));
      if (!isChildModuleNamespace) {
        judgments.push({
          start: statement.start,
          judgment: indexReExports.namespaceJudgment(
            text.slice(namespace.start, namespace.end),
            namespaceSource,
          ),
        });
      }
      continue;
    }
    const isExportFrom = statement.type === "ExportNamedDeclaration" && statement.source !== null;
    if (!isExportFrom) {
      continue;
    }
    const source = statement.source?.value ?? "";
    const fact = yield* resolvedFactOf(index, source);
    if (fact === undefined) {
      continue;
    }
    if ("judgment" in fact) {
      judgments.push({
        start: statement.start,
        judgment: indexReExports.directJudgment(source, fact.judgment),
      });
      continue;
    }
    for (const specifier of statement.specifiers) {
      const local = exportedName(specifier.local);
      const exported = exportedName(specifier.exported);
      if (local !== exported) {
        judgments.push({
          start: specifier.start,
          judgment: indexReExports.renamedJudgment(
            source,
            text.slice(specifier.local.start, specifier.local.end),
            text.slice(specifier.exported.start, specifier.exported.end),
          ),
        });
      }
    }
  }
  return judgments;
});

export const findIndexReExportViolations = (projectFile: string) =>
  Effect.gen(function* () {
    const project = yield* ProjectModel;
    const path = yield* Path.Path;
    const packageDirectory = path.dirname(projectFile);
    const indexFiles = (yield* project.ownedFilesAmong(
      packageDirectory,
      yield* project.checkedSourceFilesFor(projectFile),
    )).filter((file) => isEntryFileName(fileNameOf(file)));
    const violations = yield* Effect.forEach(indexFiles, (displayName) =>
      Effect.gen(function* () {
        const file = path.join(packageDirectory, displayName);
        const source = yield* project.sourceAt(file);
        const judgments = yield* indexReExportJudgmentsOf(file, source);
        return judgments.map(
          ({ start, judgment }) =>
            new indexReExports.Violation({
              location: `${displayName}:${source.lineAt(start)}`,
              judgment,
            }),
        );
      }),
    );
    const found = violations.flat();
    if (found.length > 0) {
      return yield* new indexReExports.Failure({ violations: found });
    }
  });
