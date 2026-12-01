import { Effect, Path } from "effect";
import { ModifierFlags, NodeFlags, SyntaxKind } from "typescript/unstable/ast";
import type {
  CallExpression,
  Expression,
  Node,
  SourceFile,
  VariableDeclaration,
} from "typescript/unstable/ast";
import {
  isArrowFunction,
  isBlock,
  isCallExpression,
  isExportAssignment,
  isExportDeclaration,
  isExportKeyword,
  isExportSpecifier,
  isExpressionStatement,
  isFunctionDeclaration,
  isFunctionExpression,
  isIdentifier,
  isImportClause,
  isImportDeclaration,
  isImportSpecifier,
  isNamedExports,
  isNamedImports,
  isNamespaceImport,
  isObjectLiteralExpression,
  isPropertyAssignment,
  isPropertyAccessExpression,
  isReturnStatement,
  isShorthandPropertyAssignment,
  isSourceFile,
  isSpreadElement,
  isStringLiteral,
  isTypeNode,
  isVariableDeclaration,
  isVariableStatement,
} from "typescript/unstable/ast/is";
import { SymbolFlags } from "typescript/unstable/async";
import type { Checker, Symbol as TypeScriptSymbol, Type } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  callDeclarationAt,
  callSignatureAt,
  callsIn,
  followedImportAliases,
  nodePosition,
  packageCalleeOf,
  parentOf,
} from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import {
  outermostWrapperOf,
  referencedNameOf,
  withoutWrappers,
} from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  resolveTypeScriptNode,
  CONCURRENT_TYPESCRIPT_REQUESTS,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import { absolutePathOf } from "../../../shared/resolve-absolute-paths.ts";
import { importedPackageApis } from "./resolve-imported-package-apis.ts";
import { anyOf, isExportOf, tracedValues } from "./trace-context-values.ts";

const {
  layerTypeId: LAYER_TYPE_ID,
  provideName: PROVIDE,
  provideOperations: PROVIDE_OPERATIONS,
  effectOperations: EFFECT_OPERATIONS,
  providingModules: PROVIDING_MODULES,
  providedArgumentCount: PROVIDED_ARGUMENTS,
  providedValues: PROVIDED_VALUES,
  LayerProvidedOutsideProgramStart,
  LayerProvidesOutsideProgramStarts,
} = RULE_REGISTRY.layerProvides;

const isLayerType = (checker: Checker, type: Type | undefined) =>
  Effect.gen(function* () {
    if (type === undefined) {
      return false;
    }
    const typeId = yield* typeScriptRequest(checker, "read the layer type id", () =>
      checker.getPropertyOfType(type, LAYER_TYPE_ID),
    );
    if (typeId !== undefined) {
      return true;
    }
    const isArray = yield* typeScriptRequest(checker, "check for an array of layers", () =>
      checker.isArrayLikeType(type),
    );
    if (!isArray) {
      return false;
    }
    const indexes = yield* typeScriptRequest(checker, "read the array element type", () =>
      checker.getIndexInfosOfType(type),
    );
    return yield* anyOf(indexes, ({ valueType }) =>
      typeScriptRequest(checker, "read the layer type id", () =>
        checker.getPropertyOfType(valueType, LAYER_TYPE_ID),
      ).pipe(Effect.map((elementTypeId) => elementTypeId !== undefined)),
    );
  });

const RUNNER_CALLS = new WeakMap<CallExpression, boolean>();

const startsTheProgram = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  call: CallExpression,
) =>
  Effect.gen(function* () {
    const known = RUNNER_CALLS.get(call);
    if (known !== undefined) {
      return known;
    }
    const handle = (yield* callSignatureAt(checker, call))?.declaration;
    const isInAProgramStartFile = handle !== undefined && apis.programStartFiles.has(handle.path);
    const callee = isInAProgramStartFile ? yield* callDeclarationAt(checker, handle) : undefined;
    const isRunner =
      callee !== undefined &&
      (apis.programStarts.get(callee.declaration)?.has(callee.returnedBySignature) ?? false);
    RUNNER_CALLS.set(call, isRunner);
    return isRunner;
  });

const PIPEABLE_DECLARATION = "effect/dist/pipeable.d.ts";
const PIPE = "pipe";
const EFFECT_DECLARATION = "effect/dist/effect.d.ts";
const OUTER_DECORATIONS = new Set(["tap", "tapCause", "ensuring", "withSpan", "annotateLogs"]);

const pipeReceiverOf = (call: CallExpression) => {
  const callee = withoutWrappers(call.expression);
  const isPipe = isPropertyAccessExpression(callee) && callee.name.text === PIPE;
  return isPipe ? callee.expression : undefined;
};

const pipeableReceiverOf = (checker: Checker, directory: string, call: CallExpression) =>
  Effect.gen(function* () {
    const receiver = pipeReceiverOf(call);
    if (receiver === undefined) {
      return;
    }
    const pipe = yield* packageCalleeOf(
      checker,
      directory,
      call,
      (file) => file === PIPEABLE_DECLARATION,
    );
    return pipe?.name === PIPE ? receiver : undefined;
  });

