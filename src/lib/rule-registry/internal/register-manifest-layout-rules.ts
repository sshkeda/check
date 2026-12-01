import { Schema } from "effect";
import type { Path } from "effect";

import { LIBRARY_DIRECTORY_NAME } from "../../../shared/match-file-names-and-path-prefixes.ts";

class PackageManifestUnparsable extends Schema.TaggedError<PackageManifestUnparsable>()(
  "PackageManifestUnparsable",
  {
    location: Schema.String,
    reason: Schema.String,
  },
) {
  public override get message() {
    return `is not valid JSON: ${this.reason}`;
  }
}

class PackageManifestNotObject extends Schema.TaggedError<PackageManifestNotObject>()(
  "PackageManifestNotObject",
  {
    location: Schema.String,
    reason: Schema.String,
  },
) {
  public override get message() {
    return `does not hold a JSON object: ${this.reason}`;
  }
}

class PackageScriptsField extends Schema.TaggedError<PackageScriptsField>()("PackageScriptsField", {
  location: Schema.String,
}) {
  public override get message() {
    return 'has a "scripts" field';
  }
}

class DependencyOutsideRepository extends Schema.TaggedError<DependencyOutsideRepository>()(
  "DependencyOutsideRepository",
  { location: Schema.String, field: Schema.String, specifier: Schema.String },
) {
  public override get message() {
    return `${this.field} points to ${this.specifier}, outside the repository`;
  }
}

const moduleDirectoryNamedBy = (subpath: string) =>
  subpath
    .slice("./".length)
    .split("/")
    .map((name) => `${LIBRARY_DIRECTORY_NAME}/${name}`)
    .join("/");

class ExportPathMismatch extends Schema.TaggedError<ExportPathMismatch>()("ExportPathMismatch", {
  location: Schema.String,
  field: Schema.String,
  target: Schema.String,
  subpath: Schema.String,
}) {
  public override get message() {
    const index =
      this.subpath === "." ? "the root index" : `${moduleDirectoryNamedBy(this.subpath)}/index`;
    return `${this.field} points to ${this.target}, which is not ${index}`;
  }
}

class PackageEntryNotTypeScript extends Schema.TaggedError<PackageEntryNotTypeScript>()(
  "PackageEntryNotTypeScript",
  { location: Schema.String, field: Schema.String, target: Schema.String },
) {
  public override get message() {
    return `${this.field} points to ${this.target}, which is not a TypeScript source file`;
  }
}

class PackageExportPattern extends Schema.TaggedError<PackageExportPattern>()(
  "PackageExportPattern",
  { location: Schema.String, field: Schema.String, pattern: Schema.String },
) {
  public override get message() {
    return `${this.field} contains package export pattern "${this.pattern}"`;
  }
}

class RepositoryRootNotFound extends Schema.TaggedError<RepositoryRootNotFound>()(
  "RepositoryRootNotFound",
  { directory: Schema.String, reason: Schema.String },
) {
  public override get message() {
    return `git found no repository root for ${this.directory}, so package.json dependencies cannot be told inside or outside it: ${this.reason}`;
  }
}

