import { Effect, Schema } from "effect";
import type { Path } from "effect";

class PackageExportsMixKeys extends Schema.TaggedError<PackageExportsMixKeys>()(
  "PackageExportsMixKeys",
  { path: Schema.String },
) {
  public get location() {
    return this.path;
  }
  public override get message() {
    return "has an exports object that mixes subpath keys starting with . and condition keys, which Node rejects";
  }
}

const PACKAGE_PATTERN_WILDCARD = "*";
const PARTS_AROUND_ONE_WILDCARD = 2;

const capturingPattern = (entry: string) =>
  new RegExp(
    `^${entry
      .split(PACKAGE_PATTERN_WILDCARD)
      .map((part) => RegExp.escape(part))
      .join("(.+)")}$`,
    "u",
  );

const packageEntryMatch = (entry: string, isScript: (path: string) => boolean) => {
  const pattern = capturingPattern(entry);
  return (path: string) => (isScript(path) ? pattern.exec(path) : null);
};

const subpathMatcher = (subpathPattern: string) =>
  new RegExp(
    `^${subpathPattern
      .split(PACKAGE_PATTERN_WILDCARD)
      .map((part) => RegExp.escape(part))
      .join(".+")}$`,
    "u",
  );

const patternPrefixLength = (key: string) => key.indexOf(PACKAGE_PATTERN_WILDCARD);

const isSubpathPattern = (key: string) =>
  key.split(PACKAGE_PATTERN_WILDCARD).length === PARTS_AROUND_ONE_WILDCARD;

const subpathKeyFor = (keys: readonly string[], subpath: string) => {
  if (keys.includes(subpath)) {
    return subpath;
  }
  return keys
    .filter((key) => isSubpathPattern(key) && subpathMatcher(key).test(subpath))
    .toSorted(
      (first, second) =>
        patternPrefixLength(second) - patternPrefixLength(first) || second.length - first.length,
    )[0];
};

const sourcesAmong = (
  paths: readonly string[],
  compiledEntries: readonly (readonly [string, string])[],
  manifestEntries: readonly string[],
  subpaths: readonly {
    readonly subpath: string;
    readonly targets: readonly { readonly target: string }[];
  }[],
  normalize: (path: string) => string,
  isScript: (path: string) => boolean,
  isTypeScriptSourceFile: (path: string) => boolean,
) => {
  const directEntries = paths.map((file) => [file, file] as const);
  const sourcesOfEntry = (entry: string) => {
    const matchOf = packageEntryMatch(normalize(entry), isScript);
    const entries = isTypeScriptSourceFile(entry)
      ? directEntries
      : [...directEntries, ...compiledEntries];
    return entries.flatMap(([target, file]) => {
      const matched = matchOf(target);
      return matched === null ? [] : [{ file, capture: matched[1] }];
    });
  };
  const subpathKeys = subpaths.map(({ subpath }) => subpath);
  return [
    ...manifestEntries.map((entry) => {
      const sources = sourcesOfEntry(entry).map(({ file }) => file);
      return { entry, sources, started: sources };
    }),
    ...subpaths.flatMap(({ subpath, targets }) =>
      targets
        .map(({ target }) => target)
        .filter((entry) => isScript(entry))
        .map((entry) => {
          const matched = sourcesOfEntry(entry);
          return {
            entry,
            sources: matched.map(({ file }) => file),
            started: matched
              .filter(({ capture }) => {
                const exposed =
                  capture === undefined
                    ? subpath
                    : subpath.replace(PACKAGE_PATTERN_WILDCARD, capture);
                return subpathKeyFor(subpathKeys, exposed) === subpath;
              })
              .map(({ file }) => file),
          };
        }),
    ),
  ];
};

const PACKAGE_COMPILER_CONFIG = /^tsconfig(?:[.-][\w.-]+)?\.json$/u;
const TYPESCRIPT_EXTENSION = /\.(?<extension>[cm]?ts|tsx)$/u;
const PRESERVE_JSX = 1;
const MODULE_OUTPUTS: ReadonlyMap<string, readonly [string, string]> = new Map([
  ["mts", [".mjs", ".d.mts"]],
  ["cts", [".cjs", ".d.cts"]],
] as const);