const spellsOuterProvision = (argument: Node, provision: Node): boolean => {
  const value = withoutWrappers(argument);
  if (value === provision) {
    return true;
  }
  if (!isCallExpression(value)) {
    return false;
  }
  const receiver = pipeReceiverOf(value);
  return (
    receiver !== undefined &&
    (value.arguments.some((step) => withoutWrappers(step) === provision) ||
      spellsOuterProvision(receiver, provision))
  );
};

const endsWithProvision = (argument: Node, provision: Node) => {
  const value = withoutWrappers(argument);
  if (value === provision) {
    return true;
  }
  if (!isCallExpression(value)) {
    return false;
  }
  const lastStep = value.arguments.at(-1);
  return (
    lastStep !== undefined &&
    pipeReceiverOf(value) !== undefined &&
    withoutWrappers(lastStep) === provision
  );
};

const carriesOuterProvision = (
  checker: Checker,
  directory: string,
  argument: Node,
  provision: Node,
): Effect.Effect<boolean, Effect.Error<ReturnType<typeof typeScriptRequest>>> =>
  Effect.gen(function* () {
    const value = withoutWrappers(argument);
    if (value === provision) {
      return true;
    }
    if (!isCallExpression(value)) {
      return false;
    }
    const receiver = yield* pipeableReceiverOf(checker, directory, value);
    if (receiver === undefined) {
      return false;
    }
    return (
      value.arguments.some((step) => withoutWrappers(step) === provision) ||
      (yield* carriesOuterProvision(checker, directory, receiver, provision))
    );
  });

const isOuterDecoration = (checker: Checker, directory: string, call: CallExpression) =>
  packageCalleeOf(checker, directory, call, (file) => file === EFFECT_DECLARATION).pipe(
    Effect.map((callee) => callee !== undefined && OUTER_DECORATIONS.has(callee.name)),
  );

const undecoratedInput = (
  checker: Checker,
  directory: string,
  input: Node | undefined,
): Effect.Effect<Node | undefined, Effect.Error<ReturnType<typeof typeScriptRequest>>> =>
  Effect.gen(function* () {
    if (input === undefined) {
      return;
    }
    const value = withoutWrappers(input);
    if (!isCallExpression(value)) {
      return value;
    }
    const receiver = pipeReceiverOf(value);
    if (receiver === undefined) {
      return (yield* isOuterDecoration(checker, directory, value))
        ? yield* undecoratedInput(checker, directory, value.arguments[0])
        : undefined;
    }
    const pipe = yield* packageCalleeOf(
      checker,
      directory,
      value,
      (file) => file === PIPEABLE_DECLARATION,
    );
    if (pipe?.name !== PIPE) {
      return;
    }
    for (const step of value.arguments) {
      const operation = withoutWrappers(step);
      const preservesInput =
        isCallExpression(operation) && (yield* isOuterDecoration(checker, directory, operation));
      if (!preservesInput) {
        return;
      }
    }
    return yield* undecoratedInput(checker, directory, receiver);
  });

const soleExpressionOf = (body: Node) => {
  if (!isBlock(body)) {
    return body;
  }
  const [statement, next] = body.statements;
  const hasOneExpression =
    next === undefined &&
    statement !== undefined &&
    (isExpressionStatement(statement) || isReturnStatement(statement));
  return hasOneExpression ? statement.expression : undefined;
};

const DECLARATION_AND_ONE_USE = 2;

const usesNameOnce = (node: Node, name: string) => {
  const uses: Node[] = [];
  const visit = (child: Node): void => {
    const isNamed = isIdentifier(child) && child.text === name;
    if (isNamed) {
      uses.push(child);
    }
    child.forEachChild(visit);
  };
  visit(node);
  return uses.length === DECLARATION_AND_ONE_USE;
};

const forwardedInputsOf = (input: Node | undefined) => {
  if (input === undefined) {
    return [];
  }
  if (!isObjectLiteralExpression(input)) {
    return [input];
  }
  return input.properties.flatMap((property): Node[] => {
    if (isPropertyAssignment(property)) {
      return [property.initializer];
    }
    return isShorthandPropertyAssignment(property) ? [property.name] : [];
  });
};

