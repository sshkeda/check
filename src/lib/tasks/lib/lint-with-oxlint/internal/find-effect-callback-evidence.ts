import { Effect } from "effect";
import { NodeFlags } from "typescript/unstable/ast";
import type { Node, SourceFile } from "typescript/unstable/ast";
import {
  isArrowFunction,
  isCallExpression,
  isElementAccessExpression,
  isFunctionExpression,
  isIdentifier,
  isImportSpecifier,
  isMethodDeclaration,
  isObjectLiteralExpression,
  isOuterExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isStringLiteralLikeNode,
  isVariableDeclaration,
} from "typescript/unstable/ast/is";
import type { Checker, Signature } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  callDeclarationAt,
  callSignatureAt,
  callsIn,
  resolvedSymbols,
} from "../../../shared/query-the-typescript-project.ts";
import {
  referencedNameOf,
  withoutWrappers,
} from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  packageFileOf,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import { memberUseOf } from "./find-dependency-member-uses.ts";

const { contextualUnknown } = RULE_REGISTRY.unknownBoundaries;
const { operations: recoveries } = RULE_REGISTRY.fixedFallbacks.libraryErrors;
const MODULE_OF_FILE = new Map(
  RULE_REGISTRY.sharedHolders.patterns.EFFECT_MODULES_THAT_RUN_CALLBACKS.map((module) => [
    `effect/dist/${module.toLowerCase()}.d.ts`,
    module,
  ]),
);

const canSupplyCallback = (expression: Node) => {
  const node = withoutWrappers(expression);
  return (
    isArrowFunction(node) ||
    isFunctionExpression(node) ||
    isObjectLiteralExpression(node) ||
    isIdentifier(node)
  );
};

const unwrappedSyntax = (node: Node): Node =>
  isOuterExpression(node) ? unwrappedSyntax(node.expression) : node;

