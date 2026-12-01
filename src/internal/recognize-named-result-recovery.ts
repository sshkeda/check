import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

import {
  constantValue,
  effectModuleOperation,
  isGlobalReference,
  resolvedVariable,
  unwrappedExpression,
} from "./resolve-what-an-expression-imports.ts";

const NAMED_RUNTIME_ERRORS = [
  "AggregateError",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
] as const;

const RESULT_AND_HANDLER = 2;

const schemaCall = (node: ESTree.Node | undefined, operation: string, sourceCode: SourceCode) => {
  const isSchemaCall =
    node?.type === "CallExpression" &&
    node.arguments.length === 1 &&
    effectModuleOperation(node.callee, sourceCode, "Schema") === operation;
  return isSchemaCall ? node : undefined;
};

const isNamedPredicate = (predicate: ESTree.Node, sourceCode: SourceCode) => {
  const guard = schemaCall(constantValue(predicate, sourceCode), "is", sourceCode);
  if (guard === undefined) {
    return false;
  }
  const [argument] = guard.arguments;
  const schema =
    argument === undefined
      ? undefined
      : schemaCall(constantValue(argument, sourceCode), "instanceOf", sourceCode);
  if (schema === undefined) {
    return false;
  }
  const [constructor] = schema.arguments;
  return (
    constructor !== undefined &&
    NAMED_RUNTIME_ERRORS.some((name) => isGlobalReference(constructor, sourceCode, name))
  );
};

const isNamedTestOf = (test: ESTree.Expression, failure: Variable, sourceCode: SourceCode) => {
  const [checked] = test.type === "CallExpression" ? test.arguments : [];
  return (
    test.type === "CallExpression" &&
    test.arguments.length === 1 &&
    checked !== undefined &&
    resolvedVariable(checked, sourceCode) === failure &&
    isNamedPredicate(test.callee, sourceCode)
  );
};

const rethrowsEveryOtherFailure = (
  statements: readonly ESTree.Statement[],
  failure: Variable,
  sourceCode: SourceCode,
  namedTestsPassed = 0,
): boolean => {
  const [statement, ...rest] = statements;
  if (statement === undefined) {
    return false;
  }
  if (statement.type === "BlockStatement") {
    return rethrowsEveryOtherFailure(
      [...statement.body, ...rest],
      failure,
      sourceCode,
      namedTestsPassed,
    );
  }
  if (statement.type === "ThrowStatement") {
    return namedTestsPassed > 0 && resolvedVariable(statement.argument, sourceCode) === failure;
  }
  if (statement.type !== "IfStatement") {
    return false;
  }
  const { test } = statement;
  const isNegated = test.type === "UnaryExpression" && test.operator === "!";
  if (!isNamedTestOf(isNegated ? test.argument : test, failure, sourceCode)) {
    return false;
  }
  const otherFailuresTake = isNegated ? statement.consequent : (statement.alternate ?? undefined);
  return rethrowsEveryOtherFailure(
    otherFailuresTake === undefined ? rest : [otherFailuresTake, ...rest],
    failure,
    sourceCode,
    namedTestsPassed + 1,
  );
};

export const passesOtherResultFailuresOn = (reference: ESTree.Node, sourceCode: SourceCode) => {
  const call = reference.parent;
  const isDirectUse =
    call?.type === "CallExpression" &&
    unwrappedExpression(call.callee) === reference &&
    call.arguments.length <= RESULT_AND_HANDLER;
  const callback = isDirectUse ? call.arguments.at(-1) : undefined;
  const handler = callback === undefined ? undefined : constantValue(callback, sourceCode);
  const isHandler =
    handler?.type === "ArrowFunctionExpression" ||
    handler?.type === "FunctionExpression" ||
    handler?.type === "FunctionDeclaration";
  if (!isHandler) {
    return false;
  }
  const { body } = handler;
  const hasPlainBody = !handler.async && !handler.generator && body?.type === "BlockStatement";
  if (!hasPlainBody) {
    return false;
  }
  const [parameter] = handler.params;
  const failure =
    parameter?.type === "Identifier"
      ? sourceCode
          .getDeclaredVariables(handler)
          .find((declaration) => declaration.identifiers.includes(parameter))
      : undefined;
  return failure !== undefined && rethrowsEveryOtherFailure(body.body, failure, sourceCode);
};