const forwardsRunnerArgument = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  call: CallExpression,
  argument: Expression,
) =>
  Effect.gen(function* () {
    if (call.arguments.some(isSpreadElement)) {
      return false;
    }
    const handle = (yield* callSignatureAt(checker, call))?.declaration;
    const isLocal = handle !== undefined && apis.localSourceFiles.has(handle.path.toLowerCase());
    if (!isLocal) {
      return false;
    }
    const declaration = yield* resolveTypeScriptNode(checker, "read a program wrapper", handle);
    const isFunction =
      declaration !== undefined &&
      (isFunctionDeclaration(declaration) ||
        isArrowFunction(declaration) ||
        isFunctionExpression(declaration));
    const argumentIndex = call.arguments.indexOf(argument);
    const parameter = isFunction ? declaration.parameters[argumentIndex] : undefined;
    const canForward =
      isFunction &&
      declaration.body !== undefined &&
      declaration.asteriskToken === undefined &&
      (declaration.modifierFlags & ModifierFlags.Async) === 0 &&
      parameter !== undefined &&
      parameter.dotDotDotToken === undefined &&
      isIdentifier(parameter.name);
    if (!canForward) {
      return false;
    }
    const expression = soleExpressionOf(declaration.body);
    const runner = expression === undefined ? undefined : withoutWrappers(expression);
    const isRunner =
      runner !== undefined &&
      isCallExpression(runner) &&
      !runner.arguments.some(isSpreadElement) &&
      (yield* startsTheProgram(checker, apis, runner));
    if (!isRunner) {
      return false;
    }
    const parameterName = parameter.name.text;
    const forwardsTheParameter = yield* anyOf(forwardedInputsOf(runner.arguments[0]), (input) =>
      undecoratedInput(checker, apis.projectDirectory, input).pipe(
        Effect.map(
          (forwarded) =>
            forwarded !== undefined && isIdentifier(forwarded) && forwarded.text === parameterName,
        ),
      ),
    );
    return forwardsTheParameter && usesNameOnce(declaration, parameterName);
  });

const isRunnerArgument = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  node: Node,
  provision: Node,
) =>
  Effect.gen(function* () {
    const { parent } = node;
    if (!isCallExpression(parent)) {
      return false;
    }
    const argument = parent.arguments.find((input) => input === node);
    if (argument === undefined) {
      return false;
    }
    if (yield* startsTheProgram(checker, apis, parent)) {
      return true;
    }
    return (
      spellsOuterProvision(node, provision) &&
      (yield* forwardsRunnerArgument(checker, apis, parent, argument)) &&
      (yield* carriesOuterProvision(checker, apis.projectDirectory, node, provision))
    );
  });

const objectHoldingAPropertyValue = (node: Node) => {
  const { parent } = node;
  const isProperty = isPropertyAssignment(parent) || isShorthandPropertyAssignment(parent);
  const isPropertyValue = isProperty && isObjectLiteralExpression(parent.parent);
  return isPropertyValue ? parent.parent : node;
};

const isExported = (declaration: Node) => {
  const statement = declaration.parent.parent;
  return (
    isVariableStatement(statement) &&
    (statement.modifiers?.some((modifier) => isExportKeyword(modifier)) ?? false)
  );
};

const isConstOnlyRunByARunner = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  sourceFile: SourceFile,
  declaration: Node,
  provision: Node,
) =>
  Effect.gen(function* () {
    const isLocalConst =
      isVariableDeclaration(declaration) &&
      isIdentifier(declaration.name) &&
      (declaration.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const &&
      !isExported(declaration);
    if (!isLocalConst) {
      return false;
    }
    const symbol = yield* typeScriptRequest(checker, "resolve a const", () =>
      checker.getSymbolAtLocation(declaration.name),
    );
    if (symbol === undefined) {
      return false;
    }
    const references = yield* typeScriptRequest(checker, "find a const's references", () =>
      checker.getReferencesToSymbolInFile(sourceFile.fileName, symbol),
    );
    const reads = yield* Effect.forEach(references, (reference) =>
      resolveTypeScriptNode(checker, "read a const's reference", reference),
    );
    const [onlyRead, ...otherReads] = reads.filter(
      (read) => read !== undefined && read.pos !== declaration.name.pos,
    );
    const isReadOnce = onlyRead !== undefined && otherReads.length === 0;
    if (!isReadOnce) {
      return false;
    }
    const argument = objectHoldingAPropertyValue(outermostWrapperOf(onlyRead));
    const isOuter =
      declaration.initializer !== undefined &&
      spellsOuterProvision(declaration.initializer, provision) &&
      (yield* carriesOuterProvision(
        checker,
        apis.projectDirectory,
        declaration.initializer,
        provision,
      ));
    return yield* isRunnerArgument(checker, apis, argument, isOuter ? argument : provision);
  });

const isWhereTheProgramStarts = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  sourceFile: SourceFile,
  node: Node,
  provision: Node = node,
): Effect.Effect<boolean, Effect.Error<ReturnType<typeof startsTheProgram>>> =>
  Effect.gen(function* () {
    const parent = parentOf(node);
    if (parent === undefined) {
      return false;
    }
    if (yield* isRunnerArgument(checker, apis, node, provision)) {
      return true;
    }
    const isInitializer = isVariableDeclaration(parent) && parent.initializer === node;
    const isConstRunByARunner =
      isInitializer &&
      (yield* isConstOnlyRunByARunner(checker, apis, sourceFile, parent, provision));
    if (isConstRunByARunner) {
      return true;
    }
    return yield* isWhereTheProgramStarts(checker, apis, sourceFile, parent, provision);
  });

const isFunctionLike = (node: Node) =>
  isArrowFunction(node) || isFunctionExpression(node) || isFunctionDeclaration(node);

const enclosingFunctionOf = (node: Node): Node | undefined => {
  const parent = parentOf(node);
  if (parent === undefined) {
    return;
  }
  return isFunctionLike(parent) ? parent : enclosingFunctionOf(parent);
};

