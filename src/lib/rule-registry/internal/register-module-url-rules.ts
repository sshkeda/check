import { Record, Schema } from "effect";
import { Visitor } from "oxc-parser";
import type { Argument, Expression, ParseResult } from "oxc-parser";

import {
  IMPORT,
  importMetaPropertyOf,
  isImportMetaUrl,
  literalSpecifierOf,
  URL_CONSTRUCTOR,
} from "../../../shared/module-request-syntax.ts";

const MODULE_DIRECTORY_PROPERTIES = new Set(["dir", "dirname"]);
const MODULE_FILE_PROPERTIES = new Set(["path", "filename"]);
const PATH_DECLARATIONS =
  /^(?:effect\/dist\/path\.d\.ts|@types\/node\/(?:ts[\d.]+\/)?path\.d\.ts)$/u;
const PATH_OPERATIONS = new Set([
  "dirname",
  "join",
  "normalize",
  "relative",
  "resolve",
  "resolveWithin",
  "toNamespacedPath",
]);
const RESOLVE_PROPERTY = "resolve";
const CURRENT_DIRECTORY = ".";
const PATH_SEPARATOR = "/";
const URL_PROPERTY = "url";
const ADDITION = "+";
const QUOTE_BEFORE = /(?:^|["'`])$/u;
const QUOTE_AFTER = /^(?:["'`]|$)/u;

const MODULE_URL_USAGE_FACTS = {
  stored: "stores import.meta.url in a variable",
  computed: "builds a module URL from a computed path",
  base: "builds a module URL on a base other than import.meta.url itself",
  other: 'uses import.meta.url outside new URL("…", import.meta.url)',
} as const;

const MODULE_URL_USAGES = Record.keys(MODULE_URL_USAGE_FACTS);

class ModuleUrlNotInline extends Schema.TaggedError<ModuleUrlNotInline>()("ModuleUrlNotInline", {
  location: Schema.String,
  usage: Schema.Literals(MODULE_URL_USAGES),
}) {
  public override get message() {
    return MODULE_URL_USAGE_FACTS[this.usage];
  }
}

class ModuleUrlPassedToFunction extends Schema.TaggedError<ModuleUrlPassedToFunction>()(
  "ModuleUrlPassedToFunction",
  { location: Schema.String, callee: Schema.String },
) {
  public override get message() {
    return `passes import.meta.url to ${this.callee}`;
  }
}

class ModuleDirectoryRead extends Schema.TaggedError<ModuleDirectoryRead>()("ModuleDirectoryRead", {
  location: Schema.String,
  property: Schema.String,
}) {
  public override get message() {
    return `reads import.meta.${this.property}, which hides module paths from Task`;
  }
}

class ModulePathFromFile extends Schema.TaggedError<ModulePathFromFile>()("ModulePathFromFile", {
  location: Schema.String,
  property: Schema.String,
  moduleFile: Schema.optionalKey(Schema.String),
}) {
  public override get message() {
    const fact = `builds a module path from import.meta.${this.property}, which hides it from Task`;
    return this.moduleFile === undefined
      ? fact
      : `${fact}. Write the URL inline as new URL("${this.moduleFile}", import.meta.url).`;
  }
}

class ComputedModuleResolution extends Schema.TaggedError<ComputedModuleResolution>()(
  "ComputedModuleResolution",
  { location: Schema.String },
) {
  public override get message() {
    return "passes a computed specifier to import.meta.resolve, which hides the module path from Task";
  }
}

const UNNAMED_FUNCTION = "a function";

const calleeTextOf = (callee: Expression) => {
  if (callee.type === "Identifier") {
    return callee.name;
  }
  const isStaticMemberCallee = callee.type === "MemberExpression" && !callee.computed;
  if (isStaticMemberCallee) {
    return callee.object.type === "Identifier"
      ? `${callee.object.name}.${callee.property.name}`
      : callee.property.name;
  }
  return UNNAMED_FUNCTION;
};

const stored = (start: number) => ({ start, usage: "stored" as const });

const passedTo = (callee: Expression) => (start: number) => ({
  start,
  callee: calleeTextOf(callee),
});

const within = (starts: readonly number[], range: { start: number; end: number }) =>
  starts.some((start) => range.start <= start && start < range.end);

const isLiteralArgument = (argument: Argument | undefined) =>
  argument !== undefined &&
  argument.type !== "SpreadElement" &&
  literalSpecifierOf(argument) !== undefined;

const isDirectoryPath = (path: Argument | undefined) => {
  const literal = path?.type === "SpreadElement" ? undefined : literalSpecifierOf(path);
  return literal === CURRENT_DIRECTORY || literal?.endsWith(PATH_SEPARATOR) === true;
};

const isLiteralResolution = (base: Argument) =>
  base.type === "CallExpression" &&
  importMetaPropertyOf(base.callee) === RESOLVE_PROPERTY &&
  base.arguments.length === 1 &&
  isLiteralArgument(base.arguments[0]);

const moduleUrlMisusesIn = (
  parsed: ParseResult,
  typedFacts: {
    readonly pathFileArguments: ReadonlyMap<number, string>;
    readonly pathUses?: ReadonlySet<number>;
    readonly directoryReads: ReadonlyMap<number, string>;
    readonly computedResolutions: readonly number[];
    readonly urlReads: readonly number[];
    readonly localUrlConstructions: ReadonlySet<number>;
  },
) => {
  const classified = new Map<
    number,
    | { readonly start: number; readonly callee: string }
    | { readonly start: number; readonly usage: keyof typeof MODULE_URL_USAGE_FACTS }
  >();
  const inline = new Set<number>();
  const moduleUrls: number[] = [];
  const importMetaStarts: number[] = [];
  const derivedBases: {
    readonly start: number;
    readonly end: number;
    readonly url: number;
  }[] = [];
  const directoryReads = new Map(typedFacts.directoryReads);
  const filePaths = new Map(typedFacts.pathFileArguments);
  const wholeFilePaths = new Set<number>();
  const computedResolutions = [...typedFacts.computedResolutions];
  const storedUrls: number[] = [];
  const classify = (
    node: Argument | Expression | null | undefined,
    misuse: (start: number) => Parameters<typeof classified.set>[1],
  ) => {
    const isImportMetaUrlNode = node !== null && node !== undefined && isImportMetaUrl(node);
    if (isImportMetaUrlNode) {
      classified.set(node.start, misuse(node.start));
    }
  };
  const filePath = (parts: readonly Argument[], isWholePath: (index: number) => boolean) => {
    for (const [index, part] of parts.entries()) {
      const property = importMetaPropertyOf(part);
      const isUsedAsAPath = typedFacts.pathUses?.has(part.start) ?? true;
      const isModuleFile =
        property !== undefined && MODULE_FILE_PROPERTIES.has(property) && isUsedAsAPath;
      if (isModuleFile) {
        filePaths.set(part.start, property);
      }
      const isThisModule = isModuleFile && isWholePath(index);
      if (isThisModule) {
        wholeFilePaths.add(part.start);
      }
    }
  };
  new Visitor({
    MetaProperty(node) {
      if (node.meta.name === IMPORT) {
        importMetaStarts.push(node.start);
      }
    },
    MemberExpression(node) {
      const property = importMetaPropertyOf(node);
      if (property === URL_PROPERTY) {
        moduleUrls.push(node.start);
      }
      const isModuleDirectory = property !== undefined && MODULE_DIRECTORY_PROPERTIES.has(property);
      if (isModuleDirectory) {
        directoryReads.set(node.start, property);
      }
    },
    VariableDeclarator(node) {
      classify(node.init, stored);
      const { id, init: initializer } = node;
      const destructuresImportMeta =
        id.type === "ObjectPattern" &&
        initializer?.type === "MetaProperty" &&
        initializer.meta.name === IMPORT;
      if (destructuresImportMeta) {
        for (const entry of id.properties) {
          if (entry.type !== "Property") {
            continue;
          }
          const { key, computed } = entry;
          if (key.type === "PrivateIdentifier") {
            continue;
          }
          const isBareKey = !computed && key.type === "Identifier";
          const property = isBareKey ? key.name : literalSpecifierOf(key);
          const isModuleDirectory =
            property !== undefined && MODULE_DIRECTORY_PROPERTIES.has(property);
          if (isModuleDirectory) {
            directoryReads.set(entry.start, property);
          }
          if (property === URL_PROPERTY) {
            storedUrls.push(entry.start);
          }
        }
      }
    },
    AssignmentExpression(node) {
      classify(node.right, stored);
    },
    Property(node) {
      if (node.value.type === "MemberExpression") {
        classify(node.value, stored);
      }
    },
    CallExpression(node) {
      for (const argument of node.arguments) {
        classify(argument, passedTo(node.callee));
      }
      const resolvesComputedSpecifier =
        importMetaPropertyOf(node.callee) === RESOLVE_PROPERTY &&
        !isLiteralArgument(node.arguments[0]);
      if (resolvesComputedSpecifier) {
        computedResolutions.push(node.start);
      }
    },
    NewExpression(node) {
      const [path, base] = node.arguments;
      const isUrl =
        node.callee.type === "Identifier" &&
        node.callee.name === URL_CONSTRUCTOR &&
        !typedFacts.localUrlConstructions.has(node.start);
      for (const argument of node.arguments) {
        classify(argument, passedTo(node.callee));
      }
      const isUrlWithBase = isUrl && base !== undefined;
      const namesTheDirectoryOfAResolvedModule =
        base !== undefined && isDirectoryPath(path) && isLiteralResolution(base);
      if (isUrl) {
        filePath(node.arguments, () => node.arguments.length === 1);
      }
      if (isUrlWithBase) {
        if (isImportMetaUrl(base)) {
          if (isLiteralArgument(path)) {
            inline.add(base.start);
          } else {
            classify(base, (start) => ({ start, usage: "computed" }));
          }
        } else if (!namesTheDirectoryOfAResolvedModule) {
          derivedBases.push({ start: base.start, end: base.end, url: node.start });
        }
      }
    },
    TemplateLiteral(node) {
      filePath(node.expressions, (index) => {
        const before = node.quasis[index]?.value.cooked ?? "";
        const after = node.quasis[index + 1]?.value.cooked ?? "";
        return QUOTE_BEFORE.test(before) && QUOTE_AFTER.test(after);
      });
    },
    BinaryExpression(node) {
      if (node.operator === ADDITION) {
        filePath([node.left, node.right], () => false);
      }
    },
  }).visit(parsed.program);
  const misuses = [
    ...moduleUrls
      .filter((start) => !inline.has(start))
      .map(
        (start): Parameters<typeof classified.set>[1] =>
          classified.get(start) ?? { start, usage: "other" },
      ),
    ...storedUrls.map((start) => stored(start)),
    ...typedFacts.urlReads.map((start) => ({ start, usage: "other" as const })),
  ];
  const reported = [
    ...misuses.map(({ start }) => start),
    ...directoryReads.keys(),
    ...filePaths.keys(),
  ];
  for (const base of derivedBases) {
    const isUnreportedBaseFromImportMeta =
      within(importMetaStarts, base) && !within(reported, base);
    if (isUnreportedBaseFromImportMeta) {
      misuses.push({ start: base.url, usage: "base" });
    }
  }
  return { misuses, directoryReads, filePaths, wholeFilePaths, computedResolutions };
};

const moduleFileOf = (location: string) => {
  const file = location.slice(0, location.lastIndexOf(":"));
  return file.slice(file.lastIndexOf("/") + 1);
};

const violationsIn = (
  parsed: ParseResult,
  locationAt: (start: number) => string,
  typedFacts: Parameters<typeof moduleUrlMisusesIn>[1] = {
    pathFileArguments: new Map(),
    directoryReads: new Map(),
    computedResolutions: [],
    urlReads: [],
    localUrlConstructions: new Set(),
  },
) => {
  const { misuses, directoryReads, filePaths, wholeFilePaths, computedResolutions } =
    moduleUrlMisusesIn(parsed, typedFacts);
  return [
    ...misuses.map(({ start, ...misuse }) => {
      const location = locationAt(start);
      return "callee" in misuse
        ? new ModuleUrlPassedToFunction({ location, callee: misuse.callee })
        : new ModuleUrlNotInline({ location, usage: misuse.usage });
    }),
    ...Array.from(
      directoryReads,
      ([start, property]) => new ModuleDirectoryRead({ location: locationAt(start), property }),
    ),
    ...Array.from(filePaths, ([start, property]) => {
      const location = locationAt(start);
      return wholeFilePaths.has(start)
        ? new ModulePathFromFile({ location, property, moduleFile: moduleFileOf(location) })
        : new ModulePathFromFile({ location, property });
    }),
    ...computedResolutions.map(
      (start) => new ComputedModuleResolution({ location: locationAt(start) }),
    ),
  ];
};

export const MODULE_URL_RULES = {
  pathConstruction: {
    declaration: PATH_DECLARATIONS,
    operations: PATH_OPERATIONS,
  },
  importMetaProperties: {
    file: MODULE_FILE_PROPERTIES,
    directory: MODULE_DIRECTORY_PROPERTIES,
    url: URL_PROPERTY,
    resolve: RESOLVE_PROPERTY,
  },
  violations: [
    ModuleUrlNotInline,
    ModuleUrlPassedToFunction,
    ModuleDirectoryRead,
    ModulePathFromFile,
    ComputedModuleResolution,
  ],
  violationsIn,
} as const;
