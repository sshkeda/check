import type { Path } from "effect";

import { fileKindOf, FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { PACKAGE_MANIFEST_FILE } from "../../../shared/config-file-names.ts";
import {
  directoryOf,
  enclosingDirectoriesOf,
  fileNameOf,
  isEntryFileName,
  LAYOUT_DIRECTORY_NAMES,
} from "../../../shared/match-file-names-and-path-prefixes.ts";
import { RULE_REGISTRY } from "../../rule-registry/index.ts";

const { toolFileIsPlaced } = RULE_REGISTRY.layout;

export const SCRIPT_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
] as const;

export const hasExtension = (path: string, extensions: readonly string[]) =>
  extensions.some((extension) => path.endsWith(extension));

export const isScript = (path: string) => hasExtension(path, SCRIPT_EXTENSIONS);

const DECLARATION_FILE = /\.d\.[cm]?ts$/u;

export const isDeclarationFile = (path: string) => DECLARATION_FILE.test(path);

const TYPESCRIPT_SOURCE_FILE = /\.tsx?$/u;
const BUN_TEST_FILE_EXTENSION = /\.(?:test|spec)(?<extension>\.[^.]+)$/u;

export const isNamedLikeABunTest = (fileName: string) => {
  const extension = BUN_TEST_FILE_EXTENSION.exec(fileName.toLowerCase())?.groups?.["extension"];
  return extension !== undefined && isScript(extension);
};

export const isTypeScriptSourceFile = (path: string) =>
  TYPESCRIPT_SOURCE_FILE.test(path) && !isDeclarationFile(path);

export const isPackageManifest = (path: string) => fileNameOf(path) === PACKAGE_MANIFEST_FILE;

export const isDirectScriptPath = (path: string) =>
  directoryOf(path) === FILE_KIND_DIRECTORIES.script;

export const isTopLevelScript = (path: string) => isDirectScriptPath(path) && isScript(path);

export const isTestEntryFile = (path: string) =>
  fileKindOf(path) === "test" && isScript(path) && !isDeclarationFile(path);

export const isRootSupportFile = (path: string) => !path.includes("/") && toolFileIsPlaced(path);

export const enclosingDirectoriesAmong = (paths: readonly string[]) => [
  ...new Set(paths.flatMap((file) => enclosingDirectoriesOf(file))),
];

const isLayoutDirectory = (directory: string) => LAYOUT_DIRECTORY_NAMES.has(fileNameOf(directory));

export const moduleDirectoriesAmong = (paths: readonly string[]) =>
  new Set(
    paths
      .filter((path) => isEntryFileName(fileNameOf(path)))
      .map((path) => directoryOf(path))
      .filter(
        (directory) =>
          directory !== "" &&
          !enclosingDirectoriesOf(`${directory}/`).some((enclosing) =>
            isLayoutDirectory(enclosing),
          ),
      ),
  );

export const packagePathOf = (path: Path.Path, packageDirectory: string, file: string) =>
  path.relative(packageDirectory, file).split(path.sep).join("/");
