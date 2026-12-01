import { Effect } from "effect";
import type {
  CallExpression,
  Identifier,
  NewExpression,
  Node,
  SourceFile,
} from "typescript/unstable/ast";
import {
  isCallExpression,
  isElementAccessExpression,
  isIdentifier,
  isMetaProperty,
  isNewExpression,
  isPropertyAccessExpression,
  isStringLiteralLikeNode,
  isTypeReferenceNode,
} from "typescript/unstable/ast/is";
import { SymbolFlags } from "typescript/unstable/async";
import type { Checker } from "typescript/unstable/async";

import { URL_CONSTRUCTOR } from "../../../shared/module-request-syntax.ts";
import { RULE_REGISTRY } from "../../rule-registry/index.ts";
import { isScript } from "./classify-files-by-role.ts";
import type { openTypeScriptProjects } from "./query-the-typescript-project.ts";
import { packageCalleesAmong, resolvedSymbols } from "./query-the-typescript-project.ts";
import { outermostWrapperOf, withoutWrappers } from "./read-piped-steps-through-wrappers.ts";
import { packageFileOf, typeScriptRequest } from "./request-typescript-facts.ts";

const { importMetaProperties } = RULE_REGISTRY.importBoundaries.urls;

export const MENTIONS_IMPORT_META = /\bimport\s*\.\s*meta\b/u;

const NODE_URL_DECLARATION = "@types/node/url.d.ts";

export const BUN_DECLARATIONS = /^(?:bun-types|@types\/bun)\//u;

