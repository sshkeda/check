import { fileKindOf } from "../../../../../shared/classify-package-paths.ts";
import { retiredWordIn } from "../../../../../shared/find-retired-words.ts";
import {
  directoriesNestedInLayoutDirectoriesOf,
  directoryOf,
  enclosingDirectoriesOf,
  fileNameOf,
  isEntryFileName,
  isWithin,
  LAYOUT_DIRECTORY_NAMES,
  LIBRARY_DIRECTORY_NAME,
} from "../../../../../shared/match-file-names-and-path-prefixes.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  enclosingDirectoriesAmong,
  isScript,
  moduleDirectoriesAmong,
} from "../../../shared/classify-files-by-role.ts";
import { isInsideAnyDirectory } from "../../../shared/list-package-files.ts";

const {
  LibraryDirectory,
  DirectoryOutsideModuleLayout,
  ModuleWithoutIndex,
  ModuleWithLayoutDirectoryName,
  FileInLibraryDirectory,
  DirectoryInInternalOrShared,
  IndexInInternalOrShared,
  DirectoryHoldsOnlyADirectory,
} = RULE_REGISTRY.moduleLayout.directories;
const { DuplicateFileName, RetiredWordInPath } = RULE_REGISTRY.moduleLayout.names;

const isModuleDirectory = (directory: string): boolean => {
  const parent = directoryOf(directory);
  const isModuleRoot = !directory.includes("/") && fileKindOf(directory) !== "other";
  return (
    isModuleRoot ||
    (fileNameOf(parent) === LIBRARY_DIRECTORY_NAME && isModuleDirectory(directoryOf(parent)))
  );
};

export const isLibraryDirectoryOfAModule = (directory: string) =>
  fileNameOf(directory) === LIBRARY_DIRECTORY_NAME && isModuleDirectory(directoryOf(directory));

const MODULE_SUBDIRECTORY_NAMES: ReadonlySet<string> = new Set([
  ...LAYOUT_DIRECTORY_NAMES,
  LIBRARY_DIRECTORY_NAME,
]);

const isOutsideModuleLayout = (directory: string) =>
  isModuleDirectory(directoryOf(directory)) &&
  !MODULE_SUBDIRECTORY_NAMES.has(fileNameOf(directory));

const moduleLayoutViolations = (
  paths: readonly string[],
  directories: readonly string[],
  directoriesOutsideModuleLayout: readonly string[],
) => {
  const indexedDirectories = new Set(
    paths.filter((path) => isEntryFileName(fileNameOf(path))).map((path) => directoryOf(path)),
  );
  return [
    ...directoriesOutsideModuleLayout.map(
      (directory) =>
        new DirectoryOutsideModuleLayout({ location: directory, module: directoryOf(directory) }),
    ),
    ...directories
      .filter(
        (directory) =>
          isLibraryDirectoryOfAModule(directoryOf(directory)) && !indexedDirectories.has(directory),
      )
      .map((directory) => new ModuleWithoutIndex({ location: directory })),
    ...paths
      .filter((path) => isLibraryDirectoryOfAModule(directoryOf(path)))
      .map((path) => new FileInLibraryDirectory({ location: path })),
  ];
};

const hasLayoutDirectoryName = (directory: string) =>
  isLibraryDirectoryOfAModule(directoryOf(directory)) &&
  MODULE_SUBDIRECTORY_NAMES.has(fileNameOf(directory));

const directoryNameWords = (directoryName: string) =>
  directoryName.replace(/^\./u, "").split(/[-_.]/u);

const nameViolationsOf = (path: string, words: readonly string[]) => {
  const retired = retiredWordIn(words);
  return retired === undefined ? [] : [new RetiredWordInPath({ location: path, ...retired })];
};