const functionReturning = (expression: Node) => {
  const { parent } = expression;
  const isArrowBody = isArrowFunction(parent) && parent.body === expression;
  if (isArrowBody) {
    return parent;
  }
  return isReturnStatement(parent) ? enclosingFunctionOf(parent) : undefined;
};

const helperNameOf = (callable: Node) => {
  if (isFunctionDeclaration(callable)) {
    const isPlainFunction =
      callable.asteriskToken === undefined && (callable.modifierFlags & ModifierFlags.Async) === 0;
    return isPlainFunction ? callable.name : undefined;
  }
  const isPlainFunction =
    (isArrowFunction(callable) || isFunctionExpression(callable)) &&
    callable.asteriskToken === undefined &&
    (callable.modifierFlags & ModifierFlags.Async) === 0;
  const value = outermostWrapperOf(callable);
  const holder = value.parent;
  const isConst =
    isPlainFunction &&
    isVariableDeclaration(holder) &&
    holder.initializer === value &&
    isIdentifier(holder.name) &&
    (holder.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const;
  return isConst ? holder.name : undefined;
};

const isAliasName = (node: Node) =>
  isImportSpecifier(node.parent) ||
  isExportSpecifier(node.parent) ||
  isImportClause(node.parent) ||
  isNamespaceImport(node.parent);

const isExportedName = (name: Node) => {
  const { parent } = name;
  if (isVariableDeclaration(parent)) {
    return isExported(parent);
  }
  return (
    isFunctionDeclaration(parent) &&
    (parent.modifiers?.some((modifier) => isExportKeyword(modifier)) ?? false)
  );
};

const readsInFileOf = (checker: Checker, name: Node) =>
  Effect.gen(function* () {
    const file = name.getSourceFile();
    const symbol = yield* typeScriptRequest(checker, "resolve a helper", () =>
      checker.getSymbolAtLocation(name),
    );
    if (symbol === undefined) {
      return [];
    }
    const references = yield* typeScriptRequest(checker, "find a helper's references", () =>
      checker.getReferencesToSymbolInFile(file.fileName, symbol),
    );
    return yield* Effect.forEach(references, (reference) =>
      resolveTypeScriptNode(checker, "read a helper's reference", reference),
    );
  });

const isExportingRead = (read: Node) =>
  isExportSpecifier(read.parent) || isExportAssignment(read.parent);

const isInATypePosition = (node: Node): boolean => {
  const parent = parentOf(node);
  if (parent === undefined) {
    return false;
  }
  return isTypeNode(parent) || isInATypePosition(parent);
};

const importedSymbolOf = (checker: Checker, name: Node) =>
  Effect.gen(function* () {
    const alias = yield* typeScriptRequest(checker, "resolve an import", () =>
      checker.getSymbolAtLocation(name),
    );
    const [target] = yield* followedImportAliases(checker, [alias]);
    return target;
  });

const filesDeclaring = (symbol: TypeScriptSymbol | undefined) =>
  (symbol?.declarations ?? []).map((declaration) => declaration.path.toLowerCase());

const exportsOf = (checker: Checker, module: TypeScriptSymbol | undefined) =>
  Effect.gen(function* () {
    if (module === undefined) {
      return [];
    }
    const exports = yield* typeScriptRequest(checker, "read a module's exports", () =>
      checker.getExportsOfModule(module),
    );
    const declared = yield* followedImportAliases(checker, exports);
    return declared.flatMap((symbol) => (symbol === undefined ? [] : [symbol.id]));
  });

const IMPORT_CALL = "import(";

const importCallsIn = (sourceFile: SourceFile) => {
  const specifiers: Node[] = [];
  const visit = (node: Node): void => {
    const [specifier] = isCallExpression(node) ? node.arguments : [];
    const isAnImportCall =
      isCallExpression(node) &&
      node.expression.kind === SyntaxKind.ImportKeyword &&
      specifier !== undefined &&
      isStringLiteral(specifier);
    if (isAnImportCall) {
      specifiers.push(specifier);
    }
    node.forEachChild(visit);
  };
  if (sourceFile.text.includes(IMPORT_CALL)) {
    visit(sourceFile);
  }
  return specifiers;
};

const dynamicImportsIn = (checker: Checker, sourceFile: SourceFile) =>
  Effect.forEach(importCallsIn(sourceFile), (specifier) =>
    Effect.gen(function* () {
      const module = yield* importedSymbolOf(checker, specifier);
      return {
        unseen: yield* exportsOf(checker, module),
        unseenDefaults: filesDeclaring(module),
        defaults: [],
      };
    }),
  );

const isReadWhole = (checker: Checker, name: Node) =>
  readsInFileOf(checker, name).pipe(
    Effect.map((reads) =>
      reads.some((read) => {
        const isAnotherRead =
          read !== undefined && read.pos !== name.pos && !isInATypePosition(read);
        const isAMemberRead =
          read !== undefined &&
          isPropertyAccessExpression(read.parent) &&
          read.parent.expression === read;
        return isAnotherRead && !isAMemberRead;
      }),
    ),
  );

const DEFAULT = "default";

const namesTheDefault = (element: {
  readonly propertyName?: Node | undefined;
  readonly name: Node;
}) => {
  const named = element.propertyName ?? element.name;
  return isIdentifier(named) && named.text === DEFAULT;
};

const importsOfADeclaration = (checker: Checker, statement: Node) =>
  Effect.gen(function* () {
    const clause = isImportDeclaration(statement) ? statement.importClause : undefined;
    const bindings = clause?.namedBindings;
    const isANamespace = bindings !== undefined && isNamespaceImport(bindings);
    const namespace = isANamespace ? bindings.name : undefined;
    const namespaceFiles =
      namespace === undefined ? [] : filesDeclaring(yield* importedSymbolOf(checker, namespace));
    const isANamespaceReadWhole =
      namespace !== undefined && (yield* isReadWhole(checker, namespace));
    const readWhole = isANamespaceReadWhole
      ? yield* exportsOf(checker, yield* importedSymbolOf(checker, namespace))
      : [];
    const isANamedList = bindings !== undefined && isNamedImports(bindings);
    const defaultNames = [
      ...(clause?.name === undefined ? [] : [clause.name]),
      ...(isANamedList
        ? bindings.elements.filter((element) => namesTheDefault(element)).map(({ name }) => name)
        : []),
    ];
    const defaults = yield* Effect.forEach(defaultNames, (name) =>
      importedSymbolOf(checker, name).pipe(
        Effect.map((symbol) => filesDeclaring(symbol).map((file) => ({ file, name }))),
      ),
    );
    return { unseen: readWhole, unseenDefaults: namespaceFiles, defaults: defaults.flat() };
  });

const importsOfAReexport = (checker: Checker, statement: Node) =>
  Effect.gen(function* () {
    const exported = isExportDeclaration(statement) ? statement.exportClause : undefined;
    const isANamedList = exported !== undefined && isNamedExports(exported);
    const reexportedDefault = isANamedList
      ? exported.elements.find((element) => namesTheDefault(element))
      : undefined;
    const unseenDefaults =
      reexportedDefault === undefined
        ? []
        : filesDeclaring(
            yield* importedSymbolOf(
              checker,
              reexportedDefault.propertyName ?? reexportedDefault.name,
            ),
          );
    return { unseen: [], unseenDefaults, defaults: [] };
  });

const importsIn = (checker: Checker, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const statements = yield* Effect.forEach(sourceFile.statements, (statement) =>
      isImportDeclaration(statement)
        ? importsOfADeclaration(checker, statement)
        : importsOfAReexport(checker, statement),
    );
    return [...statements, ...(yield* dynamicImportsIn(checker, sourceFile))];
  });