const FILE_WRITERS = [
  {
    declaration: /^@types\/node\/(?:ts[\d.]+\/)?fs(?:\/promises)?\.d\.ts$/u,
    names: new Set(["writeFile", "writeFileSync", "appendFile", "appendFileSync"]),
  },
  {
    declaration: /^effect\/dist\/filesystem\.d\.ts$/u,
    names: new Set(["writeFile", "writeFileString"]),
  },
  { declaration: BUN_DECLARATIONS, names: new Set(["write"]) },
];
const URL_PATH_PROPERTIES = new Set(["pathname", "href"]);
const FILE_URL_TO_PATH = "fileURLToPath";
const URL_QUERY_OR_FRAGMENT = /[?#][\s\S]*$/u;

export const isImportMeta = (node: Node) => isMetaProperty(node) && node.name.text === "meta";

export const memberNameOf = (node: Node) => {
  if (isPropertyAccessExpression(node)) {
    return { object: withoutWrappers(node.expression), name: node.name.text };
  }
  if (!isElementAccessExpression(node)) {
    return;
  }
  const key = node.argumentExpression;
  return isStringLiteralLikeNode(key)
    ? { object: withoutWrappers(node.expression), name: key.text }
    : undefined;
};

export const importMetaPropertyOf = (node: Node) => {
  const member = memberNameOf(withoutWrappers(node));
  const readsImportMeta = member !== undefined && isImportMeta(member.object);
  return readsImportMeta ? member.name : undefined;
};

const urlConstructionsIn = (sourceFile: SourceFile) => {
  const constructions: { readonly construction: NewExpression; readonly callee: Identifier }[] = [];
  const otherReferences: Node[] = [];
  const visit = (node: Node): void => {
    const isUrlReference = isIdentifier(node) && node.text === URL_CONSTRUCTOR;
    if (isUrlReference) {
      const { parent } = node;
      const constructsUrl = isNewExpression(parent) && parent.expression === node;
      if (constructsUrl) {
        constructions.push({ construction: parent, callee: node });
      } else if (!isTypeReferenceNode(parent)) {
        otherReferences.push(node);
      }
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return { constructions, otherReferences };
};

const localUrlConstructionsIn = (checker: Checker, directory: string, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const { constructions, otherReferences } = urlConstructionsIn(sourceFile);
    const mayBeShadowed = constructions.length > 0 && otherReferences.length > 0;
    if (!mayBeShadowed) {
      return [];
    }
    const symbols = yield* resolvedSymbols(
      checker,
      constructions.map(({ callee }) => callee),
    );
    const globalUrl = yield* typeScriptRequest(checker, "resolve the global URL constructor", () =>
      checker.resolveName(URL_CONSTRUCTOR, SymbolFlags.Value),
    );
    return constructions.flatMap(({ construction }, index) => {
      const symbol = symbols[index];
      if (symbol === undefined) {
        return [];
      }
      const isGlobalUrl = globalUrl !== undefined && symbol.id === globalUrl.id;
      const isNodeUrl = symbol.declarations.some(
        (declaration) => packageFileOf(directory, declaration.path) === NODE_URL_DECLARATION,
      );
      const isUrlConstructor = isGlobalUrl || isNodeUrl;
      return isUrlConstructor ? [] : [construction.getStart(sourceFile)];
    });
  });

export const calleeNameOf = (call: Node) => {
  const isInvocation = isCallExpression(call) || isNewExpression(call);
  const callee = isInvocation ? withoutWrappers(call.expression) : undefined;
  if (callee === undefined) {
    return;
  }
  if (isPropertyAccessExpression(callee)) {
    return callee.name.text;
  }
  return isIdentifier(callee) ? callee.text : undefined;
};

const writtenValueOf = (url: Node): Node => {
  const value = outermostWrapperOf(url);
  const { parent } = value;
  const readsThePath =
    isPropertyAccessExpression(parent) &&
    parent.expression === value &&
    URL_PATH_PROPERTIES.has(parent.name.text);
  const convertsToAPath =
    isCallExpression(parent) &&
    parent.arguments[0] === value &&
    calleeNameOf(parent) === FILE_URL_TO_PATH;
  const becomesAPath = readsThePath || convertsToAPath;
  return becomesAPath ? writtenValueOf(parent) : value;
};

const writeDestinationsAmong = (
  checker: Checker,
  directory: string,
  sourceFile: SourceFile,
  localUrls: ReadonlySet<number>,
) =>
  Effect.gen(function* () {
    const candidates: { readonly call: CallExpression; readonly start: number }[] = [];
    for (const { construction } of urlConstructionsIn(sourceFile).constructions) {
      const [path, base] = construction.arguments ?? [];
      const isModuleScriptUrl =
        path !== undefined &&
        base !== undefined &&
        isStringLiteralLikeNode(path) &&
        isScript(path.text.replace(URL_QUERY_OR_FRAGMENT, "")) &&
        importMetaPropertyOf(base) === importMetaProperties.url &&
        !localUrls.has(construction.getStart(sourceFile));
      if (!isModuleScriptUrl) {
        continue;
      }
      const written = writtenValueOf(construction);
      const call = written.parent;
      const isFirstArgument = isCallExpression(call) && call.arguments[0] === written;
      if (isFirstArgument) {
        candidates.push({ call, start: path.getStart(sourceFile) });
      }
    }
    const callees = yield* packageCalleesAmong(
      checker,
      directory,
      candidates.map(({ call }) => call),
      (file) => FILE_WRITERS.some(({ declaration }) => declaration.test(file)),
    );
    const writes = new Set(
      callees
        .filter(({ file, name }) =>
          FILE_WRITERS.some(({ declaration, names }) => declaration.test(file) && names.has(name)),
        )
        .map(({ call }) => call),
    );
    return new Set(candidates.filter(({ call }) => writes.has(call)).map(({ start }) => start));
  });

const moduleUrlFactsIn = (checker: Checker, directory: string, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const localUrlConstructions = new Set(
      yield* localUrlConstructionsIn(checker, directory, sourceFile),
    );
    const writeDestinations = yield* writeDestinationsAmong(
      checker,
      directory,
      sourceFile,
      localUrlConstructions,
    );
    return { localUrlConstructions, writeDestinations } as const;
  });

const MODULE_URL_FACTS_BY_FILE = new WeakMap<SourceFile, ReturnType<typeof moduleUrlFactsIn>>();

export const moduleUrlFactsOf = (checker: Checker, directory: string, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const found =
      MODULE_URL_FACTS_BY_FILE.get(sourceFile) ??
      (yield* Effect.cached(moduleUrlFactsIn(checker, directory, sourceFile)));
    const cached = MODULE_URL_FACTS_BY_FILE.get(sourceFile) ?? found;
    MODULE_URL_FACTS_BY_FILE.set(sourceFile, cached);
    return yield* cached;
  });

export const writeDestinationsByFile = (
  directory: string,
  projects: Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
) =>
  Effect.gen(function* () {
    const all = new Map<string, ReadonlySet<number>>();
    for (const { checker, sourceFiles } of projects) {
      for (const { displayName, sourceFile } of sourceFiles) {
        if (MENTIONS_IMPORT_META.test(sourceFile.text)) {
          const { writeDestinations } = yield* moduleUrlFactsOf(checker, directory, sourceFile);
          all.set(displayName, writeDestinations);
        }
      }
    }
    return all;
  });
