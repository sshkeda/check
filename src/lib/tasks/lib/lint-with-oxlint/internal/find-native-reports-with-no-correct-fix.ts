import { Effect } from "effect";
import { SyntaxKind } from "typescript/unstable/ast";
import type { BinaryExpression, Node, SourceFile } from "typescript/unstable/ast";
import {
  isBinaryExpression,
  isCallExpression,
  isElementAccessExpression,
  isGetAccessorDeclaration,
  isIdentifier,
  isPropertyAccessExpression,
  isReturnStatement,
  isStringLiteralLikeNode,
} from "typescript/unstable/ast/is";
import { TypeFlags } from "typescript/unstable/async";
import type { Checker, Type } from "typescript/unstable/async";

import type { openTypeScriptProjectFiles } from "../../../shared/query-the-typescript-project.ts";
import { nodePosition } from "../../../shared/query-the-typescript-project.ts";
import { typeScriptRequest } from "../../../shared/request-typescript-facts.ts";

const USELESS_UNDEFINED = "unicorn(no-useless-undefined)";
const PREFER_REPLACE_ALL = "unicorn(prefer-string-replace-all)";
const UNNECESSARY_CONDITION = "typescript(no-unnecessary-condition)";
const LITERAL_COMPARISON = "Unnecessary comparison between literal values.";
const EQUALITY_OPERATORS = new Set([
  SyntaxKind.EqualsEqualsEqualsToken,
  SyntaxKind.ExclamationEqualsEqualsToken,
  SyntaxKind.EqualsEqualsToken,
  SyntaxKind.ExclamationEqualsToken,
]);
const NAMED_INTRINSIC_VALUES = TypeFlags.BooleanLiteral | TypeFlags.Undefined | TypeFlags.Null;
const MAX_CONDITIONAL_DEPTH = 8;

const undefinedReturnedLastByAGetter = (node: Node) => {
  if (!isGetAccessorDeclaration(node)) {
    return [];
  }
  const last = node.body?.statements.at(-1);
  const endsWithAReturn = last !== undefined && isReturnStatement(last);
  if (!endsWithAReturn) {
    return [];
  }
  const returned = last.expression;
  const returnsUndefined =
    returned !== undefined && isIdentifier(returned) && returned.text === "undefined";
  return returnsUndefined ? [returned] : [];
};

const stringsHaveReplaceAll = (checker: Checker) =>
  Effect.gen(function* () {
    const stringType = yield* typeScriptRequest(checker, "read the string type", () =>
      checker.getStringType(),
    );
    const methods = yield* typeScriptRequest(checker, "read the members of a string", () =>
      checker.getApparentType(stringType),
    );
    if (methods === undefined) {
      return true;
    }
    const replaceAll = yield* typeScriptRequest(checker, "read String#replaceAll", () =>
      checker.getPropertyOfType(methods, "replaceAll"),
    );
    return replaceAll !== undefined;
  });

export const reportsWithNoCorrectFixUnder = (checker: Checker) =>
  Effect.map(stringsHaveReplaceAll(checker), (hasReplaceAll) =>
    hasReplaceAll ? [] : [{ code: PREFER_REPLACE_ALL, line: undefined, column: undefined }],
  );

const isReplaceCall = (node: Node) => {
  if (!isCallExpression(node)) {
    return false;
  }
  const callee = node.expression;
  const namesReplace = isPropertyAccessExpression(callee) && callee.name.text === "replace";
  const readsReplace =
    isElementAccessExpression(callee) &&
    isStringLiteralLikeNode(callee.argumentExpression) &&
    callee.argumentExpression.text === "replace";
  return namesReplace || readsReplace;
};

export const callsReplace = (sourceFile: SourceFile) => {
  const visit = (node: Node): boolean => isReplaceCall(node) || node.forEachChild(visit) === true;
  return sourceFile.forEachChild(visit) === true;
};