const projectImportsIn = (
  checker: Checker,
  sourceFiles: readonly { readonly sourceFile: SourceFile }[],
) =>
  Effect.forEach(sourceFiles, ({ sourceFile }) => importsIn(checker, sourceFile), {
    concurrency: CONCURRENT_TYPESCRIPT_REQUESTS,
  }).pipe(
    Effect.map((imports) => {
      const found = imports.flat();
      return {
        unseenExports: new Set<number>(found.flatMap(({ unseen }) => unseen)),
        unseenDefaults: new Set(found.flatMap(({ unseenDefaults }) => unseenDefaults)),
        defaultImports: Map.groupBy(
          found.flatMap(({ defaults }) => defaults),
          ({ file }) => file,
        ),
      };
    }),
  );

const PROJECT_IMPORTS = new WeakMap<
  Checker,
  Effect.Effect<
    Effect.Success<ReturnType<typeof projectImportsIn>>,
    Effect.Error<ReturnType<typeof projectImportsIn>>
  >
>();

const projectImportsOf = (checker: Checker) => PROJECT_IMPORTS.get(checker);

const isAnUnseenExport = (checker: Checker, name: Node) =>
  Effect.gen(function* () {
    const imports = projectImportsOf(checker);
    if (imports === undefined) {
      return true;
    }
    const { unseenExports } = yield* imports;
    const symbol = yield* typeScriptRequest(checker, "resolve a helper", () =>
      checker.getSymbolAtLocation(name),
    );
    return symbol === undefined || unseenExports.has(symbol.id);
  });

const readsOfAnExport = (checker: Checker, node: Node, position: number) =>
  Effect.gen(function* () {
    const file = node.getSourceFile().fileName;
    if (yield* isAnUnseenExport(checker, node)) {
      return;
    }
    const entries = yield* typeScriptRequest(
      checker,
      "find a helper's references in the project",
      () => checker.getReferencedSymbolsForNode(node, position),
    );
    const handles = [
      ...new Map(
        entries
          .flatMap(({ references }) => references)
          .map((handle) => [`${handle.path}:${handle.index}`, handle] as const),
      ).values(),
    ];
    const found = yield* Effect.forEach(handles, (handle) =>
      resolveTypeScriptNode(checker, "read a helper's reference", handle),
    );
    const reads = found.flatMap((read) => {
      const isTheExport =
        read !== undefined && read.pos === node.pos && read.getSourceFile().fileName === file;
      const isAnotherRead =
        read !== undefined &&
        !isTheExport &&
        !isAliasName(read) &&
        !isExportingRead(read) &&
        !isInATypePosition(read);
      return isAnotherRead ? [read] : [];
    });
    const isReadInAnotherFile = reads.some((read) => read.getSourceFile().fileName !== file);
    return isReadInAnotherFile ? reads : undefined;
  });