const shapeViolationsOf = (paths: readonly string[], directories: readonly string[]) => {
  const directoriesOutsideModuleLayout = directories.filter((directory) =>
    isOutsideModuleLayout(directory),
  );
  return [
    ...moduleLayoutViolations(paths, directories, directoriesOutsideModuleLayout),
    ...directories
      .filter((directory) => {
        const isLibraryDirectoryOutsideAModule =
          directory.endsWith(`/${LIBRARY_DIRECTORY_NAME}`) &&
          !isModuleDirectory(directoryOf(directory));
        return (
          isLibraryDirectoryOutsideAModule &&
          !isInsideAnyDirectory(directory, directoriesOutsideModuleLayout)
        );
      })
      .map((directory) => new LibraryDirectory({ location: directory })),
    ...[
      ...new Set(
        paths
          .filter((path) => isScript(path) && fileKindOf(path) !== "test")
          .flatMap((path) => directoriesNestedInLayoutDirectoriesOf(path)),
      ),
    ].map(
      (directory) =>
        new DirectoryInInternalOrShared({ location: directoryOf(directory), directory }),
    ),
    ...paths
      .filter(
        (path) =>
          isEntryFileName(fileNameOf(path)) &&
          LAYOUT_DIRECTORY_NAMES.has(fileNameOf(directoryOf(path))),
      )
      .map((path) => new IndexInInternalOrShared({ location: path })),
  ];
};

export const directoryShapeViolations = (
  paths: readonly string[],
  directories: readonly string[],
) => {
  const modulesWithLayoutDirectoryNames = directories.filter((directory) =>
    hasLayoutDirectoryName(directory),
  );
  return [
    ...modulesWithLayoutDirectoryNames.map(
      (directory) => new ModuleWithLayoutDirectoryName({ location: directory }),
    ),
    ...shapeViolationsOf(paths, directories).filter(
      ({ location }) =>
        !modulesWithLayoutDirectoryNames.some((module) => isWithin(location, module)),
    ),
  ];
};

export const directoriesOfPackage = (
  paths: readonly string[],
  outermostPackageDirectories: readonly string[],
) =>
  new Set([
    ...enclosingDirectoriesAmong([...paths, ...outermostPackageDirectories]),
    ...outermostPackageDirectories,
  ]);

export const directoriesHoldingOnlyADirectory = (
  paths: readonly string[],
  directories: ReadonlySet<string>,
) => {
  const entriesByDirectory = Map.groupBy([...paths, ...directories], directoryOf);
  return [...directories].flatMap((directory) => {
    const [only, ...others] = entriesByDirectory.get(directory) ?? [];
    const holdsOnlyADirectory =
      only !== undefined &&
      others.length === 0 &&
      directories.has(only) &&
      !isLibraryDirectoryOfAModule(directory);
    return holdsOnlyADirectory
      ? [new DirectoryHoldsOnlyADirectory({ location: directory, child: fileNameOf(only) })]
      : [];
  });
};

const PACKAGE_ROOT_SCOPE = "";
const SCRIPT_EXTENSION = /\.[cm]?[jt]sx?$/u;

const moduleNameOf = (path: string) => fileNameOf(path).replace(SCRIPT_EXTENSION, "");

export const duplicateFileNameViolations = (paths: readonly string[]) => {
  const moduleDirectories = moduleDirectoriesAmong(paths);
  const nameScopeOf = (path: string) =>
    enclosingDirectoriesOf(path)
      .toReversed()
      .find((directory) => {
        const kind = fileKindOf(directory);
        const hasOwnNameScope = kind === "test" || kind === "script";
        const isRootWithNameScope = !directory.includes("/") && hasOwnNameScope;
        return moduleDirectories.has(directory) || isRootWithNameScope;
      }) ?? PACKAGE_ROOT_SCOPE;
  const sources = paths.filter((path) => isScript(path) && !isEntryFileName(fileNameOf(path)));
  const sourcesByScopedName = Map.groupBy(
    sources,
    (path) => `${nameScopeOf(path)}/${moduleNameOf(path)}`,
  );
  return [...sourcesByScopedName.values()].flatMap((sameNamed) =>
    sameNamed.length === 1
      ? []
      : sameNamed.map(
          (path) =>
            new DuplicateFileName({
              location: path,
              otherPaths: sameNamed.filter((other) => other !== path),
              scope: nameScopeOf(path),
            }),
        ),
  );
};

export const directoryNameViolations = (directories: readonly string[]) =>
  directories.flatMap((directory) =>
    nameViolationsOf(directory, directoryNameWords(fileNameOf(directory))),
  );
