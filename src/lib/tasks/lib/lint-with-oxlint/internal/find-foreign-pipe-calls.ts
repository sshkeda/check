import { Effect } from "effect";
import type { Node, SourceFile } from "typescript/unstable/ast";
import {
  isElementAccessExpression,
  isPropertyAccessExpression,
  isStringLiteralLikeNode,
} from "typescript/unstable/ast/is";
import type { Checker } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { callSignatureAt, callsIn } from "../../../shared/query-the-typescript-project.ts";
import { withoutWrappers } from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  packageFileOf,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";

const { effectTypeId: EFFECT_TYPE_ID } = RULE_REGISTRY.forkFailures;
const PIPE = "pipe";
const EFFECT_PACKAGE_DIRECTORY = "effect/";

const isAnEffect = (checker: Checker, receiver: Node) =>
  Effect.gen(function* () {
    const type = yield* typeScriptRequest(checker, "read the type a pipe is called on", () =>
      checker.getTypeAtLocation(receiver),
    );
    if (type === undefined) {
      return false;
    }
    const present = yield* typeScriptRequest(checker, "read the type without undefined", () =>
      checker.getNonNullableType(type),
    );
    if (present === undefined) {
      return false;
    }
    const apparent = yield* typeScriptRequest(checker, "read an apparent type", () =>
      checker.getApparentType(present),
    );
    if (apparent === undefined) {
      return false;
    }
    const marker = yield* typeScriptRequest(checker, "read the Effect type id", () =>
      checker.getPropertyOfType(apparent, EFFECT_TYPE_ID),
    );
    return marker !== undefined;
  });

const pipeReceiverOf = (callee: Node) => {
  if (isPropertyAccessExpression(callee)) {
    return callee.name.text === PIPE ? [callee.expression] : [];
  }
  if (!isElementAccessExpression(callee)) {
    return [];
  }
  const key = callee.argumentExpression;
  const isStaticPipeKey = isStringLiteralLikeNode(key) && key.text === PIPE;
  return isStaticPipeKey ? [callee.expression] : [];
};

export const findForeignPipeCalls = (directory: string, checker: Checker, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const pipeMethodCalls = callsIn(sourceFile).flatMap((call) => {
      const callee = withoutWrappers(call.expression);
      return pipeReceiverOf(callee).map((receiver) => ({ call, receiver }));
    });
    const foreign = yield* Effect.forEach(
      pipeMethodCalls,
      ({ call, receiver }) =>
        Effect.gen(function* () {
          const declaration = (yield* callSignatureAt(checker, call))?.declaration;
          if (declaration === undefined) {
            return [];
          }
          const file = packageFileOf(directory, declaration.path);
          const isDeclaredByEffect = file?.startsWith(EFFECT_PACKAGE_DIRECTORY) === true;
          const isEffectsPipe = isDeclaredByEffect || (yield* isAnEffect(checker, receiver));
          return isEffectsPipe ? [] : [[call.getStart(sourceFile), call.end] as const];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return foreign.flat();
  });