const helperReadsOf = (checker: Checker, name: Node) =>
  Effect.gen(function* () {
    const isExportedByModifier = isExportedName(name);
    const readsInFile = isExportedByModifier
      ? []
      : (yield* readsInFileOf(checker, name)).flatMap((read) => {
          const isAnotherRead =
            read !== undefined && read.pos !== name.pos && !isInATypePosition(read);
          return isAnotherRead ? [read] : [];
        });
    const isExportedHelper =
      isExportedByModifier || readsInFile.some((read) => isExportingRead(read));
    if (!isExportedHelper) {
      return { isExportedHelper, reads: readsInFile };
    }
    const reads = yield* readsOfAnExport(checker, name, name.getStart(name.getSourceFile()));
    return { isExportedHelper, reads };
  });

const readsOf = (checker: Checker, name: Node) =>
  helperReadsOf(checker, name).pipe(Effect.map(({ reads }) => reads));

const accessOf = (read: Node) => {
  const { parent } = read;
  const isMemberName = isPropertyAccessExpression(parent) && parent.name === read;
  return isMemberName ? parent : read;
};

const RUN = "run";

const isTheRunProperty = (node: Node) => {
  const { parent } = node;
  const isAssignedRun =
    isPropertyAssignment(parent) &&
    parent.initializer === node &&
    isIdentifier(parent.name) &&
    parent.name.text === RUN;
  const isShorthandRun =
    isShorthandPropertyAssignment(parent) &&
    parent.name === node &&
    isIdentifier(parent.name) &&
    parent.name.text === RUN;
  return isAssignedRun || isShorthandRun;
};

const forwardsItsParameters = (callable: Node, call: Node) => {
  const isForwarding =
    (isArrowFunction(callable) || isFunctionExpression(callable)) && isCallExpression(call);
  if (!isForwarding) {
    return false;
  }
  const { parameters } = callable;
  const forwarded = call.arguments;
  return (
    parameters.length === forwarded.length &&
    parameters.every((parameter, index) => {
      const argument = forwarded[index];
      return (
        parameter.dotDotDotToken === undefined &&
        isIdentifier(parameter.name) &&
        argument !== undefined &&
        isIdentifier(argument) &&
        argument.text === parameter.name.text
      );
    })
  );
};

