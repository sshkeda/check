import { Array as Arrays, Option, Schema } from "effect";

import { FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import type { fileKindOf } from "../../../shared/classify-package-paths.ts";
import { listedViolations } from "../../../shared/format-reported-failures.ts";
import {
  directoriesNestedInLayoutDirectoriesOf,
  directoryOf,
  enclosingDirectoriesOf,
  fileNameOf,
  INTERNAL_DIRECTORY_NAME,
  isEntryFileName,
  isFileSpecifier,
  isWithin,
} from "../../../shared/match-file-names-and-path-prefixes.ts";
import type { MODULE_REQUEST_KINDS } from "../../../shared/module-request-syntax.ts";
import { ModuleRequestUnresolvable } from "../../../shared/project-input-errors.ts";
import { IMPORT_RESTRICTIONS } from "./register-import-restrictions.ts";
import { MODULE_URL_RULES } from "./register-module-url-rules.ts";

class ImportResolvesToNoFile extends Schema.TaggedError<ImportResolvesToNoFile>()(
  "ImportResolvesToNoFile",
  { location: Schema.String, specifier: Schema.String },
) {
  public override get message() {
    return `imports ${this.specifier}, which resolves to no file`;
  }
}

class ImportOfMissingIgnoredFile extends Schema.TaggedError<ImportOfMissingIgnoredFile>()(
  "ImportOfMissingIgnoredFile",
  { location: Schema.String, specifier: Schema.String, missingPath: Schema.String },
) {
  public override get message() {
    return `imports ${this.specifier}, but ${this.missingPath} does not exist and is gitignored`;
  }
}

class ImportCaseMismatch extends Schema.TaggedError<ImportCaseMismatch>()("ImportCaseMismatch", {
  location: Schema.String,
  specifier: Schema.String,
  importedFile: Schema.String,
}) {
  public override get message() {
    return `imports ${this.specifier}, which differs only in letter case from ${this.importedFile}`;
  }
}

class TestImported extends Schema.TaggedError<TestImported>()("TestImported", {
  location: Schema.String,
  importedPath: Schema.String,
}) {
  public override get message() {
    return `imports ${this.importedPath}, but only ${FILE_KIND_DIRECTORIES.script}/ and ${FILE_KIND_DIRECTORIES.test}/ may import ${FILE_KIND_DIRECTORIES.test}/`;
  }
}

class DevDependencyImported extends Schema.TaggedError<DevDependencyImported>()(
  "DevDependencyImported",
  { location: Schema.String, specifier: Schema.String, packageName: Schema.String },
) {
  public override get message() {
    return `imports ${this.specifier}, but package.json lists ${this.packageName} only in devDependencies, and src cannot import a dev dependency`;
  }
}

class ModuleInternalsImported extends Schema.TaggedError<ModuleInternalsImported>()(
  "ModuleInternalsImported",
  {
    location: Schema.String,
    importedPath: Schema.String,
    module: Schema.String,
    kind: Schema.Literals(["module", "package"]),
  },
) {
  public override get message() {
    return `imports ${this.importedPath}, inside ${this.kind} ${this.module}/, from outside it`;
  }
}

class PlainDirectoryImported extends Schema.TaggedError<PlainDirectoryImported>()(
  "PlainDirectoryImported",
  {
    location: Schema.String,
    importedPath: Schema.String,
    directory: Schema.String,
    parent: Schema.String,
  },
) {
  public override get message() {
    return `imports ${this.importedPath}, inside ${this.directory}/, which only ${this.parent}/ may import`;
  }
}

class PrivateCodeImported extends Schema.TaggedError<PrivateCodeImported>()("PrivateCodeImported", {
  location: Schema.String,
  importedPath: Schema.String,
  directory: Schema.String,
  module: Schema.String,
}) {
  public override get message() {
    return `imports ${this.importedPath}, which is private to ${this.module}/: only its index and files in ${this.directory}/ may import it`;
  }
}

class ImportOutsidePackage extends Schema.TaggedError<ImportOutsidePackage>()(
  "ImportOutsidePackage",
  { location: Schema.String, specifier: Schema.String, importedFile: Schema.String },
) {
  public override get message() {
    return `imports ${this.specifier}, which resolves to ${this.importedFile} outside the package`;
  }
}

const RESOLUTION_VIOLATIONS = {
  ImportResolvesToNoFile,
  ImportOfMissingIgnoredFile,
  ImportCaseMismatch,
  ImportOutsidePackage,
} as const;

const VISIBILITY_VIOLATIONS = {
  TestImported,
  DevDependencyImported,
  ModuleInternalsImported,
  PlainDirectoryImported,
  PrivateCodeImported,
} as const;

const IMPORT_BOUNDARY_VIOLATION = Schema.Union([
  ...MODULE_URL_RULES.violations,
  ...Object.values(RESOLUTION_VIOLATIONS),
  IMPORT_RESTRICTIONS.Crossed,
  ...Object.values(VISIBILITY_VIOLATIONS),
  ModuleRequestUnresolvable,
]);

class ImportBoundariesCrossed extends Schema.TaggedError<ImportBoundariesCrossed>()(
  "ImportBoundariesCrossed",
  {
    violations: Schema.Array(IMPORT_BOUNDARY_VIOLATION),
  },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const IMPORT_POLICY_BY_KIND = {
  test: {
    mayImportDevDependencies: true,
    mayImportTests: true,
    seesPastModuleBoundaries: ({ kind }) => kind !== "test",
  },
  script: {
    mayImportDevDependencies: true,
    mayImportTests: true,
    seesPastModuleBoundaries: ({ kind, path, isInAnotherPackage, moduleDirectories }) =>
      kind === "source" &&
      !isInAnotherPackage &&
      isEntryFileName(fileNameOf(path)) &&
      moduleDirectories.has(directoryOf(path)),
  },
  source: {
    mayImportDevDependencies: false,
    mayImportTests: false,
    seesPastModuleBoundaries: () => false,
  },
  other: {
    mayImportDevDependencies: true,
    mayImportTests: false,
    seesPastModuleBoundaries: () => false,
  },
} as const satisfies Readonly<
  Record<
    ReturnType<typeof fileKindOf>,
    {
      readonly mayImportDevDependencies: boolean;
      readonly mayImportTests: boolean;
      readonly seesPastModuleBoundaries: (imported: {
        readonly path: string;
        readonly kind: ReturnType<typeof fileKindOf>;
        readonly isInAnotherPackage: boolean;
        readonly moduleDirectories: ReadonlySet<string>;
      }) => boolean;
    }
  >
>;

const whatHidesTheImport = (
  importerPath: string,
  importedPath: string,
  moduleDirectories: ReadonlySet<string>,
  otherPackageDirectory: string | undefined,
) =>
  Option.getOrUndefined(
    Arrays.findFirst(
      enclosingDirectoriesOf(importedPath),
      (
        directory,
      ): Option.Option<
        | {
            readonly hiddenBy: "plain directory";
            readonly directory: string;
            readonly parent: string;
          }
        | { readonly hiddenBy: "internal"; readonly directory: string; readonly parent: string }
        | { readonly hiddenBy: "module"; readonly directory: string }
        | { readonly hiddenBy: "package"; readonly directory: string }
      > => {
        if (isWithin(importerPath, directory)) {
          return Option.none();
        }
        const isModuleOrPackageDirectory =
          moduleDirectories.has(directory) || directory === otherPackageDirectory;
        if (isModuleOrPackageDirectory) {
          const importsDirectoryEntryFile =
            directoryOf(importedPath) === directory && isEntryFileName(fileNameOf(importedPath));
          if (importsDirectoryEntryFile) {
            return Option.none();
          }
          return Option.some(
            moduleDirectories.has(directory)
              ? ({ hiddenBy: "module", directory } as const)
              : ({ hiddenBy: "package", directory } as const),
          );
        }
        const parent = directoryOf(directory);
        const isImporterTheModuleIndex =
          directoryOf(importerPath) === parent && isEntryFileName(fileNameOf(importerPath));
        const isImporterOutsidePrivateCode =
          fileNameOf(directory) === INTERNAL_DIRECTORY_NAME &&
          moduleDirectories.has(parent) &&
          !isImporterTheModuleIndex;
        if (isImporterOutsidePrivateCode) {
          return Option.some({ hiddenBy: "internal", directory, parent } as const);
        }
        const isImporterOutsideParent = parent !== "" && !isWithin(importerPath, parent);
        return isImporterOutsideParent
          ? Option.some({ hiddenBy: "plain directory", directory, parent } as const)
          : Option.none();
      },
    ),
  );

const visibilityViolationOf = (
  importerPath: string,
  importedPath: string,
  moduleDirectories: ReadonlySet<string>,
  location: string,
  otherPackageDirectory: string | undefined,
) => {
  const hidden = whatHidesTheImport(
    importerPath,
    importedPath,
    moduleDirectories,
    otherPackageDirectory,
  );
  if (hidden === undefined) {
    return;
  }
  const isHiddenByAModuleOrPackage = hidden.hiddenBy === "module" || hidden.hiddenBy === "package";
  if (isHiddenByAModuleOrPackage) {
    return new ModuleInternalsImported({
      location,
      importedPath,
      module: hidden.directory,
      kind: hidden.hiddenBy,
    });
  }
  if (hidden.hiddenBy === "internal") {
    return new PrivateCodeImported({
      location,
      importedPath,
      directory: hidden.directory,
      module: hidden.parent,
    });
  }
  const isReportedByTheLayoutCheck = directoriesNestedInLayoutDirectoriesOf(importedPath).includes(
    hidden.directory,
  );
  if (isReportedByTheLayoutCheck) {
    return;
  }
  return new PlainDirectoryImported({
    location,
    importedPath,
    directory: hidden.directory,
    parent: hidden.parent,
  });
};

const REQUESTS_BUN_CHECK_RESOLVES = new Set<(typeof MODULE_REQUEST_KINDS)[number]>([
  "static",
  "type",
  "dynamic",
]);

const BARE_PACKAGE_NAME = /^(?:@[^/]+\/)?[^/.][^/]*/u;

const importsPackageEntry = (
  specifier: string,
  resolved: { readonly packageName: string | null; readonly packageHasExports: boolean },
) =>
  !isFileSpecifier(specifier) &&
  resolved.packageName !== null &&
  BARE_PACKAGE_NAME.exec(specifier)?.[0] === resolved.packageName &&
  (resolved.packageHasExports || specifier === resolved.packageName);

const SCRIPT_EXTENSION = /\.[cm]?[jt]sx?$/u;
const withoutScriptExtension = (file: string) => file.replace(SCRIPT_EXTENSION, "");

const isCaseMismatch = (written: string, actual: string) => {
  const expected = withoutScriptExtension(written);
  const resolved = withoutScriptExtension(actual);
  return (
    !resolved.startsWith(expected) && resolved.toLowerCase().startsWith(expected.toLowerCase())
  );
};

export const IMPORT_BOUNDARY_RULES = {
  check: "import-boundaries",
  violation: IMPORT_BOUNDARY_VIOLATION,
  Failure: ImportBoundariesCrossed,
  restrictions: IMPORT_RESTRICTIONS,
  urls: MODULE_URL_RULES,
  visibilityViolationOf,
  policyByKind: IMPORT_POLICY_BY_KIND,
  importsPackageEntry,
  isCaseMismatch,
  checksResolutionOf: (kind: (typeof MODULE_REQUEST_KINDS)[number]) =>
    REQUESTS_BUN_CHECK_RESOLVES.has(kind),
  barePackageOf: (specifier: string) => BARE_PACKAGE_NAME.exec(specifier)?.[0],
  resolution: RESOLUTION_VIOLATIONS,
  visibility: VISIBILITY_VIOLATIONS,
} as const;