const callbackCandidatesIn = (sourceFile: SourceFile) => {
  const recoveryAliases = new Set<string>();
  const state = { hasConstObject: false, writesMember: false };
  const visit = (node: Node): void => {
    if (isImportSpecifier(node)) {
      const imported = node.propertyName ?? node.name;
      if (recoveries.has(imported.text)) {
        recoveryAliases.add(node.name.text);
      }
    }
    const isConstObject =
      isVariableDeclaration(node) &&
      isIdentifier(node.name) &&
      (node.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const &&
      node.initializer !== undefined &&
      isObjectLiteralExpression(unwrappedSyntax(node.initializer));
    if (isConstObject) {
      state.hasConstObject = true;
    }
    const isMember = isPropertyAccessExpression(node) || isElementAccessExpression(node);
    const writesMember = isMember && memberUseOf(node) !== "read";
    if (writesMember) {
      state.writesMember = true;
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  const hasCapturedWrites = state.hasConstObject && state.writesMember;
  return { recoveryAliases, hasCapturedWrites };
};

const couldNameLibraryRecovery = (expression: Node, aliases: ReadonlySet<string>) => {
  const node = unwrappedSyntax(expression);
  if (isIdentifier(node)) {
    return aliases.has(node.text);
  }
  if (isPropertyAccessExpression(node)) {
    return recoveries.has(node.name.text);
  }
  const key = isElementAccessExpression(node) ? node.argumentExpression : undefined;
  return key !== undefined && isStringLiteralLikeNode(key) && recoveries.has(key.text);
};

const catchParameterOf = (argument: Node | undefined) => {
  const options = argument === undefined ? undefined : withoutWrappers(argument);
  const suppliesOptions = options !== undefined && isObjectLiteralExpression(options);
  const entries = suppliesOptions ? options.properties : [];
  return entries.flatMap((entry) => {
    const canHoldAHandler = isPropertyAssignment(entry) || isMethodDeclaration(entry);
    if (!canHoldAHandler) {
      return [];
    }
    const name = entry.name;
    const isCatchProperty =
      (isIdentifier(name) || isStringLiteralLikeNode(name)) &&
      name.text === contextualUnknown.property;
    if (!isCatchProperty) {
      return [];
    }
    const callback = isPropertyAssignment(entry) ? withoutWrappers(entry.initializer) : entry;
    const isCallback =
      isArrowFunction(callback) || isFunctionExpression(callback) || isMethodDeclaration(callback);
    const parameter = isCallback ? callback.parameters[0] : undefined;
    return parameter === undefined ? [] : [parameter];
  });
};

const originalCallee = (expression: Node): Node => {
  const node = withoutWrappers(expression);
  return isCallExpression(node) ? originalCallee(node.expression) : node;
};

const originalName = (directory: string, checker: Checker, expression: Node, file: string) =>
  Effect.gen(function* () {
    const reference = referencedNameOf(originalCallee(expression));
    if (reference === undefined) {
      return;
    }
    const [binding] = yield* resolvedSymbols(checker, [reference]);
    const isDeclaredInModule =
      binding?.declarations.some(({ path }) => packageFileOf(directory, path) === file) === true;
    return isDeclaredInModule ? binding.name : undefined;
  });

const effectOperationOf = (
  directory: string,
  checker: Checker,
  call: ReturnType<typeof callsIn>[number],
  signature: Signature,
) =>
  Effect.gen(function* () {
    const handle = signature.declaration;
    const file = handle === undefined ? undefined : packageFileOf(directory, handle.path);
    const module = file === undefined ? undefined : MODULE_OF_FILE.get(file);
    const isEffectSignature = handle !== undefined && file !== undefined && module !== undefined;
    if (!isEffectSignature) {
      return;
    }
    const declared = yield* callDeclarationAt(checker, handle);
    const name = declared?.name ?? (yield* originalName(directory, checker, call.expression, file));
    return name === undefined
      ? undefined
      : {
          call,
          module,
          name,
          signature,
          returnedBySignature: declared?.returnedBySignature ?? false,
        };
  });

export const effectCalleesIn = (directory: string, checker: Checker, sourceFile: SourceFile) =>
  Effect.suspend(() => {
    const { recoveryAliases, hasCapturedWrites } = callbackCandidatesIn(sourceFile);
    const candidates = callsIn(sourceFile).flatMap((call) => {
      const runsCallback =
        hasCapturedWrites && call.arguments.some((argument) => canSupplyCallback(argument));
      const isRecovery = couldNameLibraryRecovery(call.expression, recoveryAliases);
      const hasCatchParameter = catchParameterOf(call.arguments[0]).length > 0;
      const needsEvidence = runsCallback || isRecovery || hasCatchParameter;
      return needsEvidence ? [{ call, runsCallback }] : [];
    });
    return Effect.forEach(
      candidates,
      ({ call, runsCallback }) =>
        Effect.gen(function* () {
          const signature = yield* callSignatureAt(checker, call);
          const operation =
            signature === undefined
              ? undefined
              : yield* effectOperationOf(directory, checker, call, signature);
          return operation === undefined ? [] : [{ ...operation, runsCallback }];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    ).pipe(Effect.map((callees) => callees.flat()));
  });

export const findEffectCallbackEvidence = (
  checker: Checker,
  sourceFile: SourceFile,
  callees: Effect.Success<ReturnType<typeof effectCalleesIn>>,
) =>
  Effect.gen(function* () {
    const effects = yield* Effect.forEach(
      callees.filter(({ runsCallback }) => runsCallback),
      ({ call, name, module, signature }) =>
        Effect.gen(function* () {
          const predicate = yield* typeScriptRequest(
            checker,
            "check whether the called signature tests a type",
            () => checker.getTypePredicateOfSignature(signature),
          );
          return predicate === undefined
            ? [[call.getStart(sourceFile), call.end, `${module}.${name}`] as const]
            : [];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    const contextualUnknownParameters = callees.flatMap(({ call, module, name }) => {
      const acceptsUnknown =
        module === contextualUnknown.module && name === contextualUnknown.operation;
      return acceptsUnknown
        ? catchParameterOf(call.arguments[0]).map((parameter) => parameter.getStart(sourceFile))
        : [];
    });
    return { effectCallbacks: effects.flat(), contextualUnknownParameters };
  });
