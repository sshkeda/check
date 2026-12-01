import { Visitor } from "oxc-parser";
import type {
  Argument,
  Expression,
  ImportName,
  ObjectExpression,
  ParseResult,
  TSImportTypeQualifier,
  Span,
} from "oxc-parser";

import type { MODULE_REQUEST_KINDS } from "../../../shared/module-request-syntax.ts";
import {
  URL_CONSTRUCTOR,
  isImportMetaUrl,
  literalSpecifierOf,
} from "../../../shared/module-request-syntax.ts";

const REQUIRE = "require";
const CREATE_REQUIRE = "createRequire";
const RESOLVE = "resolve";
const BUN_GLOBAL = "Bun";
const BUILD = "build";
const ENTRYPOINTS = "entrypoints";
const WORKER_CONSTRUCTORS = new Set(["Worker", "SharedWorker"]);
const PRELOAD_OPTION = "preload";
const FILE_URL_TO_PATH = "fileURLToPath";
const URL_PATH_PROPERTIES = new Set(["pathname", "href"]);
const URL_QUERY_OR_FRAGMENT = /[?#][\s\S]*$/u;
const QUERY = /\?[\s\S]*$/u;

export const withoutQuery = (specifier: string) => specifier.replace(QUERY, "");

const calleeName = (callee: Expression) => {
  if (callee.type === "Identifier") {
    return callee.name;
  }
  const readsNamedProperty =
    callee.type === "MemberExpression" && !callee.computed && "name" in callee.property;
  return readsNamedProperty ? callee.property.name : undefined;
};

const isModuleUrl = (node: Expression) =>
  node.type === "NewExpression" &&
  node.callee.type === "Identifier" &&
  node.callee.name === URL_CONSTRUCTOR &&
  isImportMetaUrl(node.arguments[1]);

const isBunBuild = (callee: Expression) =>
  callee.type === "MemberExpression" &&
  !callee.computed &&
  callee.object.type === "Identifier" &&
  callee.object.name === BUN_GLOBAL &&
  callee.property.name === BUILD;

const isCreateRequireCall = (node: Expression | null | undefined) =>
  node?.type === "CallExpression" && calleeName(node.callee) === CREATE_REQUIRE;

const urlConstructionOf = (node: Expression): number | undefined => {
  if (isModuleUrl(node)) {
    return node.start;
  }
  const isFileUrlToPathCall =
    node.type === "CallExpression" && calleeName(node.callee) === FILE_URL_TO_PATH;
  if (isFileUrlToPathCall) {
    const [argument] = node.arguments;
    const isMissingOrSpreadArgument = argument === undefined || argument.type === "SpreadElement";
    return isMissingOrSpreadArgument ? undefined : urlConstructionOf(argument);
  }
  const readsUrlPathProperty =
    node.type === "MemberExpression" &&
    !node.computed &&
    URL_PATH_PROPERTIES.has(node.property.name);
  if (readsUrlPathProperty) {
    return urlConstructionOf(node.object);
  }
  return undefined;
};

const firstNameOf = (qualifier: TSImportTypeQualifier): string =>
  qualifier.type === "Identifier" ? qualifier.name : firstNameOf(qualifier.left);

export const EVERY_EXPORT = "*";
export const DEFAULT_EXPORT = "default";

const importedNameOf = ({ kind, name }: ImportName) => {
  if (kind === "Default") {
    return DEFAULT_EXPORT;
  }
  return kind === "Name" ? (name ?? DEFAULT_EXPORT) : EVERY_EXPORT;
};

const requestOf = (
  specifier: string,
  { start, end }: Span,
  kind: (typeof MODULE_REQUEST_KINDS)[number],
  names: readonly string[],
  typeOnly = kind === "type",
  locationStart = start,
) => {
  const hasUrlFragment = kind === "url" || kind === "launch";
  return {
    specifier: hasUrlFragment
      ? specifier.replace(URL_QUERY_OR_FRAGMENT, "")
      : withoutQuery(specifier),
    start,
    end,
    locationStart,
    kind,
    names,
    typeOnly,
    base: kind === "build" ? "package" : "source",
  } as const;
};

const staticRequestsIn = (parsed: ParseResult) => [
  ...parsed.module.staticImports.map(({ moduleRequest, start, entries }) =>
    requestOf(
      moduleRequest.value,
      moduleRequest,
      "static",
      entries.map((entry) => importedNameOf(entry.importName)),
      entries.length > 0 && entries.every((entry) => entry.isType),
      start,
    ),
  ),
  ...parsed.module.staticExports.flatMap(({ entries }) =>
    entries.flatMap(({ moduleRequest, start, importName, isType }) =>
      moduleRequest === null
        ? []
        : [
            requestOf(
              moduleRequest.value,
              moduleRequest,
              "static",
              [importName.kind === "Name" ? (importName.name ?? DEFAULT_EXPORT) : EVERY_EXPORT],
              isType,
              start,
            ),
          ],
    ),
  ),
];

export const moduleRequestsIn = (parsed: ParseResult) => {
  const requests = staticRequestsIn(parsed);
  const reportedByNoRequireImports = new Set<number>();
  const add = (
    node: Expression,
    kind: (typeof requests)[number]["kind"],
    names: readonly string[] = [EVERY_EXPORT],
  ) => {
    const specifier = literalSpecifierOf(node);
    if (specifier !== undefined) {
      requests.push(requestOf(specifier, node, kind, names));
    }
  };
  const createdRequires = new Set<string>();
  new Visitor({
    VariableDeclarator(node) {
      const declared = node.id;
      const bindsCreateRequire = declared.type === "Identifier" && isCreateRequireCall(node.init);
      if (bindsCreateRequire) {
        createdRequires.add(declared.name);
      }
    },
  }).visit(parsed.program);
  const constantObjects = new Map<string, ObjectExpression>();
  const launched = new Set<number>();
  const launch = (node: Argument | null | undefined) => {
    const isMissingOrSpread = node === null || node === undefined || node.type === "SpreadElement";
    if (isMissingOrSpread) {
      return;
    }
    if (node.type === "ArrayExpression") {
      for (const element of node.elements) {
        launch(element);
      }
      return;
    }
    const start = urlConstructionOf(node);
    if (start !== undefined) {
      launched.add(start);
    }
  };
  const optionValue = (options: Argument | undefined, name: string): Expression[] => {
    if (options?.type === "Identifier") {
      const constant = constantObjects.get(options.name);
      return constant === undefined ? [] : optionValue(constant, name);
    }
    if (options?.type === "SpreadElement") {
      return optionValue(options.argument, name);
    }
    if (options?.type === "ParenthesizedExpression") {
      return optionValue(options.expression, name);
    }
    if (options?.type === "ConditionalExpression") {
      return [...optionValue(options.consequent, name), ...optionValue(options.alternate, name)];
    }
    if (options?.type !== "ObjectExpression") {
      return [];
    }
    return options.properties.flatMap((property) => {
      if (property.type === "SpreadElement") {
        return optionValue(property, name);
      }
      const isPropertyForOption =
        !property.computed && property.key.type === "Identifier" && property.key.name === name;
      return isPropertyForOption ? [property.value] : [];
    });
  };
  for (const statement of parsed.program.body) {
    const declaration =
      statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    const isConstDeclaration =
      declaration?.type === "VariableDeclaration" && declaration.kind === "const";
    if (!isConstDeclaration) {
      continue;
    }
    for (const { id, init: value } of declaration.declarations) {
      const bindsConstantObject = id.type === "Identifier" && value?.type === "ObjectExpression";
      if (bindsConstantObject) {
        constantObjects.set(id.name, value);
      }
    }
  }
  new Visitor({
    NewExpression(node) {
      const isWorkerConstructor =
        node.callee.type === "Identifier" && WORKER_CONSTRUCTORS.has(node.callee.name);
      if (isWorkerConstructor) {
        const [entry, options] = node.arguments;
        launch(entry);
        for (const preload of optionValue(options, PRELOAD_OPTION)) {
          launch(preload);
        }
      }
    },
    CallExpression(node) {
      if (isBunBuild(node.callee)) {
        const [options] = node.arguments;
        for (const entrypoints of optionValue(options, ENTRYPOINTS)) {
          launch(entrypoints);
        }
      }
    },
  }).visit(parsed.program);
  new Visitor({
    ImportExpression(node) {
      add(node.source, "dynamic");
    },
    CallExpression(node) {
      const [first] = node.arguments;
      const isMissingOrSpread = first === undefined || first.type === "SpreadElement";
      if (isMissingOrSpread) {
        return;
      }
      const { callee } = node;
      const isBunBuildWithOptionsObject = isBunBuild(callee) && first.type === "ObjectExpression";
      if (isBunBuildWithOptionsObject) {
        for (const property of first.properties) {
          if (property.type !== "Property") {
            continue;
          }
          const { key, value: entrypointsValue } = property;
          const listsEntrypoints =
            !property.computed &&
            key.type === "Identifier" &&
            key.name === ENTRYPOINTS &&
            entrypointsValue.type === "ArrayExpression";
          if (listsEntrypoints) {
            for (const element of entrypointsValue.elements) {
              const isEntrypointNotBuiltFromModuleUrl =
                element !== null &&
                element.type !== "SpreadElement" &&
                urlConstructionOf(element) === undefined;
              if (isEntrypointNotBuiltFromModuleUrl) {
                add(element, "build");
              }
            }
          }
        }
        return;
      }
      const callsRequire =
        (callee.type === "Identifier" &&
          (callee.name === REQUIRE || createdRequires.has(callee.name))) ||
        isCreateRequireCall(callee);
      const callsImportMetaResolve =
        callee.type === "MemberExpression" &&
        !callee.computed &&
        callee.property.type === "Identifier" &&
        callee.property.name === RESOLVE &&
        callee.object.type === "MetaProperty";
      const callsTheGlobalRequire =
        callee.type === "Identifier" && callee.name === REQUIRE && !createdRequires.has(REQUIRE);
      if (callsTheGlobalRequire) {
        reportedByNoRequireImports.add(first.start);
      }
      if (callsRequire) {
        add(first, "require");
      } else if (callsImportMetaResolve) {
        add(first, "resolve");
      }
    },
    NewExpression(node) {
      const [first, second] = node.arguments;
      const isUrlRelativeToModule =
        node.callee.type === "Identifier" &&
        node.callee.name === URL_CONSTRUCTOR &&
        first !== undefined &&
        first.type !== "SpreadElement" &&
        isImportMetaUrl(second);
      if (isUrlRelativeToModule) {
        if (launched.has(node.start)) {
          add(first, "launch", []);
        } else {
          add(first, "url");
        }
      }
    },
    TSImportType(node) {
      add(node.source, "type", [
        node.qualifier === null ? EVERY_EXPORT : firstNameOf(node.qualifier),
      ]);
    },
    TSExternalModuleReference(node) {
      reportedByNoRequireImports.add(node.expression.start);
      add(node.expression, "require");
    },
  }).visit(parsed.program);
  return { requests, reportedByNoRequireImports };
};
