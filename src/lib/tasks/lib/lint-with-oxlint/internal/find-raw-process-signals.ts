import { Effect } from "effect";
import { NodeFlags, SyntaxKind } from "typescript/unstable/ast";
import type { Node, SourceFile } from "typescript/unstable/ast";
import {
  isIdentifier,
  isNumericLiteral,
  isPrefixUnaryExpression,
  isPropertyAccessExpression,
  isSpreadElement,
  isStringLiteralLikeNode,
  isVariableDeclaration,
} from "typescript/unstable/ast/is";
import type { Checker } from "typescript/unstable/async";

import { fileKindOf } from "../../../../../shared/classify-package-paths.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  callsIn,
  packageCalleesAmong,
  resolvedSymbols,
} from "../../../shared/query-the-typescript-project.ts";
import { withoutWrappers } from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  packageFileOf,
  resolveTypeScriptNode,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";

const { declaration, member, ownProcessId } = RULE_REGISTRY.rawProcessSignals;

const signalKindOf = (directory: string, checker: Checker, target: Node) =>
  Effect.gen(function* () {
    const value = withoutWrappers(target);
    const isNegated = isPrefixUnaryExpression(value) && value.operator === SyntaxKind.MinusToken;
    if (isNegated) {
      return "groupSignal" as const;
    }
    if (!isPropertyAccessExpression(value)) {
      return "rawSignal" as const;
    }
    const [read] = yield* resolvedSymbols(checker, [value.name]);
    const isOwnProcessId =
      read?.name === ownProcessId &&
      read.declarations.some((handle) =>
        declaration.test(packageFileOf(directory, handle.path) ?? ""),
      );
    return isOwnProcessId ? ("selfSignal" as const) : ("rawSignal" as const);
  });

const isZeroSignal = (
  checker: Checker,
  argument: Node | undefined,
  seen: ReadonlySet<number> = new Set(),
): Effect.Effect<boolean, Effect.Error<ReturnType<typeof typeScriptRequest>>> =>
  Effect.gen(function* () {
    if (argument === undefined) {
      return false;
    }
    const value = withoutWrappers(argument);
    if (isNumericLiteral(value)) {
      return Number(value.text) === 0;
    }
    if (!isIdentifier(value)) {
      return false;
    }
    const [binding] = yield* resolvedSymbols(checker, [value]);
    const handle = binding?.valueDeclaration;
    const isNew = binding !== undefined && handle !== undefined && !seen.has(binding.id);
    if (!isNew) {
      return false;
    }
    const declared = yield* resolveTypeScriptNode(checker, "read a signal constant", handle);
    const isConstant =
      declared !== undefined &&
      isVariableDeclaration(declared) &&
      (declared.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const;
    return (
      isConstant &&
      (yield* isZeroSignal(checker, declared.initializer, new Set([...seen, binding.id])))
    );
  });

export const findRawProcessSignals = (
  directory: string,
  file: string,
  checker: Checker,
  sourceFile: SourceFile,
) =>
  Effect.gen(function* () {
    if (fileKindOf(file) === "test") {
      return [];
    }
    const candidates = callsIn(sourceFile).filter(
      ({ arguments: [target] }) => target !== undefined && !isStringLiteralLikeNode(target),
    );
    const callees = yield* packageCalleesAmong(checker, directory, candidates, (declaredIn) =>
      declaration.test(declaredIn),
    );
    const calls = callees.filter((callee) => callee.name === member);
    const signals = yield* Effect.forEach(calls, ({ call }) =>
      Effect.gen(function* () {
        const [target, signal] = call.arguments;
        if (target === undefined) {
          return [];
        }
        const range = [call.getStart(sourceFile), call.end] as const;
        if (isSpreadElement(target)) {
          return [[...range, "rawSignal" as const] as const];
        }
        if (yield* isZeroSignal(checker, signal)) {
          return [];
        }
        const targetType = yield* typeScriptRequest(checker, "read a signal target type", () =>
          checker.getTypeAtLocation(target),
        );
        if (targetType === undefined) {
          return [];
        }
        const numberType = yield* typeScriptRequest(checker, "read the number type", () =>
          checker.getNumberType(),
        );
        const isNumeric = yield* typeScriptRequest(
          checker,
          "check if the signal target is numeric",
          () => checker.isTypeAssignableTo(targetType, numberType),
        );
        return isNumeric
          ? [[...range, yield* signalKindOf(directory, checker, target)] as const]
          : [];
      }),
    );
    return signals.flat();
  });
