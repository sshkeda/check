import { Effect } from "effect";
import { NodeFlags, SyntaxKind } from "typescript/unstable/ast";
import type { Identifier, Node, SourceFile, VariableDeclaration } from "typescript/unstable/ast";
import {
  isArrowFunction,
  isBinaryExpression,
  isCallSignatureDeclaration,
  isConstructorDeclaration,
  isConstructSignatureDeclaration,
  isFunctionDeclaration,
  isFunctionExpression,
  isFunctionTypeNode,
  isMethodDeclaration,
  isMethodSignatureDeclaration,
  isBindingElement,
  isCallExpression,
  isIdentifier,
  isNewExpression,
  isParameterDeclaration,
  isObjectBindingPattern,
  isPropertyAccessExpression,
  isStringLiteralLikeNode,
  isTemplateExpression,
  isTemplateSpan,
  isVariableDeclaration,
} from "typescript/unstable/ast/is";
import type { Checker } from "typescript/unstable/async";

import { URL_CONSTRUCTOR } from "../../../../../shared/module-request-syntax.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { withoutQuery } from "../../../shared/find-module-requests.ts";
import {
  BUN_DECLARATIONS,
  calleeNameOf,
  importMetaPropertyOf,
  isImportMeta,
  MENTIONS_IMPORT_META,
  memberNameOf,
  moduleUrlFactsOf,
} from "../../../shared/find-module-urls-written-to-files.ts";
import type { TypeScriptApiFailed } from "../../../shared/project-config-and-tool-errors.ts";
import {
  callSignatureAt,
  callsIn,
  packageCalleesAmong,
  parentOf,
  resolvedSymbols,
} from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import { isWrapper, withoutWrappers } from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  resolveTypeScriptNode,
  CONCURRENT_TYPESCRIPT_REQUESTS,
  packageFileOf,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";

const { pathConstruction, importMetaProperties } = RULE_REGISTRY.importBoundaries.urls;
const WHOLE_IMPORT_META = Symbol("import.meta");
const PATH_USE_DECLARATIONS =
  /^(?:@types\/node\/(?:ts[\d.]+\/)?(?:fs|fs\/promises|path|worker_threads|child_process|module|url)\.d\.ts|effect\/dist\/(?:filesystem|path)\.d\.ts)$/u;
const BUN_PATH_USE_NAMES = new Set([
  "file",
  "write",
  "spawn",
  "spawnSync",
  "Worker",
  "resolve",
  "resolveSync",
]);
const PATH_TYPES = /\b(?:PathLike|PathOrFileDescriptor|URL)\b/u;
const STRING_TYPE = /\bstring\b/u;
const PATH_PARAMETER_NAMES =
  /^(?:path|paths|pathSegments|segments|file|fileName|filename|filePath|from|to|oldPath|newPath|existingPath|src|dest|destination|target|prefix|directory|dir|modulePath|moduleId|specifier)$/iu;
const REQUIRE = "require";
const RESOLVE = "resolve";
const FOLLOWED_CONSTANTS = 4;

const isModuleFileArgument = (node: Node) => {
  const property = importMetaPropertyOf(node);
  return property !== undefined && importMetaProperties.file.has(property);
};