const mappedOutputsIn = <Failure, Requirements>(
  packageDirectory: string,
  known: ReadonlySet<string>,
  compilerOption: (name: string) => unknown,
  files: () => Effect.Effect<ReadonlySet<string>, Failure, Requirements>,
  path: Path.Path,
  isDeclarationFile: (file: string) => boolean,
) =>
  Effect.gen(function* () {
    const root = compilerOption("rootDir");
    const outputDirectory = compilerOption("outDir");
    const declarationDirectory = compilerOption("declarationDir") ?? outputDirectory;
    const hasAnEmittingSourceRoot = typeof root === "string" && compilerOption("noEmit") !== true;
    if (!hasAnEmittingSourceRoot) {
      return [];
    }
    const emitsJavaScript =
      typeof outputDirectory === "string" && compilerOption("emitDeclarationOnly") !== true;
    const emitsDeclarations =
      typeof declarationDirectory === "string" &&
      (compilerOption("declaration") === true ||
        compilerOption("composite") === true ||
        compilerOption("emitDeclarationOnly") === true);
    const emitsFiles = emitsJavaScript || emitsDeclarations;
    if (!emitsFiles) {
      return [];
    }
    const inputRoot = path.resolve(packageDirectory, root);
    const outputIn = (directory: string, stem: string, extension: string) =>
      path
        .relative(
          packageDirectory,
          path.resolve(packageDirectory, directory, `${stem}${extension}`),
        )
        .split(path.sep)
        .join("/");
    return [...(yield* files())].flatMap((file) => {
      const extension = TYPESCRIPT_EXTENSION.exec(file)?.groups?.["extension"];
      const isKnownSource = known.has(file) && !isDeclarationFile(file) && extension !== undefined;
      if (!isKnownSource) {
        return [];
      }
      const relative = path.relative(inputRoot, path.join(packageDirectory, file));
      const isOutsideSourceRoot = relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
      if (isOutsideSourceRoot) {
        return [];
      }
      const preservesJsx = extension === "tsx" && compilerOption("jsx") === PRESERVE_JSX;
      const [javascript, declaration] = MODULE_OUTPUTS.get(extension) ?? [
        preservesJsx ? ".jsx" : ".js",
        ".d.ts",
      ];
      const stem = relative.replace(TYPESCRIPT_EXTENSION, "");
      const outputs: (readonly [string, string])[] = [];
      if (emitsJavaScript) {
        outputs.push([outputIn(outputDirectory, stem, javascript), file]);
      }
      if (emitsDeclarations) {
        outputs.push([outputIn(declarationDirectory, stem, declaration), file]);
      }
      return outputs;
    });
  });

const uniqueBuildOutputsOf = (mappings: readonly (readonly [string, string])[]) => {
  const byOutput = Map.groupBy(mappings, ([output]) => output);
  return [...byOutput].flatMap(([output, pairs]) => {
    const [first, ...others] = [...new Set(pairs.map(([, source]) => source))];
    const hasUniqueSource = first !== undefined && others.length === 0;
    return hasUniqueSource ? [[output, first] as const] : [];
  });
};

export const PACKAGE_ENTRY_RULES = {
  PackageExportsMixKeys,
  sourcesAmong,
  isCompilerConfig: (file: string) => PACKAGE_COMPILER_CONFIG.test(file),
  mappedOutputsIn,
  uniqueBuildOutputsOf,
  declaresCompiledEntries: (
    entries: readonly string[],
    subpaths: Parameters<typeof sourcesAmong>[3],
    isScript: (path: string) => boolean,
    isTypeScriptSourceFile: (path: string) => boolean,
  ) =>
    [...entries, ...subpaths.flatMap(({ targets }) => targets.map(({ target }) => target))].some(
      (entry) => isScript(entry) && !isTypeScriptSourceFile(entry),
    ),
} as const;