const helperUses = {
  isWholeRun: (
    checker: Checker,
    apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
    expression: Node,
    followed: ReadonlySet<Node>,
  ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof startsTheProgram>>> =>
    Effect.gen(function* () {
      const value = outermostWrapperOf(accessOf(expression));
      const argument = objectHoldingAPropertyValue(value);
      const call = isCallExpression(argument.parent) ? argument.parent : undefined;
      const input = call?.arguments.find((candidate) => candidate === argument);
      const isStartedBy =
        call !== undefined && input !== undefined && (yield* startsTheProgram(checker, apis, call));
      const isForwardedBy =
        call !== undefined &&
        input === value &&
        (yield* forwardsRunnerArgument(checker, apis, call, input));
      const isRunWhole = isStartedBy || isForwardedBy;
      if (isRunWhole) {
        return true;
      }
      const holder = value.parent;
      const isLocalConstValue =
        isVariableDeclaration(holder) &&
        holder.initializer === value &&
        isIdentifier(holder.name) &&
        (holder.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const &&
        !isExported(holder) &&
        !followed.has(holder);
      if (isLocalConstValue) {
        const [onlyRead, ...otherReads] = (yield* readsOf(checker, holder.name)) ?? [];
        const withHolder = new Set([...followed, holder]);
        return (
          onlyRead !== undefined &&
          otherReads.length === 0 &&
          (yield* helperUses.isWholeRun(checker, apis, onlyRead, withHolder))
        );
      }
      const returning = functionReturning(value);
      if (returning === undefined) {
        return false;
      }
      const isAForwardingRun =
        isTheRunProperty(outermostWrapperOf(returning)) && forwardsItsParameters(returning, value);
      if (isAForwardingRun) {
        return yield* helperUses.isWholeRun(checker, apis, returning, followed);
      }
      return yield* helperUses.isOnlyRunWhole(checker, apis, returning, followed);
    }),
  isOnlyRunWhole: (
    checker: Checker,
    apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
    callable: Node,
    followed: ReadonlySet<Node>,
  ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof startsTheProgram>>> =>
    Effect.gen(function* () {
      const name = followed.has(callable) ? undefined : helperNameOf(callable);
      if (name === undefined) {
        return false;
      }
      const reads = (yield* readsOf(checker, name)) ?? [];
      const withCallable = new Set([...followed, callable]);
      const hasAPartialRead = yield* anyOf(reads, (read) =>
        Effect.gen(function* () {
          const reference = outermostWrapperOf(accessOf(read));
          const { parent } = reference;
          if (!isCallExpression(parent)) {
            const isGivenAsTheRun =
              isTheRunProperty(reference) &&
              (yield* helperUses.isWholeRun(checker, apis, reference, withCallable));
            return !isGivenAsTheRun;
          }
          const isCalled = parent.expression === reference;
          const isLastPipeStep =
            !isCalled &&
            parent.arguments.at(-1) === reference &&
            (yield* pipeableReceiverOf(checker, apis.projectDirectory, parent)) !== undefined;
          const isWholeCall =
            (isCalled || isLastPipeStep) &&
            (yield* helperUses.isWholeRun(checker, apis, parent, withCallable));
          return !isWholeCall;
        }),
      );
      return reads.length > 0 && !hasAPartialRead;
    }),
};

const isTheWholeResultOfAHelperOnlyRunWhole = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  provision: CallExpression,
) =>
  Effect.gen(function* () {
    const callable = enclosingFunctionOf(provision);
    if (callable === undefined) {
      return false;
    }
    const resultHolding = (node: Node | undefined): Node | undefined => {
      const isPastTheResult = node === undefined || node === callable;
      if (isPastTheResult) {
        return;
      }
      return functionReturning(outermostWrapperOf(node)) === callable
        ? node
        : resultHolding(parentOf(node));
    };
    const result = resultHolding(provision);
    const isOuter =
      result !== undefined &&
      endsWithProvision(result, provision) &&
      (yield* carriesOuterProvision(checker, apis.projectDirectory, result, provision));
    return isOuter && (yield* helperUses.isOnlyRunWhole(checker, apis, callable, new Set()));
  });

const constantHolding = (node: Node): VariableDeclaration | undefined => {
  const parent = parentOf(node);
  const isPastAConstant = parent === undefined || isFunctionLike(parent) || isSourceFile(parent);
  if (isPastAConstant) {
    return;
  }
  return isVariableDeclaration(parent) ? parent : constantHolding(parent);
};

const isAnExportedConstOnlyRunWhole = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  provision: CallExpression,
) =>
  Effect.gen(function* () {
    const declaration = constantHolding(provision);
    if (declaration === undefined) {
      return false;
    }
    const { initializer } = declaration;
    const isConst =
      initializer !== undefined &&
      isIdentifier(declaration.name) &&
      (declaration.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const;
    if (!isConst) {
      return false;
    }
    const isOuter =
      endsWithProvision(initializer, provision) &&
      (yield* carriesOuterProvision(checker, apis.projectDirectory, initializer, provision));
    if (!isOuter) {
      return false;
    }
    const { isExportedHelper, reads = [] } = yield* helperReadsOf(checker, declaration.name);
    if (!isExportedHelper) {
      return false;
    }
    const followed = new Set([declaration]);
    const hasAPartialRead = yield* anyOf(reads, (read) =>
      helperUses.isWholeRun(checker, apis, read, followed).pipe(Effect.map((isWhole) => !isWhole)),
    );
    return reads.length > 0 && !hasAPartialRead;
  });

const defaultExportHolding = (node: Node): Node | undefined => {
  const parent = parentOf(node);
  const isPastTheExport = parent === undefined || isFunctionLike(parent) || isSourceFile(parent);
  if (isPastTheExport) {
    return;
  }
  return isExportAssignment(parent) ? parent : defaultExportHolding(parent);
};

const isADefaultExportOnlyRunWhole = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  provision: CallExpression,
) =>
  Effect.gen(function* () {
    const assignment = defaultExportHolding(provision);
    const isDefaultExport =
      assignment !== undefined && isExportAssignment(assignment) && !assignment.isExportEquals;
    if (!isDefaultExport) {
      return false;
    }
    const { expression } = assignment;
    const isOuter =
      endsWithProvision(expression, provision) &&
      (yield* carriesOuterProvision(checker, apis.projectDirectory, expression, provision));
    if (!isOuter) {
      return false;
    }
    const file = assignment.getSourceFile().fileName;
    const imports = projectImportsOf(checker);
    if (imports === undefined) {
      return false;
    }
    const { unseenDefaults, defaultImports } = yield* imports;
    if (unseenDefaults.has(file.toLowerCase())) {
      return false;
    }
    const importedNames = defaultImports.get(file.toLowerCase()) ?? [];
    const found = yield* Effect.forEach(importedNames, ({ name }) =>
      readsInFileOf(checker, name).pipe(
        Effect.map((reads) =>
          reads.flatMap((read) => {
            const isAnotherRead =
              read !== undefined && read.pos !== name.pos && !isInATypePosition(read);
            return isAnotherRead ? [read] : [];
          }),
        ),
      ),
    );
    const reads = found.flat();
    const hasAPartialRead = yield* anyOf(reads, (read) =>
      helperUses
        .isWholeRun(checker, apis, read, new Set([assignment]))
        .pipe(Effect.map((isWhole) => !isWhole)),
    );
    return reads.length > 0 && !hasAPartialRead;
  });

const providedArgumentsOf = (call: CallExpression) =>
  call.arguments
    .slice(0, PROVIDED_ARGUMENTS)
    .filter((argument) => !isObjectLiteralExpression(argument) && !isSpreadElement(argument));

const provideOperationsIn = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  calls: readonly CallExpression[],
) =>
  Effect.gen(function* () {
    const named = calls.flatMap((call) => {
      const name = referencedNameOf(call.expression);
      return name === undefined ? [] : [{ call, name }];
    });
    const symbols = yield* typeScriptRequest(checker, "resolve called values", () =>
      checker.getSymbolAtLocation(named.map(({ name }) => name)),
    );
    const aliases = new Map(
      symbols.flatMap((symbol) => {
        const isAlias = symbol !== undefined && (symbol.flags & SymbolFlags.Alias) !== 0;
        return isAlias ? [[symbol.id, symbol] as const] : [];
      }),
    );
    const aliased = new Map(
      yield* Effect.forEach(
        aliases.values(),
        (alias) =>
          typeScriptRequest(checker, "follow an import alias", () =>
            checker.getAliasedSymbol(alias),
          ).pipe(Effect.map((target) => [alias.id, target] as const)),
        { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
      ),
    );
    return named.flatMap(({ call }, index) => {
      const symbol = symbols[index];
      const target = symbol === undefined ? undefined : (aliased.get(symbol.id) ?? symbol);
      if (target === undefined) {
        return [];
      }
      const module = PROVIDING_MODULES.find((candidate) =>
        isExportOf(apis, target, candidate, PROVIDE_OPERATIONS),
      );
      return module === undefined ? [] : [{ call, module, operation: target.name }];
    });
  });

const providedValueOf = (
  checker: Checker,
  isBuiltContext: ReturnType<typeof tracedValues>["isBuiltContext"],
  call: CallExpression,
  operation: string,
) =>
  Effect.gen(function* () {
    const provided = providedArgumentsOf(call);
    if (operation === PROVIDE) {
      const types = yield* typeScriptRequest(checker, "read the provided types", () =>
        checker.getTypeAtLocation(provided),
      );
      if (yield* anyOf(types, (type) => isLayerType(checker, type))) {
        return PROVIDED_VALUES[0];
      }
    }
    const isBuilt = yield* anyOf(provided, (argument) => isBuiltContext(argument, new Set()));
    return isBuilt ? PROVIDED_VALUES[1] : undefined;
  });

const fileViolations = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  isBuiltContext: ReturnType<typeof tracedValues>["isBuiltContext"],
  sourceFile: SourceFile,
  displayName: string,
) =>
  Effect.gen(function* () {
    const provides = yield* provideOperationsIn(checker, apis, callsIn(sourceFile));
    const violations = yield* Effect.forEach(provides, ({ call, module, operation }) =>
      Effect.gen(function* () {
        const provided = yield* providedValueOf(checker, isBuiltContext, call, operation);
        if (provided === undefined) {
          return [];
        }
        const isAtAProgramStart =
          (yield* isWhereTheProgramStarts(checker, apis, sourceFile, call)) ||
          (yield* isTheWholeResultOfAHelperOnlyRunWhole(checker, apis, call)) ||
          (yield* isAnExportedConstOnlyRunWhole(checker, apis, call)) ||
          (yield* isADefaultExportOnlyRunWhole(checker, apis, call));
        if (isAtAProgramStart) {
          return [];
        }
        const { line, column } = nodePosition(sourceFile, call);
        return [
          new LayerProvidedOutsideProgramStart({
            location: `${displayName}:${line}:${column}`,
            module,
            operation,
            provided,
          }),
        ];
      }),
    );
    return violations.flat();
  });