const isConstDeclaration = (declaration: VariableDeclaration) =>
  (declaration.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const;

const destructuredKeyOf = (node: Node) => {
  const isPatternEntry =
    isBindingElement(node) &&
    node.dotDotDotToken === undefined &&
    isObjectBindingPattern(node.parent) &&
    isVariableDeclaration(node.parent.parent) &&
    node.parent.parent.initializer !== undefined;
  if (!isPatternEntry) {
    return;
  }
  const key = node.propertyName ?? node.name;
  const isNamedKey = key !== undefined && (isIdentifier(key) || isStringLiteralLikeNode(key));
  const declaration = node.parent.parent;
  const hasSource = isNamedKey && declaration.initializer !== undefined;
  return hasSource
    ? { name: key.text, source: withoutWrappers(declaration.initializer), declaration }
    : undefined;
};

const importMetaBindingOf = (
  checker: Checker,
  node: Node | undefined,
  sourceFile: SourceFile,
  seen: ReadonlySet<number> = new Set(),
): Effect.Effect<string | typeof WHOLE_IMPORT_META | undefined, TypeScriptApiFailed> =>
  Effect.gen(function* () {
    if (node?.getSourceFile() !== sourceFile) {
      return;
    }
    const aliasOf = (reference: Node) =>
      Effect.gen(function* () {
        const [symbol] = yield* resolvedSymbols(checker, [reference]);
        const handle = symbol?.valueDeclaration;
        const isNew = symbol !== undefined && handle !== undefined && !seen.has(symbol.id);
        if (!isNew) {
          return;
        }
        const declaration = yield* resolveTypeScriptNode(
          checker,
          "read an import.meta alias",
          handle,
        );
        return yield* importMetaBindingOf(
          checker,
          declaration,
          sourceFile,
          new Set([...seen, symbol.id]),
        );
      });
    const destructured = destructuredKeyOf(node);
    if (destructured !== undefined) {
      const { name, source, declaration } = destructured;
      if (isImportMeta(source)) {
        return name;
      }
      const isConstAlias = isIdentifier(source) && isConstDeclaration(declaration);
      const isAliasOfImportMeta = isConstAlias && (yield* aliasOf(source)) === WHOLE_IMPORT_META;
      return isAliasOfImportMeta ? name : undefined;
    }
    const declared = isVariableDeclaration(node) ? node.initializer : undefined;
    const initializer = declared === undefined ? undefined : withoutWrappers(declared);
    if (initializer === undefined) {
      return;
    }
    if (isImportMeta(initializer)) {
      return WHOLE_IMPORT_META;
    }
    const property = importMetaPropertyOf(initializer);
    if (property !== undefined) {
      return property;
    }
    const isConst = isVariableDeclaration(node) && isConstDeclaration(node);
    if (!isConst) {
      return;
    }
    if (isIdentifier(initializer)) {
      return (yield* aliasOf(initializer)) === WHOLE_IMPORT_META ? WHOLE_IMPORT_META : undefined;
    }
    const member = memberNameOf(initializer);
    const readsAnAlias = member !== undefined && isIdentifier(member.object);
    const readsImportMetaAlias =
      readsAnAlias && (yield* aliasOf(member.object)) === WHOLE_IMPORT_META;
    return readsImportMetaAlias ? member.name : undefined;
  });

const importMetaBindingNamesIn = (sourceFile: SourceFile) => {
  const properties = new Set<string>();
  const objects = new Set<string>();
  const isImportMetaObject = (node: Node) =>
    isImportMeta(node) || (isIdentifier(node) && objects.has(node.text));
  const readsAProperty = (node: Node) => {
    const member = memberNameOf(node);
    return member !== undefined && isImportMetaObject(member.object);
  };
  const visit = (node: Node): void => {
    const isNamedValue =
      isVariableDeclaration(node) && isIdentifier(node.name) && node.initializer !== undefined;
    if (isNamedValue) {
      const initializer = withoutWrappers(node.initializer);
      if (isImportMetaObject(initializer)) {
        objects.add(node.name.text);
      } else if (readsAProperty(initializer)) {
        properties.add(node.name.text);
      }
    }
    const destructured = destructuredKeyOf(node);
    const bindingName = isBindingElement(node) ? node.name : undefined;
    const destructures =
      destructured !== undefined &&
      bindingName !== undefined &&
      isIdentifier(bindingName) &&
      isImportMetaObject(destructured.source);
    if (destructures) {
      properties.add(bindingName.text);
    }
    node.forEachChild(visit);
  };
  const sizeOf = () => properties.size + objects.size;
  const visitUntilStable = (before: number): void => {
    sourceFile.forEachChild(visit);
    if (sizeOf() !== before) {
      visitUntilStable(sizeOf());
    }
  };
  visitUntilStable(-1);
  return { properties, objects };
};

const aliasReadOf = (node: Node, names: ReturnType<typeof importMetaBindingNamesIn>) => {
  const value = withoutWrappers(node);
  const readsABinding = isIdentifier(value) && names.properties.has(value.text);
  if (readsABinding) {
    return { reference: value, member: undefined };
  }
  const member = memberNameOf(value);
  const readsAnAlias =
    member !== undefined && isIdentifier(member.object) && names.objects.has(member.object.text);
  return readsAnAlias ? { reference: member.object, member: member.name } : undefined;
};

const bindingReadsIn = (
  sourceFile: SourceFile,
  names: ReturnType<typeof importMetaBindingNamesIn>,
  localUrls: ReadonlySet<number>,
  builderArguments: readonly Node[],
) => {
  const reads: (NonNullable<ReturnType<typeof aliasReadOf>> & {
    readonly start: number;
    readonly site: "call" | "literal" | "member" | "path";
    readonly specifier?: string;
  })[] = [];
  const readAt = (
    node: Node,
    site: "call" | "literal" | "member" | "path",
    start = node.getStart(sourceFile),
    specifier?: string,
  ) => {
    const read = aliasReadOf(node, names);
    if (read !== undefined) {
      reads.push({ ...read, start, site, ...(specifier === undefined ? {} : { specifier }) });
    }
  };
  for (const argument of builderArguments) {
    readAt(argument, "path", withoutWrappers(argument).getStart(sourceFile));
  }
  const visit = (node: Node): void => {
    if (isTemplateSpan(node)) {
      readAt(node.expression, "path");
    }
    const adds = isBinaryExpression(node) && node.operatorToken.kind === SyntaxKind.PlusToken;
    if (adds) {
      readAt(node.left, "path");
      readAt(node.right, "path");
    }
    const constructsUrl =
      isNewExpression(node) &&
      isIdentifier(node.expression) &&
      node.expression.text === URL_CONSTRUCTOR &&
      !localUrls.has(node.getStart(sourceFile));
    if (constructsUrl) {
      for (const argument of node.arguments ?? []) {
        readAt(argument, "path");
      }
    }
    if (memberNameOf(node) !== undefined) {
      readAt(node, "member");
    }
    const [specifier] = isCallExpression(node) ? node.arguments : [];
    const literal = specifier === undefined ? undefined : withoutWrappers(specifier);
    const passesASpecifier = isCallExpression(node) && literal !== undefined;
    if (passesASpecifier) {
      if (isStringLiteralLikeNode(literal)) {
        readAt(node.expression, "literal", literal.getStart(sourceFile), literal.text);
      } else {
        readAt(node.expression, "call", node.getStart(sourceFile));
      }
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return reads;
};

const pathBuilderArgumentsIn = (
  checker: Checker,
  directory: string,
  sourceFile: SourceFile,
  names: ReturnType<typeof importMetaBindingNamesIn>,
) =>
  Effect.gen(function* () {
    const candidates = callsIn(sourceFile).filter((call) =>
      call.arguments.some(
        (argument) => aliasReadOf(argument, names) !== undefined || isModuleFileArgument(argument),
      ),
    );
    const calls = yield* packageCalleesAmong(checker, directory, candidates, (file) =>
      pathConstruction.declaration.test(file),
    );
    return calls
      .filter(({ name }) => pathConstruction.operations.has(name))
      .flatMap(({ call }) => call.arguments);
  });

const builtValueOf = (read: Node): Node => {
  const parent = parentOf(read);
  if (parent === undefined) {
    return read;
  }
  const isPart =
    isWrapper(parent) ||
    isTemplateExpression(parent) ||
    (isBinaryExpression(parent) && parent.operatorToken.kind === SyntaxKind.PlusToken);
  if (isPart) {
    return builtValueOf(parent);
  }
  return isTemplateSpan(parent) ? builtValueOf(parent.parent) : read;
};

const isSpecifierCall = (call: Node, value: Node) => {
  if (!isCallExpression(call)) {
    return false;
  }
  const callee = withoutWrappers(call.expression);
  const isDynamicImport = callee.kind === SyntaxKind.ImportKeyword;
  const isMetaResolve = importMetaPropertyOf(callee) === RESOLVE;
  const isRequire = isIdentifier(callee) && callee.text === REQUIRE;
  const isRequireResolve =
    isPropertyAccessExpression(callee) &&
    callee.name.text === RESOLVE &&
    isIdentifier(callee.expression) &&
    callee.expression.text === REQUIRE;
  const isSpecifier = call.arguments[0] === value;
  return isSpecifier && (isDynamicImport || isMetaResolve || isRequire || isRequireResolve);
};

const isDeclaredAsAPath = (declaration: Node, argumentIndex: number) => {
  const isASignature =
    isFunctionDeclaration(declaration) ||
    isMethodDeclaration(declaration) ||
    isMethodSignatureDeclaration(declaration) ||
    isFunctionTypeNode(declaration) ||
    isConstructorDeclaration(declaration) ||
    isConstructSignatureDeclaration(declaration) ||
    isCallSignatureDeclaration(declaration) ||
    isArrowFunction(declaration) ||
    isFunctionExpression(declaration);
  const parameters: readonly Node[] = isASignature ? [...declaration.parameters] : [];
  const last = parameters.at(-1);
  const isRest =
    last !== undefined && isParameterDeclaration(last) && last.dotDotDotToken !== undefined;
  const found = parameters[argumentIndex] ?? (isRest ? last : undefined);
  const isAParameter = found !== undefined && isParameterDeclaration(found);
  if (!isAParameter) {
    return false;
  }
  const typeText = found.type?.getText(declaration.getSourceFile()) ?? "";
  const isNamedAsAPath = isIdentifier(found.name) && PATH_PARAMETER_NAMES.test(found.name.text);
  return PATH_TYPES.test(typeText) || (STRING_TYPE.test(typeText) && isNamedAsAPath);
};

const isPathApiCall = (checker: Checker, directory: string, call: Node, argument: Node) =>
  Effect.gen(function* () {
    const handle = (yield* callSignatureAt(checker, call))?.declaration;
    if (handle === undefined) {
      return false;
    }
    const file = packageFileOf(directory, handle.path);
    if (file === undefined) {
      return false;
    }
    const calleeName = calleeNameOf(call);
    const isBunPathApi =
      BUN_DECLARATIONS.test(file) && calleeName !== undefined && BUN_PATH_USE_NAMES.has(calleeName);
    const isPathApi = PATH_USE_DECLARATIONS.test(file) || isBunPathApi;
    const isInvocation = isCallExpression(call) || isNewExpression(call);
    const isAPathApiInvocation = isPathApi && isInvocation;
    if (!isAPathApiInvocation) {
      return false;
    }
    const declaration = yield* resolveTypeScriptNode(
      checker,
      "read a path function's parameters",
      handle,
    );
    const callArguments: readonly Node[] = call.arguments ?? [];
    const argumentIndex = callArguments.indexOf(argument);
    return declaration !== undefined && isDeclaredAsAPath(declaration, argumentIndex);
  });

const pathUses = {
  reaches: (
    checker: Checker,
    directory: string,
    sourceFile: SourceFile,
    localUrls: ReadonlySet<number>,
    read: Node,
    followed: number,
  ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof callSignatureAt>>> =>
    Effect.gen(function* () {
      const value = builtValueOf(read);
      const parent = parentOf(value);
      if (parent === undefined) {
        return false;
      }
      if (isSpecifierCall(parent, value)) {
        return true;
      }
      const isArgument =
        (isCallExpression(parent) || isNewExpression(parent)) &&
        (parent.arguments?.some((argument) => argument === value) ?? false);
      if (isArgument) {
        const isUrl =
          isNewExpression(parent) &&
          isIdentifier(parent.expression) &&
          parent.expression.text === URL_CONSTRUCTOR &&
          !localUrls.has(parent.getStart(sourceFile));
        return isUrl || (yield* isPathApiCall(checker, directory, parent, value));
      }
      const isNamedConstant =
        isVariableDeclaration(parent) &&
        parent.initializer === value &&
        isIdentifier(parent.name) &&
        isConstDeclaration(parent) &&
        followed < FOLLOWED_CONSTANTS;
      if (!isNamedConstant) {
        return false;
      }
      return yield* pathUses.anyReadReaches(
        checker,
        directory,
        sourceFile,
        localUrls,
        parent.name,
        followed + 1,
      );
    }),
  anyReadReaches: (
    checker: Checker,
    directory: string,
    sourceFile: SourceFile,
    localUrls: ReadonlySet<number>,
    name: Identifier,
    followed: number,
  ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof callSignatureAt>>> =>
    Effect.gen(function* () {
      const symbol = yield* typeScriptRequest(checker, "resolve a module path constant", () =>
        checker.getSymbolAtLocation(name),
      );
      if (symbol === undefined) {
        return false;
      }
      const references = yield* typeScriptRequest(
        checker,
        "find a module path constant's reads",
        () => checker.getReferencesToSymbolInFile(sourceFile.fileName, symbol),
      );
      const reads = yield* Effect.forEach(references, (reference) =>
        resolveTypeScriptNode(checker, "read a module path constant's read", reference),
      );
      const others = reads.flatMap((read): readonly Node[] => {
        const isAnotherRead = read !== undefined && read.pos !== name.pos;
        return isAnotherRead ? [read] : [];
      });
      const reached = yield* Effect.forEach(others, (read) =>
        pathUses.reaches(checker, directory, sourceFile, localUrls, read, followed),
      );
      return reached.some(Boolean);
    }),
};

const moduleFileReadsIn = (
  sourceFile: SourceFile,
  names: ReturnType<typeof importMetaBindingNamesIn>,
) => {
  const reads: Node[] = [];
  const visit = (node: Node): void => {
    const isRead = isModuleFileArgument(node) || aliasReadOf(node, names) !== undefined;
    if (isRead) {
      reads.push(node);
      return;
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return reads;
};

const moduleFileReadsUsedAsPaths = (
  checker: Checker,
  directory: string,
  sourceFile: SourceFile,
  names: ReturnType<typeof importMetaBindingNamesIn>,
  localUrls: ReadonlySet<number>,
) =>
  Effect.gen(function* () {
    const reads = moduleFileReadsIn(sourceFile, names);
    const used = yield* Effect.forEach(
      reads,
      (read) =>
        pathUses
          .reaches(checker, directory, sourceFile, localUrls, read, 0)
          .pipe(Effect.map((isUsed) => (isUsed ? [read.getStart(sourceFile)] : []))),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return new Set(used.flat());
  });

const importMetaFactsIn = (
  checker: Checker,
  directory: string,
  sourceFile: SourceFile,
  localUrls: ReadonlySet<number>,
) =>
  Effect.gen(function* () {
    const names = importMetaBindingNamesIn(sourceFile);
    const builderArguments = yield* pathBuilderArgumentsIn(checker, directory, sourceFile, names);
    const pathFileArguments = new Map<number, string>();
    for (const argument of builderArguments) {
      const property = importMetaPropertyOf(argument);
      const isModuleFile = property !== undefined && importMetaProperties.file.has(property);
      if (isModuleFile) {
        pathFileArguments.set(withoutWrappers(argument).getStart(sourceFile), property);
      }
    }
    const pathUseStarts = yield* moduleFileReadsUsedAsPaths(
      checker,
      directory,
      sourceFile,
      names,
      localUrls,
    );
    const reads = bindingReadsIn(sourceFile, names, localUrls, builderArguments);
    const symbols = yield* resolvedSymbols(
      checker,
      reads.map(({ reference }) => reference),
    );
    const bindings = yield* Effect.forEach(
      symbols,
      (symbol) => {
        const declaration = symbol?.valueDeclaration;
        const isUndeclared = symbol === undefined || declaration === undefined;
        return isUndeclared
          ? Effect.undefined
          : resolveTypeScriptNode(checker, "read an import.meta binding", declaration).pipe(
              Effect.flatMap((node) =>
                importMetaBindingOf(checker, node, sourceFile, new Set([symbol.id])),
              ),
            );
      },
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    const directoryReads = new Map<number, string>();
    const computedResolutions: number[] = [];
    const urlReads: number[] = [];
    const literalResolutions: { readonly start: number; readonly specifier: string }[] = [];
    for (const [index, { member, start, site, specifier }] of reads.entries()) {
      const binding = bindings[index];
      const property = member === undefined ? binding : binding === WHOLE_IMPORT_META && member;
      if (typeof property !== "string") {
        continue;
      }
      const buildsAPath =
        site === "path" &&
        importMetaProperties.file.has(property) &&
        (pathUseStarts.has(start) || pathFileArguments.has(start));
      if (buildsAPath) {
        pathFileArguments.set(start, property);
      }
      const readsADirectory = site === "member" && importMetaProperties.directory.has(property);
      if (readsADirectory) {
        directoryReads.set(start, property);
      }
      const readsTheUrl = site === "member" && property === importMetaProperties.url;
      if (readsTheUrl) {
        urlReads.push(start);
      }
      const resolvesASpecifier = site === "call" && property === importMetaProperties.resolve;
      if (resolvesASpecifier) {
        computedResolutions.push(start);
      }
      const resolvesALiteral =
        site === "literal" && property === importMetaProperties.resolve && specifier !== undefined;
      if (resolvesALiteral) {
        literalResolutions.push({ start, specifier: withoutQuery(specifier) });
      }
    }
    return {
      pathFileArguments: new Map(
        [...pathFileArguments].toSorted(([first], [second]) => first - second),
      ),
      directoryReads,
      computedResolutions,
      urlReads,
      literalResolutions,
      pathUses: pathUseStarts,
    };
  });

export const importMetaFactsByFile = (
  directory: string,
  projects: Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
) =>
  Effect.gen(function* () {
    const all = new Map<
      string,
      Effect.Success<ReturnType<typeof importMetaFactsIn>> & {
        readonly localUrlConstructions: ReadonlySet<number>;
        readonly writeDestinations: ReadonlySet<number>;
      }
    >();
    for (const { checker, sourceFiles } of projects) {
      for (const { displayName, sourceFile } of sourceFiles) {
        if (!MENTIONS_IMPORT_META.test(sourceFile.text)) {
          continue;
        }
        const { localUrlConstructions, writeDestinations } = yield* moduleUrlFactsOf(
          checker,
          directory,
          sourceFile,
        );
        const facts = yield* importMetaFactsIn(
          checker,
          directory,
          sourceFile,
          localUrlConstructions,
        );
        all.set(displayName, { ...facts, localUrlConstructions, writeDestinations });
      }
    }
    return all;
  });
