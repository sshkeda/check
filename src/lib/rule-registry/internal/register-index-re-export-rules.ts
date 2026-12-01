import { isBuiltin } from "node:module";

import { Schema } from "effect";

import { listedViolations } from "../../../shared/format-reported-failures.ts";
import {
  INTERNAL_DIRECTORY_NAME,
  isWithin,
  LAYOUT_DIRECTORY_NAMES,
  SHARED_DIRECTORY_NAME,
} from "../../../shared/match-file-names-and-path-prefixes.ts";
import { nodeBuiltinNameOf } from "../../../shared/normalize-node-builtin-module-specifiers.ts";

class IndexReExportRefused extends Schema.TaggedError<IndexReExportRefused>()(
  "IndexReExportRefused",
  { location: Schema.String, judgment: Schema.String },
) {
  public override get message() {
    return this.judgment;
  }
}

class IndexReExportsRefused extends Schema.TaggedError<IndexReExportsRefused>()(
  "IndexReExportsRefused",
  { violations: Schema.Array(IndexReExportRefused) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const OWN_LAYOUT_DIRECTORIES = `${INTERNAL_DIRECTORY_NAME}/ and ${SHARED_DIRECTORY_NAME}/`;
const RE_EXPORTABLE_EXTENSIONS = ".ts or .tsx";
const RE_EXPORTABLE_FILE = /^.+\.tsx?$/u;
const INDEX_FILE = /^index(?:\.d)?\.tsx?$/u;
const NAMESPACE_INDEX = /^\.\/lib\/[^/.][^/]*\/index\.tsx?$/u;
const INSTALLED_PACKAGES_DIRECTORY = "node_modules";
const DECLARATION_FILE_EXTENSION = ".d.ts";
const BUN_BUILT_IN_MODULES: ReadonlySet<string> = new Set([
  "bun",
  "bun:ffi",
  "bun:jsc",
  "bun:sqlite",
  "bun:test",
]);

const isBuiltInModule = (specifier: string) =>
  isBuiltin(nodeBuiltinNameOf(specifier)) || BUN_BUILT_IN_MODULES.has(specifier);

const FACTS = {
  fromPackage: () => "re-exports a package or built-in",
  fromOutsideLayout: () => `re-exports a file outside this index's own ${OWN_LAYOUT_DIRECTORIES}`,
  fromLayoutSubdirectory: (directory: string) =>
    `re-exports a file in a subdirectory of ${directory}/`,
  fromOtherExtension: () => `re-exports a file without a ${RE_EXPORTABLE_EXTENSIONS} extension`,
  fromLayoutIndex: () => "re-exports an index file",
  fromDeclarationFile: () => "re-exports a declaration file",
  badManifest: (manifest: string, reason: string) =>
    `cannot be judged, since ${manifest} cannot be read as a package.json: ${reason}`,
  unresolvable: (reason: string) => `cannot be judged, since the resolver failed: ${reason}`,
} as const;

const judgeResolvedFile = (indexDirectory: string, file: string, isInAnotherPackage: boolean) => {
  const indexSegments = indexDirectory.split("/");
  const fileSegments = file.split("/");
  const firstOwnSegment = fileSegments.findIndex((segment, at) => segment !== indexSegments[at]);
  const isFromAPackage =
    fileSegments.slice(firstOwnSegment).includes(INSTALLED_PACKAGES_DIRECTORY) ||
    isInAnotherPackage;
  if (isFromAPackage) {
    return { judgment: FACTS.fromPackage() } as const;
  }
  const [layoutDirectory, fileName, ...deeper] = isWithin(file, indexDirectory)
    ? fileSegments.slice(indexSegments.length)
    : [];
  const isInOwnLayoutDirectory =
    layoutDirectory !== undefined &&
    LAYOUT_DIRECTORY_NAMES.has(layoutDirectory) &&
    fileName !== undefined;
  if (!isInOwnLayoutDirectory) {
    return { judgment: FACTS.fromOutsideLayout() } as const;
  }
  if (deeper.length > 0) {
    return { judgment: FACTS.fromLayoutSubdirectory(layoutDirectory) } as const;
  }
  if (INDEX_FILE.test(fileName)) {
    return { judgment: FACTS.fromLayoutIndex() } as const;
  }
  if (fileName.endsWith(DECLARATION_FILE_EXTENSION)) {
    return { judgment: FACTS.fromDeclarationFile() } as const;
  }
  return RE_EXPORTABLE_FILE.test(fileName)
    ? ({ file } as const)
    : ({ judgment: FACTS.fromOtherExtension() } as const);
};

export const INDEX_RE_EXPORT_RULES = {
  Violation: IndexReExportRefused,
  Failure: IndexReExportsRefused,
  messages: FACTS,
  isBuiltInModule,
  isNamespaceIndex: (source: string) => NAMESPACE_INDEX.test(source),
  judgeResolvedFile,
  namespaceJudgment: (name: string, source: string) =>
    `export * as ${name} from ${source} re-exports another module`,
  directJudgment: (source: string, judgment: string) => `export from ${source} ${judgment}`,
  renamedJudgment: (source: string, local: string, exported: string) =>
    `export from ${source} renames ${local} to ${exported}`,
} as const;
