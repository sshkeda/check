import { Effect } from "effect";
import type { Node, SourceFile } from "typescript/unstable/ast";
import {
  isCallExpression,
  isElementAccessExpression,
  isNoSubstitutionTemplateLiteral,
  isPropertyAccessExpression,
  isStringLiteral,
} from "typescript/unstable/ast/is";
import { TypeFlags } from "typescript/unstable/async";
import type { Checker, Type } from "typescript/unstable/async";

import type { openTypeScriptProjectFiles } from "../../../shared/query-the-typescript-project.ts";
import { typeScriptRequest } from "../../../shared/request-typescript-facts.ts";

const catchCallsIn = (sourceFile: SourceFile) => {
  const calls: { readonly receiver: Node; readonly property: Node }[] = [];
  const visit = (node: Node): void => {
    const hasFallbackArgument = isCallExpression(node) && node.arguments.length === 1;
    if (hasFallbackArgument) {
      const called = node.expression;
      if (isPropertyAccessExpression(called)) {
        if (called.name.getText(sourceFile) === "catch") {
          calls.push({ receiver: called.expression, property: called.name });
        }
      }
      if (isElementAccessExpression(called)) {
        const property = called.argumentExpression;
        const isLiteralProperty =
          isStringLiteral(property) || isNoSubstitutionTemplateLiteral(property);
        const isCatch = isLiteralProperty && property.text === "catch";
        if (isCatch) {
          calls.push({ receiver: called.expression, property });
        }
      }
    }
    node.forEachChild(visit);
  };
  visit(sourceFile);
  return calls;
};

const couldBePromise = (
  checker: Checker,
  type: Type,
): Effect.Effect<boolean, Effect.Error<ReturnType<typeof typeScriptRequest>>> => {
  if ((type.flags & (TypeFlags.Any | TypeFlags.Unknown)) !== 0) {
    return Effect.succeed(true);
  }
  if (type.isUnionType()) {
    return typeScriptRequest(checker, "read the catch receiver's union members", () =>
      type.getTypes(),
    ).pipe(
      Effect.flatMap((types) => Effect.forEach(types, (part) => couldBePromise(checker, part))),
      Effect.map((parts) => parts.includes(true)),
    );
  }
  return typeScriptRequest(checker, "look for a then member on the catch receiver", () =>
    checker.getPropertyOfType(type, "then"),
  ).pipe(Effect.map((property) => property !== undefined));
};

const nonPromiseCatchesIn = (checker: Checker, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const calls = catchCallsIn(sourceFile);
    if (calls.length === 0) {
      return [];
    }
    const types = yield* typeScriptRequest(checker, "read types of catch receivers", () =>
      checker.getTypeAtLocation(calls.map(({ receiver }) => receiver)),
    );
    const positions = yield* Effect.forEach(calls, ({ property }, index) =>
      Effect.gen(function* () {
        const type = types[index];
        const isUnresolved = type === undefined || type.isErrorType();
        if (isUnresolved) {
          return [];
        }
        return (yield* couldBePromise(checker, type)) ? [] : [property.getStart(sourceFile)];
      }),
    );
    return positions.flat();
  });

export const findNonPromiseCatches = (
  projects: Effect.Success<ReturnType<typeof openTypeScriptProjectFiles>>["projects"],
  files: ReadonlySet<string>,
) =>
  Effect.gen(function* () {
    const catchesByFile = new Map<string, readonly number[]>();
    for (const { checker, sourceFiles } of projects) {
      for (const { readSourceFile, displayName } of sourceFiles) {
        if (files.has(displayName)) {
          const positions = yield* nonPromiseCatchesIn(checker, yield* readSourceFile);
          if (positions.length > 0) {
            catchesByFile.set(displayName, positions);
          }
        }
      }
    }
    return catchesByFile;
  });