export const findLayerProvidesOutsideProgramStarts = <OpeningError, OpeningRequirement>(
  projectFile: string,
  openedProjects: Effect.Effect<
    Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
    OpeningError,
    OpeningRequirement
  >,
) =>
  Effect.gen(function* () {
    const projectDirectory = (yield* Path.Path).dirname(yield* absolutePathOf(projectFile));
    const projects = yield* Effect.forEach(yield* openedProjects, (project) =>
      importedPackageApis(
        project.checker,
        projectDirectory,
        project.allSourceFiles,
        EFFECT_OPERATIONS,
      ).pipe(Effect.map((apis) => ({ ...project, apis }))),
    );
    const [onlyProject, ...otherProjects] = projects;
    const isTheOnlyProject = onlyProject !== undefined && otherProjects.length === 0;
    if (isTheOnlyProject) {
      PROJECT_IMPORTS.set(
        onlyProject.checker,
        yield* Effect.cached(projectImportsIn(onlyProject.checker, onlyProject.allSourceFiles)),
      );
    }
    const violationsOfEachFile = yield* Effect.forEach(
      projects.flatMap(({ checker, apis, sourceFiles }) => {
        const { isBuiltContext } = tracedValues(checker, apis);
        return sourceFiles.map(({ sourceFile, displayName }) => ({
          checker,
          apis,
          isBuiltContext,
          sourceFile,
          displayName,
        }));
      }),
      ({ checker, apis, isBuiltContext, sourceFile, displayName }) =>
        fileViolations(checker, apis, isBuiltContext, sourceFile, displayName),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    const violations = violationsOfEachFile.flat();
    if (violations.length > 0) {
      return yield* new LayerProvidesOutsideProgramStarts({ violations });
    }
  });