const ROOT_SUBPATH = ".";
const RELATIVE_PREFIX = "./";
const QUERY_OR_FRAGMENT = /[?#].*$/u;
const NOT_A_DIRECTORY_NAME: ReadonlySet<string> = new Set(["", ".", ".."]);
const CODE_FILE = /\.[cm]?[jt]sx?$/u;
const FILE_EXTENSION = /\.[^./]+$/u;
const INDEX_FILE = /^index\.tsx?$/u;
const PACKAGE_PATTERN_WILDCARD = "*";
const DIRECTORY_MAPPING_END = "/";
const isPackageExportPattern = (path: string) =>
  path.includes(PACKAGE_PATTERN_WILDCARD) || path.endsWith(DIRECTORY_MAPPING_END);

const isPackageExportPatternTarget = (target: string) =>
  isPackageExportPattern(target.replace(QUERY_OR_FRAGMENT, ""));

const namedExportTargets = ({
  subpaths,
}: {
  readonly subpaths: readonly {
    readonly subpath: string;
    readonly targets: readonly {
      readonly field: string;
      readonly target: string;
      readonly isPairedDeclaration: boolean;
    }[];
  }[];
}) =>
  subpaths.flatMap(({ subpath, targets }) =>
    isPackageExportPattern(subpath)
      ? []
      : targets
          .filter(
            ({ target, isPairedDeclaration }) =>
              !isPackageExportPatternTarget(target) && !isPairedDeclaration,
          )
          .map(({ field, target }) => ({ subpath, field, target })),
  );

const packageExportPatterns = (
  path: string,
  {
    subpaths,
  }: {
    readonly subpaths: readonly (Parameters<typeof namedExportTargets>[0]["subpaths"][number] & {
      readonly field: string;
    })[];
  },
) =>
  subpaths.flatMap(({ subpath, field, targets }) => {
    if (isPackageExportPattern(subpath)) {
      return targets.length > 0
        ? [new PackageExportPattern({ location: path, field, pattern: subpath })]
        : [];
    }
    return targets
      .filter(({ target }) => isPackageExportPatternTarget(target))
      .map(
        ({ field: targetField, target }) =>
          new PackageExportPattern({ location: path, field: targetField, pattern: target }),
      );
  });

const isIndexOfTheDirectoryTheSubpathNames = (subpath: string, target: string) => {
  const relativeTarget = target.startsWith(RELATIVE_PREFIX)
    ? target.slice(RELATIVE_PREFIX.length)
    : target;
  const [sourceDirectory = "", ...insideTheSourceDirectory] = relativeTarget
    .replace(QUERY_OR_FRAGMENT, "")
    .split("/");
  const fileName = insideTheSourceDirectory.at(-1);
  const namedDirectory = subpath === ROOT_SUBPATH ? "" : moduleDirectoryNamedBy(subpath);
  return (
    !NOT_A_DIRECTORY_NAME.has(sourceDirectory) &&
    fileName !== undefined &&
    INDEX_FILE.test(fileName) &&
    insideTheSourceDirectory.slice(0, -1).join("/") === namedDirectory
  );
};

const exportPathMismatches = (
  path: string,
  exports: Parameters<typeof namedExportTargets>[0],
  isTypeScriptSourceFile: (path: string) => boolean,
) =>
  namedExportTargets(exports)
    .filter(
      ({ subpath, target }) =>
        isTypeScriptSourceFile(target.replace(QUERY_OR_FRAGMENT, "")) &&
        !isIndexOfTheDirectoryTheSubpathNames(subpath, target),
    )
    .map(
      ({ subpath, field, target }) =>
        new ExportPathMismatch({ location: path, field, target, subpath }),
    );

const isCodeOtherThanTypeScriptSource = (
  target: string,
  isTypeScriptSourceFile: (path: string) => boolean,
) => {
  const file = target.replace(QUERY_OR_FRAGMENT, "");
  const isExtensionlessFile =
    !FILE_EXTENSION.test(file) && !file.includes(PACKAGE_PATTERN_WILDCARD);
  return !isTypeScriptSourceFile(file) && (CODE_FILE.test(file) || isExtensionlessFile);
};

const packageEntriesNotTypeScript = (
  path: string,
  manifest: {
    readonly entryTargets: readonly { readonly field: string; readonly target: string }[];
    readonly exports: Parameters<typeof namedExportTargets>[0];
  },
  isTypeScriptSourceFile: (path: string) => boolean,
) =>
  [...manifest.entryTargets, ...namedExportTargets(manifest.exports)]
    .filter(({ target }) => isCodeOtherThanTypeScriptSource(target, isTypeScriptSourceFile))
    .map(({ field, target }) => new PackageEntryNotTypeScript({ location: path, field, target }));

const JSON_OBJECT = Schema.Record(Schema.String, Schema.Json);

const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
  "overrides",
] as const;
const LOCAL_PATH_PROTOCOL = /^(?:file|link):/u;
const BARE_LOCAL_PATH = /^(?:\.{1,2}(?:\/|$)|\/)/u;
const isJsonObject = Schema.is(JSON_OBJECT);

const localPathOf = (specifier: string) => {
  if (LOCAL_PATH_PROTOCOL.test(specifier)) {
    return specifier.replace(LOCAL_PATH_PROTOCOL, "");
  }
  return BARE_LOCAL_PATH.test(specifier) ? specifier : undefined;
};

const specifiersIn = (
  field: string,
  value: Schema.Json | undefined,
): { field: string; specifier: string }[] => {
  if (typeof value === "string") {
    return [{ field, specifier: value }];
  }
  if (!isJsonObject(value)) {
    return [];
  }
  return Object.entries(value).flatMap(([name, nested]) =>
    specifiersIn(`${field}.${name}`, nested),
  );
};

const isOutsideDirectory = (pathModule: Path.Path, directory: string, target: string) => {
  const fromDirectory = pathModule.relative(directory, target);
  return (
    fromDirectory === ".." ||
    fromDirectory.startsWith("../") ||
    pathModule.isAbsolute(fromDirectory)
  );
};

const dependenciesOutsideRepository = (
  path: string,
  manifest: typeof JSON_OBJECT.Type,
  repository: { readonly root: string; readonly packageDirectory: string },
  pathModule: Path.Path,
) => {
  const manifestDirectory = pathModule.join(repository.packageDirectory, pathModule.dirname(path));
  return DEPENDENCY_FIELDS.flatMap((field) => specifiersIn(field, manifest[field])).flatMap(
    ({ field, specifier }) => {
      const localPath = localPathOf(specifier);
      if (localPath === undefined) {
        return [];
      }
      return isOutsideDirectory(
        pathModule,
        repository.root,
        pathModule.resolve(manifestDirectory, localPath),
      )
        ? [new DependencyOutsideRepository({ location: path, field, specifier })]
        : [];
    },
  );
};

export const MANIFEST_LAYOUT_RULES = {
  violations: {
    PackageManifestUnparsable,
    PackageManifestNotObject,
    PackageScriptsField,
    DependencyOutsideRepository,
    ExportPathMismatch,
    PackageEntryNotTypeScript,
    PackageExportPattern,
  },
  RepositoryRootNotFound,
  jsonObject: JSON_OBJECT,
  dependenciesOutsideRepository,
  packageEntriesNotTypeScript,
  exportPathMismatches,
  packageExportPatterns,
} as const;