export const findNativeReportsWithNoCorrectFix = (sourceFile: SourceFile) => {
  const reports: { readonly code: string; readonly line: number; readonly column: number }[] = [];
  const visit = (node: Node): void => {
    reports.push(
      ...undefinedReturnedLastByAGetter(node).map((returned) => {
        const { line, column } = nodePosition(sourceFile, returned);
        return { code: USELESS_UNDEFINED, line, column };
      }),
    );
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return reports;
};

const valueOfLeaf = (type: Type) => {
  const isNamedIntrinsic = type.isIntrinsicType() && (type.flags & NAMED_INTRINSIC_VALUES) !== 0;
  if (isNamedIntrinsic) {
    return `intrinsic ${type.intrinsicName}`;
  }
  return type.isLiteralType()
    ? `${typeof type.value} ${String(type.value)}`
    : `type ${String(type.id)}`;
};

const valuesOfBranches = (
  checker: Checker,
  type: Type,
  depth: number,
): Effect.Effect<readonly string[], Effect.Error<ReturnType<typeof typeScriptRequest>>> =>
  Effect.gen(function* () {
    if ((type.flags & TypeFlags.Never) !== 0) {
      return [];
    }
    const isLeaf = !type.isConditionalType() || depth === MAX_CONDITIONAL_DEPTH;
    if (isLeaf) {
      return [valueOfLeaf(type)];
    }
    const branches = yield* Effect.all([
      typeScriptRequest(checker, "read the true branch of a conditional type", () =>
        type.getTrueType(),
      ),
      typeScriptRequest(checker, "read the false branch of a conditional type", () =>
        type.getFalseType(),
      ),
    ]);
    const values = yield* Effect.forEach(branches, (branch) =>
      valuesOfBranches(checker, branch, depth + 1),
    );
    return values.flat();
  });

const holdsOtherValuesThanItsConstraint = (checker: Checker, type: Type | undefined) =>
  Effect.gen(function* () {
    if (type?.isConditionalType() !== true) {
      return false;
    }
    const values = yield* valuesOfBranches(checker, type, 0);
    return new Set(values).size > 1;
  });

const equalityChecksAt = (
  sourceFile: SourceFile,
  positions: readonly { readonly line: number; readonly column: number }[],
) => {
  const found = new Map<string, BinaryExpression>();
  const wanted = new Set(positions.map(({ line, column }) => `${line}:${column}`));
  const visit = (node: Node): void => {
    const isEqualityCheck =
      isBinaryExpression(node) && EQUALITY_OPERATORS.has(node.operatorToken.kind);
    if (isEqualityCheck) {
      const { line, column } = nodePosition(sourceFile, node);
      const key = `${line}:${column}`;
      const isOutermostAtAReport = wanted.has(key) && !found.has(key);
      if (isOutermostAtAReport) {
        found.set(key, node);
      }
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return [...found.values()];
};

export const literalComparisonReportsIn = (
  diagnostics: readonly {
    readonly code: string | undefined;
    readonly message: string;
    readonly filename: string;
    readonly line: number | null | undefined;
    readonly column: number | null | undefined;
  }[],
) =>
  diagnostics.flatMap(({ code, message, filename, line, column }) => {
    const isLiteralComparison = code === UNNECESSARY_CONDITION && message === LITERAL_COMPARISON;
    const isPlacedLiteralComparison =
      isLiteralComparison && typeof line === "number" && typeof column === "number";
    return isPlacedLiteralComparison ? [{ filename, line, column }] : [];
  });

export const literalComparisonsWithNoCorrectFix = (
  projects: Effect.Success<ReturnType<typeof openTypeScriptProjectFiles>>["projects"],
  reports: readonly {
    readonly filename: string;
    readonly line: number;
    readonly column: number;
  }[],
) =>
  Effect.gen(function* () {
    const reportedFiles = new Set(reports.map(({ filename }) => filename));
    const found = yield* Effect.forEach(projects, ({ checker, sourceFiles }) =>
      Effect.forEach(
        sourceFiles.filter(({ displayName }) => reportedFiles.has(displayName)),
        ({ displayName, readSourceFile }) =>
          Effect.gen(function* () {
            const sourceFile = yield* readSourceFile;
            const comparisons = equalityChecksAt(
              sourceFile,
              reports.filter(({ filename }) => filename === displayName),
            );
            const withNoCorrectFix = yield* Effect.forEach(comparisons, (comparison) =>
              Effect.gen(function* () {
                const operandTypes = yield* typeScriptRequest(
                  checker,
                  "read the types of compared values",
                  () => checker.getTypeAtLocation([comparison.left, comparison.right]),
                );
                const holdOtherValues = yield* Effect.forEach(operandTypes, (type) =>
                  holdsOtherValuesThanItsConstraint(checker, type),
                );
                if (!holdOtherValues.includes(true)) {
                  return [];
                }
                const { line, column } = nodePosition(sourceFile, comparison);
                return [
                  {
                    filename: displayName,
                    code: UNNECESSARY_CONDITION,
                    message: LITERAL_COMPARISON,
                    line,
                    column,
                  },
                ];
              }),
            );
            return withNoCorrectFix.flat();
          }),
      ),
    );
    return found.flat().flat();
  });

export const hasNoCorrectFix = (
  reports: readonly {
    readonly code: string;
    readonly message?: string;
    readonly line: number | undefined;
    readonly column: number | undefined;
  }[],
  reported: {
    readonly code: string | undefined;
    readonly message: string;
    readonly line: number | null | undefined;
    readonly column: number | null | undefined;
  },
) =>
  reports.some((report) => {
    const isAtTheReport =
      report.line === undefined ||
      (report.line === reported.line && report.column === reported.column);
    const hasTheMessage = report.message === undefined || report.message === reported.message;
    return report.code === reported.code && isAtTheReport && hasTheMessage;
  });
