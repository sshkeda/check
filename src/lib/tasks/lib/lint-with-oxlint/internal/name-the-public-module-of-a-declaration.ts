import { Effect, FileSystem, Option, Path, Predicate, Schema } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../../../shared/config-file-names.ts";
import { PackageManifestUnreadable } from "../../../shared/project-config-and-tool-errors.ts";

const NODE_MODULES_DIRECTORY = "node_modules";
const SCOPE_PREFIX = "@";
const PACKAGE_ROOT = ".";
const SUBPATH_PREFIX = "./";
const WILDCARD = "*";
const SCOPED_NAME_SEGMENTS = 2;

const DECLARATION_OF_OUTPUT = [
  [".d.ts", ".d.ts"],
  [".d.mts", ".d.mts"],
  [".d.cts", ".d.cts"],
  [".js", ".d.ts"],
  [".mjs", ".d.mts"],
  [".cjs", ".d.cts"],
] as const;

const decodeManifest = Schema.decodeEffect(
  Schema.fromJsonString(
    Schema.Struct({
      name: Schema.optionalKey(Schema.String),
      exports: Schema.optionalKey(Schema.Json),
    }),
  ),
);

const declarationOf = (target: string) => {
  const output = DECLARATION_OF_OUTPUT.find(([extension]) => target.endsWith(extension));
  return output === undefined ? target : `${target.slice(0, -output[0].length)}${output[1]}`;
};

const targetsIn = (value: Schema.Json | undefined): readonly string[] => {
  if (Predicate.isString(value)) {
    return [value];
  }
  const holdsTargets = typeof value === "object" && value !== null;
  return holdsTargets ? Object.values(value).flatMap((entry) => targetsIn(entry)) : [];
};

const subpathsOf = (exports: Schema.Json): ReadonlyMap<string, Schema.Json> => {
  const holdsSubpaths = typeof exports === "object" && exports !== null;
  const subpaths = holdsSubpaths ? Object.entries(exports) : [];
  const namesSubpaths = subpaths.some(([key]) => key.startsWith(PACKAGE_ROOT));
  return namesSubpaths ? new Map(subpaths) : new Map([[PACKAGE_ROOT, exports]]);
};

const matchedWildcard = (pattern: string, text: string) => {
  const [prefix = "", suffix = ""] = pattern.split(WILDCARD);
  const isMatch =
    text.length >= prefix.length + suffix.length &&
    text.startsWith(prefix) &&
    text.endsWith(suffix);
  return isMatch ? text.slice(prefix.length, text.length - suffix.length) : undefined;
};

const exportedTargetsOf = (subpaths: ReadonlyMap<string, Schema.Json>, subpath: string) => {
  if (subpaths.has(subpath)) {
    return targetsIn(subpaths.get(subpath));
  }
  const [mostSpecific] = [...subpaths.keys()]
    .filter((key) => key.includes(WILDCARD) && matchedWildcard(key, subpath) !== undefined)
    .toSorted((first, second) => second.indexOf(WILDCARD) - first.indexOf(WILDCARD));
  if (mostSpecific === undefined) {
    return [];
  }
  const replacement = matchedWildcard(mostSpecific, subpath) ?? "";
  return targetsIn(subpaths.get(mostSpecific)).map((target) =>
    target.replaceAll(WILDCARD, replacement),
  );
};

const exportedSubpathsOf = (exports: Schema.Json, file: string) => {
  const subpaths = subpathsOf(exports);
  const candidates = [...subpaths].flatMap(([subpath, value]) =>
    targetsIn(value).flatMap((target) => {
      const declaration = declarationOf(target);
      if (!subpath.includes(WILDCARD)) {
        return declaration === file ? [subpath] : [];
      }
      const replacement = matchedWildcard(declaration, file);
      return replacement === undefined ? [] : [subpath.replace(WILDCARD, replacement)];
    }),
  );
  return candidates.filter((subpath) =>
    exportedTargetsOf(subpaths, subpath).some((target) => declarationOf(target) === file),
  );
};

export const publicModuleOfDeclaration = (canonicalDeclarationFile: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const fileSystem = yield* FileSystem.FileSystem;
    const declarationFile = yield* fileSystem.realPath(canonicalDeclarationFile);
    const segments = declarationFile.split(path.sep);
    const installedAt = segments.lastIndexOf(NODE_MODULES_DIRECTORY);
    const nameLength =
      segments[installedAt + 1]?.startsWith(SCOPE_PREFIX) === true ? SCOPED_NAME_SEGMENTS : 1;
    const packageEnd = installedAt + 1 + nameLength;
    const isInstalled = installedAt !== -1 && packageEnd < segments.length;
    if (!isInstalled) {
      return Option.none<string>();
    }
    const packageRoot = segments.slice(0, packageEnd).join(path.sep);
    const manifestFile = path.join(packageRoot, PACKAGE_MANIFEST_FILE);
    const manifest = yield* fileSystem.readFileString(manifestFile).pipe(
      Effect.flatMap((text) => decodeManifest(text)),
      Effect.mapError(
        (error) => new PackageManifestUnreadable({ location: manifestFile, reason: error.message }),
      ),
    );
    const { name, exports } = manifest;
    if (name === undefined) {
      return Option.none<string>();
    }
    if (exports === undefined) {
      return Option.some(name);
    }
    const file = `${SUBPATH_PREFIX}${segments.slice(packageEnd).join("/")}`;
    const [subpath] = exportedSubpathsOf(exports, file).toSorted(
      (first, second) => first.length - second.length,
    );
    if (subpath === undefined) {
      return Option.none<string>();
    }
    return Option.some(subpath === PACKAGE_ROOT ? name : `${name}${subpath.slice(1)}`);
  });
