import { Effect } from "effect";
import type { CallExpression, Node } from "typescript/unstable/ast";
import { SyntaxKind } from "typescript/unstable/ast";
import {
  isAsExpression,
  isIdentifier,
  isNonNullExpression,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isSatisfiesExpression,
} from "typescript/unstable/ast/is";
import { SignatureKind } from "typescript/unstable/async";
import type { Checker } from "typescript/unstable/async";

import { callDeclarationAt, callSignatureAt } from "./query-the-typescript-project.ts";
import { packageFileOf, typeScriptRequest } from "./request-typescript-facts.ts";

const PIPE = "pipe";
const EFFECT_PACKAGE = "effect";
const PIPEABLE_FILE = "pipeable.d.ts";
const FUNCTION_FILE = "function.d.ts";

const effectModuleFileOf = (file: string) => {
  const segments = file.split("/");
  return segments[0] === EFFECT_PACKAGE ? segments.at(-1) : undefined;
};

export const isWrapper = (node: Node) =>
  isParenthesizedExpression(node) ||
  isAsExpression(node) ||
  isSatisfiesExpression(node) ||
  isNonNullExpression(node);

export const withoutWrappers = (node: Node): Node =>
  isWrapper(node) ? withoutWrappers(node.expression) : node;

export const outermostWrapperOf = (node: Node): Node =>
  isWrapper(node.parent) ? outermostWrapperOf(node.parent) : node;

export const referencedNameOf = (node: Node) => {
  const reference = withoutWrappers(node);
  if (isPropertyAccessExpression(reference)) {
    return reference.name;
  }
  return isIdentifier(reference) ? reference : undefined;
};

const stepsOfResolvedPipe = (call: CallExpression, file: string) => {
  if (effectModuleFileOf(file) !== PIPEABLE_FILE) {
    return [...call.arguments];
  }
  const callee = withoutWrappers(call.expression);
  return isPropertyAccessExpression(callee) ? [callee.expression, ...call.arguments] : undefined;
};

const couldCallPipe = (call: CallExpression) => {
  const callee = withoutWrappers(call.expression);
  return isIdentifier(callee) || (isPropertyAccessExpression(callee) && callee.name.text === PIPE);
};

export const pipedStepsOf = (checker: Checker, directory: string, call: CallExpression) =>
  Effect.gen(function* () {
    if (!couldCallPipe(call)) {
      return;
    }
    const declaration = (yield* callSignatureAt(checker, call))?.declaration;
    const file = declaration === undefined ? undefined : packageFileOf(directory, declaration.path);
    const isUnknown = declaration === undefined || file === undefined;
    if (isUnknown) {
      return;
    }
    const moduleFile = effectModuleFileOf(file);
    if (moduleFile === PIPEABLE_FILE) {
      return declaration.kind === SyntaxKind.MethodSignature
        ? stepsOfResolvedPipe(call, file)
        : undefined;
    }
    const isFunctionModule = moduleFile === FUNCTION_FILE;
    const named = isFunctionModule ? yield* callDeclarationAt(checker, declaration) : undefined;
    return named?.name === PIPE ? stepsOfResolvedPipe(call, file) : undefined;
  });

const argumentIndexOf = (call: CallExpression, node: Node) => {
  const outer = outermostWrapperOf(node);
  return call.arguments.findIndex(
    (argument) => argument.pos === outer.pos && argument.end === outer.end,
  );
};

export const pipeStepInputs = (checker: Checker, pipe: CallExpression, step: Node) =>
  Effect.gen(function* () {
    const signature = yield* callSignatureAt(checker, pipe);
    const stepType =
      signature === undefined
        ? undefined
        : yield* typeScriptRequest(checker, "read a pipe step's type", () =>
            checker.getParameterType(signature, argumentIndexOf(pipe, step)),
          );
    const stepSignatures =
      stepType === undefined
        ? []
        : yield* typeScriptRequest(checker, "read a pipe step's signatures", () =>
            checker.getSignaturesOfType(stepType, SignatureKind.Call),
          );
    const inputs = yield* Effect.forEach(stepSignatures, (stepSignature) =>
      typeScriptRequest(checker, "read a pipe step's input", () =>
        checker.getParameterType(stepSignature, 0),
      ),
    );
    return inputs.filter((input) => input !== undefined);
  });
