import { Effect, Schema } from "effect";

import { fileKindOf, FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { PACKAGE_MANIFEST_FILE } from "../../../shared/config-file-names.ts";
import { joinedWithAnd, listedViolations } from "../../../shared/format-reported-failures.ts";
import {
  directoryOf,
  enclosingDirectoriesOf,
  fileNameOf,
  INTERNAL_DIRECTORY_NAME,
  isEntryFileName,
  isWithin,
  LAYOUT_DIRECTORY_NAMES,
  LIBRARY_DIRECTORY_NAME,
  SHARED_DIRECTORY_NAME,
} from "../../../shared/match-file-names-and-path-prefixes.ts";
import {
  PackageManifestFieldInvalid,
  SourceFileUnparsable,
} from "../../../shared/project-input-errors.ts";

class UnusedExport extends Schema.TaggedError<UnusedExport>()("UnusedExport", {
  location: Schema.String,
  exportName: Schema.String,
  unreachableUser: Schema.optionalKey(Schema.String),
}) {
  public override get message() {
    if (this.unreachableUser !== undefined) {
      return `export ${this.exportName} is used only by unreached code, such as ${this.unreachableUser}`;
    }
    return `export ${this.exportName} is used by nothing`;
  }
}

class TestOnlyExport extends Schema.TaggedError<TestOnlyExport>()("TestOnlyExport", {
  location: Schema.String,
  exportName: Schema.String,
}) {
  public override get message() {
    return `export ${this.exportName} is used only by tests`;
  }
}

class ScriptOnlyExport extends Schema.TaggedError<ScriptOnlyExport>()("ScriptOnlyExport", {
  location: Schema.String,
  exportName: Schema.String,
  isUsedByTests: Schema.Boolean,
}) {
  public override get message() {
    return `export ${this.exportName} is used only by ${this.isUsedByTests ? "tests and scripts" : "scripts"}`;
  }
}

const UNCOUNTED_USERS = "outside tests and unreached code";

class FileBesideSubdirectories extends Schema.TaggedError<FileBesideSubdirectories>()(
  "FileBesideSubdirectories",
  { location: Schema.String },
) {
  public override get message() {
    return `sits directly in ${directoryOf(this.location)}/, which has subdirectories that hold code`;
  }
}

class FileOutsideModuleLayout extends Schema.TaggedError<FileOutsideModuleLayout>()(
  "FileOutsideModuleLayout",
  { location: Schema.String, module: Schema.String },
) {
  public override get message() {
    const directory = directoryOf(this.location);
    return directory === this.module
      ? `sits directly in the module ${this.module}/, not in its ${INTERNAL_DIRECTORY_NAME}/ or ${SHARED_DIRECTORY_NAME}/`
      : `sits in ${directory}/, which is inside the module ${this.module}/ but is not its ${INTERNAL_DIRECTORY_NAME}/, its ${SHARED_DIRECTORY_NAME}/ or a module in its ${LIBRARY_DIRECTORY_NAME}/`;
  }
}

class SharedFileWithOneUser extends Schema.TaggedError<SharedFileWithOneUser>()(
  "SharedFileWithOneUser",
  {
    location: Schema.String,
    module: Schema.String,
    part: Schema.optionalKey(Schema.String),
    through: Schema.optionalKey(Schema.Array(Schema.String)),
  },
) {
  public override get message() {
    const users =
      this.part === undefined
        ? `no submodule of ${this.module}/ uses it`
        : `only ${this.part}/ uses it`;
    const through =
      this.through === undefined ? "" : `, counting the users of ${joinedWithAnd(this.through)}`;
    return `is in ${this.module}/${SHARED_DIRECTORY_NAME}/, but ${users} ${UNCOUNTED_USERS}${through}`;
  }
}

class TestNotRun extends Schema.TaggedError<TestNotRun>()("TestNotRun", {
  location: Schema.String,
}) {
  public override get message() {
    return `is a test that no file directly in ${FILE_KIND_DIRECTORIES.script}/ reaches through its imports`;
  }
}

class PackageEntryWithoutSource extends Schema.TaggedError<PackageEntryWithoutSource>()(
  "PackageEntryWithoutSource",
  {
    entry: Schema.String,
    location: Schema.Literal(PACKAGE_MANIFEST_FILE).pipe(
      Schema.optionalKey,
      Schema.withConstructorDefault(Effect.succeed(PACKAGE_MANIFEST_FILE)),
    ),
  },
) {
  public override get message() {
    return `lists the entry ${this.entry}, which names no file the TypeScript project compiles`;
  }
}

class ImportUnresolvableInTheImportBoundaryCheck extends Schema.TaggedError<ImportUnresolvableInTheImportBoundaryCheck>()(
  "ImportUnresolvableInTheImportBoundaryCheck",
  { request: Schema.String, importingFile: Schema.String },
) {
  public override get message() {
    return `could not resolve ${this.request}`;
  }
}

const EXPORT_USE_VIOLATIONS = { UnusedExport, TestOnlyExport, ScriptOnlyExport } as const;

class ExportPlacementViolations extends Schema.TaggedError<ExportPlacementViolations>()(
  "ExportPlacementViolations",
  {
    violations: Schema.Array(
      Schema.Union([
        ...Object.values(EXPORT_USE_VIOLATIONS),
        FileBesideSubdirectories,
        FileOutsideModuleLayout,
        SharedFileWithOneUser,
        TestNotRun,
        PackageEntryWithoutSource,
        PackageManifestFieldInvalid,
        SourceFileUnparsable,
      ]),
    ),
  },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const isStrictlyUnder = (directory: string, scope: string) =>
  directory !== scope && (scope === "" || directory.startsWith(`${scope}/`));

const placementScopeOf = (directory: string) => {
  const layoutDirectory = enclosingDirectoriesOf(`${directory}/`).findLast((enclosing) =>
    LAYOUT_DIRECTORY_NAMES.has(fileNameOf(enclosing)),
  );
  return layoutDirectory === undefined ? directory : directoryOf(layoutDirectory);
};

const hasTestsDirectorySegment = (directory: string) =>
  directory.split("/").includes(FILE_KIND_DIRECTORIES.test);

const isSourceDirectory = (directory: string) =>
  directory !== "" && !hasTestsDirectorySegment(directory);

const subdividedDirectoriesAmong = (
  paths: readonly string[],
  isScript: (path: string) => boolean,
) => {
  const directoriesHoldingSources = new Set(
    paths.filter((path) => isScript(path)).flatMap((path) => enclosingDirectoriesOf(path)),
  );
  return new Set(
    [...directoriesHoldingSources]
      .map((child) => directoryOf(child))
      .filter((directory) => isSourceDirectory(directory)),
  );
};

const isSubdividedAmong = (paths: readonly string[], isScript: (path: string) => boolean) => {
  const subdivided = subdividedDirectoriesAmong(paths, isScript);
  return (directory: string) => subdivided.has(directory);
};

const findMisplacedFiles = ({
  paths,
  importersOf,
  moduleDirectories,
  fixedFiles,
  isScript,
}: {
  readonly paths: readonly string[];
  readonly importersOf: (file: string) => readonly string[];
  readonly moduleDirectories: ReadonlySet<string>;
  readonly fixedFiles: ReadonlySet<string>;
  readonly isScript: (path: string) => boolean;
}) => {
  const isSubdivided = isSubdividedAmong(paths, isScript);
  const moduleEnclosing = (directory: string) =>
    enclosingDirectoriesOf(`${directory}/`).findLast((enclosing) =>
      moduleDirectories.has(enclosing),
    );
  const sharedFilesUsing = (file: string) => {
    const sharedDirectory = directoryOf(file);
    const found = new Set<string>();
    const pending = [file];
    for (const next of pending) {
      for (const user of importersOf(next)) {
        const isNewSharedUser =
          directoryOf(user) === sharedDirectory && user !== file && !found.has(user);
        if (isNewSharedUser) {
          found.add(user);
          pending.push(user);
        }
      }
    }
    return [...found].toSorted();
  };
  const submoduleUsing = (module: string, user: string) =>
    enclosingDirectoriesOf(user).find(
      (directory) => isStrictlyUnder(directory, module) && moduleDirectories.has(directory),
    );
  const sharedFileViolationOf = (file: string, module: string) => {
    const sharedDirectory = directoryOf(file);
    const through = sharedFilesUsing(file);
    const users = [file, ...through]
      .flatMap((user) => importersOf(user))
      .filter((user) => user !== file && directoryOf(user) !== sharedDirectory);
    const isUsedOnlyInsideTheModule =
      users.length > 0 && users.every((user) => isWithin(user, module));
    if (!isUsedOnlyInsideTheModule) {
      return [];
    }
    const [part, ...otherParts] = new Set(users.map((user) => submoduleUsing(module, user)));
    if (otherParts.length > 0) {
      return [];
    }
    return [
      new SharedFileWithOneUser({
        location: file,
        module,
        ...(part === undefined ? {} : { part }),
        ...(through.length === 0 ? {} : { through }),
      }),
    ];
  };
  const violationsOutsideModulesOf = (file: string) => {
    const directory = directoryOf(file);
    const isBesideSubdirectories =
      directory === placementScopeOf(directory) && isSubdivided(directory);
    return isBesideSubdirectories ? [new FileBesideSubdirectories({ location: file })] : [];
  };
  return paths
    .filter((file) => !fixedFiles.has(file) && !isEntryFileName(fileNameOf(file)))
    .flatMap(
      (
        file,
      ): readonly (
        | FileBesideSubdirectories
        | FileOutsideModuleLayout
        | SharedFileWithOneUser
      )[] => {
        if (importersOf(file).length === 0) {
          return [];
        }
        const directory = directoryOf(file);
        const module = moduleEnclosing(directory);
        if (module === undefined) {
          return violationsOutsideModulesOf(file);
        }
        if (directory === `${module}/${SHARED_DIRECTORY_NAME}`) {
          return sharedFileViolationOf(file, module);
        }
        const isInALayoutDirectory = [...LAYOUT_DIRECTORY_NAMES].some((name) =>
          isWithin(directory, `${module}/${name}`),
        );
        return isInALayoutDirectory
          ? []
          : [new FileOutsideModuleLayout({ location: file, module })];
      },
    );
};

const violationOfAnExportUsedOnlyBy = (
  users: readonly string[],
  exported: { readonly location: string; readonly exportName: string },
) =>
  users.some((user) => fileKindOf(user) === "script")
    ? new ScriptOnlyExport({
        ...exported,
        isUsedByTests: users.some((user) => fileKindOf(user) === "test"),
      })
    : new TestOnlyExport(exported);

const violationOfExport = ({
  file,
  line,
  exportName,
  recordedUsers,
  reachable,
  servedByThePackage,
  isServedOnlyToScripts,
}: {
  readonly file: string;
  readonly line: number;
  readonly exportName: string;
  readonly recordedUsers: readonly string[];
  readonly reachable: ReadonlySet<string>;
  readonly servedByThePackage: ReadonlySet<string>;
  readonly isServedOnlyToScripts: (path: string) => boolean;
}) => {
  const location = `${file}:${line}`;
  const everyUser = recordedUsers.filter((user) => reachable.has(user));
  const [unreachableUser] = recordedUsers
    .filter((user) => user !== file && !reachable.has(user))
    .toSorted();
  const elsewhere = everyUser.filter((user) => user !== file);
  const usedInOwnFile = everyUser.includes(file);
  const isUnusedOrUsedOnlyByTestsAndScripts =
    elsewhere.every((user) => {
      const kind = fileKindOf(user);
      return (
        kind === "test" ||
        (kind === "script" && !servedByThePackage.has(user) && isServedOnlyToScripts(file))
      );
    }) &&
    !(usedInOwnFile && elsewhere.length > 0) &&
    (elsewhere.length === 0 || fileKindOf(file) !== "script");
  if (!isUnusedOrUsedOnlyByTestsAndScripts) {
    return;
  }
  return elsewhere.length === 0
    ? new UnusedExport({
        location,
        exportName,
        ...(unreachableUser === undefined ? {} : { unreachableUser }),
      })
    : violationOfAnExportUsedOnlyBy(elsewhere, { location, exportName });
};

const testNotRun = (
  file: string,
  runByScripts: ReadonlySet<string>,
  runnerFixtures: ReadonlySet<string>,
  isTestEntryFile: (path: string) => boolean,
  isNamedLikeABunTest: (path: string) => boolean,
) => {
  const isUnreachedTest =
    isTestEntryFile(file) &&
    !runByScripts.has(file) &&
    (isNamedLikeABunTest(file) || !runnerFixtures.has(file));
  return isUnreachedTest ? [new TestNotRun({ location: file })] : [];
};

const isServedOnlyToScripts = (file: string, builtByScripts: ReadonlySet<string>) =>
  fileKindOf(file) === "source" &&
  !builtByScripts.has(file) &&
  !(directoryOf(file) === FILE_KIND_DIRECTORIES.source && isEntryFileName(fileNameOf(file)));

const missingPackageSources = (
  entries: readonly { readonly entry: string; readonly sources: readonly string[] }[],
  isTypeScriptSourceFile: (path: string) => boolean,
) =>
  entries
    .filter(({ entry, sources }) => isTypeScriptSourceFile(entry) && sources.length === 0)
    .map(({ entry }) => new PackageEntryWithoutSource({ entry }));

export const EXPORT_PLACEMENT_RULES = {
  check: "export-placement",
  Failure: ExportPlacementViolations,
  UnusedExport,
  ImportUnresolvableInTheImportBoundaryCheck,
  isSubdividedAmong,
  findMisplacedFiles,
  violationOfExport,
  isServedOnlyToScripts,
  testNotRun,
  missingPackageSources,
} as const;
