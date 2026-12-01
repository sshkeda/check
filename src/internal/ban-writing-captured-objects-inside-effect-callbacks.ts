import { defineRule } from "@oxlint/plugins";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { typedLintEvidenceFor } from "./read-typed-lint-evidence.ts";
import {
  constantValue,
  isAssignmentTarget,
  resolvedVariable,
  unwrappedExpression,
} from "./resolve-what-an-expression-imports.ts";

const { FUNCTION_TYPES, TRANSPARENT_WRAPPERS } = RULE_REGISTRY.sharedHolders.patterns;

const enclosingFunctionOf = (node: ESTree.Node): ESTree.Node | null => {
  const { parent } = node;
  if (parent === null) {
    return null;
  }
  return FUNCTION_TYPES.has(parent.type) ? parent : enclosingFunctionOf(parent);
};

const outermostWrapperOf = (node: ESTree.Node): ESTree.Node => {
  const { parent } = node;
  const isWrapped =
    parent !== null &&
    TRANSPARENT_WRAPPERS.has(parent.type) &&
    "expression" in parent &&
    parent.expression === node;
  return isWrapped ? outermostWrapperOf(parent) : node;
};

const rootObjectOf = (node: ESTree.Node): ESTree.Node => {
  const unwrapped = unwrappedExpression(node);
  const inner = unwrapped.type === "ChainExpression" ? unwrapped.expression : unwrapped;
  return inner.type === "MemberExpression" ? rootObjectOf(inner.object) : inner;
};

const isWritten = (member: ESTree.MemberExpression) => {
  const target = outermostWrapperOf(member);
  const { parent } = target;
  const isDeleted = parent?.type === "UnaryExpression" && parent.operator === "delete";
  return isDeleted || parent?.type === "UpdateExpression" || isAssignmentTarget(target);
};

const callReceiving = (callback: ESTree.Node): ESTree.CallExpression | undefined => {
  const argument = outermostWrapperOf(callback);
  const { parent } = argument;
  if (parent === null) {
    return undefined;
  }
  const isArgument =
    parent.type === "CallExpression" &&
    parent.arguments.some((candidate) => candidate === argument);
  if (isArgument) {
    return parent;
  }
  const isOptionValue =
    parent.type === "Property" &&
    parent.value === argument &&
    parent.parent.type === "ObjectExpression";
  return isOptionValue ? callReceiving(parent.parent) : undefined;
};

const namedReferencesOf = (callback: ESTree.Node, sourceCode: SourceCode) => {
  const declarator =
    callback.type === "FunctionDeclaration" ? callback : outermostWrapperOf(callback).parent;
  const isDeclaration =
    declarator?.type === "FunctionDeclaration" || declarator?.type === "VariableDeclarator";
  const binding = isDeclaration ? declarator.id : null;
  const isNamedConst =
    declarator?.type === "VariableDeclarator" &&
    declarator.id.type === "Identifier" &&
    declarator.parent.type === "VariableDeclaration" &&
    declarator.parent.kind === "const";
  const isNamedFunction = declarator?.type === "FunctionDeclaration";
  const isNamedCallback = (isNamedConst || isNamedFunction) && binding?.type === "Identifier";
  if (!isNamedCallback) {
    return [];
  }
  const variable = sourceCode
    .getDeclaredVariables(declarator)
    .find((candidate) => candidate.identifiers.includes(binding));
  return (variable?.references ?? [])
    .map(({ identifier }) => identifier)
    .filter(
      (identifier) =>
        identifier !== binding &&
        (!isNamedFunction || constantValue(identifier, sourceCode) === callback),
    );
};

const effectOperationRunning = (
  write: ESTree.Node,
  declarer: ESTree.Node | null,
  sourceCode: SourceCode,
  callbackCall: ReadonlyMap<string, string>,
): string | undefined => {
  const writer = enclosingFunctionOf(write);
  const isOutsideEveryCapturingFunction = writer === null || writer === declarer;
  if (isOutsideEveryCapturingFunction) {
    return undefined;
  }
  const operation = [writer, ...namedReferencesOf(writer, sourceCode)]
    .map((callback) => callReceiving(callback))
    .flatMap((call) => (call === undefined ? [] : [callbackCall.get(call.range.join(":"))]))
    .find((found) => found !== undefined);
  return operation ?? effectOperationRunning(writer, declarer, sourceCode, callbackCall);
};

export const noSharedHolders = defineRule({
  meta: RULE_REGISTRY.sharedHolders.meta,
  create(context) {
    const callbacks = typedLintEvidenceFor(context)?.effectCallbacks ?? [];
    if (callbacks.length === 0) {
      return {};
    }
    const callbackCall = new Map(
      callbacks.map(([start, end, operation]) => [`${start}:${end}`, operation] as const),
    );
    const reported = new Set<ESTree.Node>();
    return {
      MemberExpression(member) {
        const isOutermostMember = outermostWrapperOf(member).parent?.type !== "MemberExpression";
        const isWrittenMember = isOutermostMember && isWritten(member);
        if (!isWrittenMember) {
          return;
        }
        const root = rootObjectOf(member);
        const declaration = resolvedVariable(root, context.sourceCode)?.defs[0];
        const declarator = declaration?.node;
        const isConstObjectLiteral =
          declarator?.type === "VariableDeclarator" &&
          declarator.id.type === "Identifier" &&
          declarator.init !== null &&
          unwrappedExpression(declarator.init).type === "ObjectExpression" &&
          declarator.parent.type === "VariableDeclaration" &&
          declarator.parent.kind === "const";
        const isUnreportedObjectLiteral =
          isConstObjectLiteral && declaration !== undefined && !reported.has(declaration.name);
        if (!isUnreportedObjectLiteral) {
          return;
        }
        const operation = effectOperationRunning(
          member,
          enclosingFunctionOf(declaration.name),
          context.sourceCode,
          callbackCall,
        );
        if (operation !== undefined) {
          reported.add(declaration.name);
          context.report({
            node: declaration.name,
            messageId: "captured",
            data: { name: root.type === "Identifier" ? root.name : "", operation },
          });
        }
      },
    };
  },
});
