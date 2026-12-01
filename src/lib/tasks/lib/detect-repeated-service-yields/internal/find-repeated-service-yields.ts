import { Array as Arrays, Effect } from "effect";
import { SyntaxKind } from "typescript/unstable/ast";
import type { CaseOrDefaultClause, Node, SourceFile } from "typescript/unstable/ast";
import {
  isBreakStatement,
  isConditionalExpression,
  isDefaultClause,
  isFunctionLikeDeclaration,
  isIdentifier,
  isIfStatement,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isReturnStatement,
  isSwitchStatement,
  isThrowStatement,
  isYieldExpression,
} from "typescript/unstable/ast/is";
import { SymbolFlags } from "typescript/unstable/async";
import type { Checker, Symbol as CheckerSymbol } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { nodePosition, resolvedSymbols } from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import { typeScriptRequest } from "../../../shared/request-typescript-facts.ts";

const {
  serviceProperties: SERVICE_PROPERTIES,
  RepeatedServiceYield,
  RepeatedServiceYields,
} = RULE_REGISTRY.serviceYields;

const STATEMENTS_WITH_NONLOCAL_CONTROL_FLOW: ReadonlySet<SyntaxKind> = new Set([
  SyntaxKind.DoStatement,
  SyntaxKind.ForInStatement,
  SyntaxKind.ForOfStatement,
  SyntaxKind.ForStatement,
  SyntaxKind.LabeledStatement,
  SyntaxKind.SwitchStatement,
  SyntaxKind.TryStatement,
  SyntaxKind.WhileStatement,
]);

const yieldedReference = (node: Node): Node | undefined => {
  if (isParenthesizedExpression(node)) {
    return yieldedReference(node.expression);
  }
  if (isIdentifier(node)) {
    return node;
  }
  if (isPropertyAccessExpression(node)) {
    return node.name;
  }
  return undefined;
};

const generatorYieldGroups = (sourceFile: SourceFile) => {
  const groups: {
    readonly body: Node;
    readonly yields: readonly { readonly yieldExpression: Node; readonly reference: Node }[];
  }[] = [];
  const visit = (node: Node, serviceYields?: (typeof groups)[number]["yields"][number][]): void => {
    if (isFunctionLikeDeclaration(node)) {
      const isGeneratorWithBody = node.asteriskToken !== undefined && node.body !== undefined;
      if (isGeneratorWithBody) {
        node.forEachChild((child) => {
          if (child !== node.body) {
            visit(child);
          }
        });
        const generatorYields: (typeof groups)[number]["yields"][number][] = [];
        node.body.forEachChild((child) => {
          visit(child, generatorYields);
        });
        if (generatorYields.length > 1) {
          groups.push({ body: node.body, yields: generatorYields });
        }
        return;
      }
      node.forEachChild((child) => {
        visit(child);
      });
      return;
    }
    const isDelegatingYieldWithOperand =
      serviceYields !== undefined &&
      isYieldExpression(node) &&
      node.asteriskToken !== undefined &&
      node.expression !== undefined;
    if (isDelegatingYieldWithOperand) {
      const reference = yieldedReference(node.expression);
      if (reference) {
        serviceYields.push({ yieldExpression: node, reference });
      }
    }
    node.forEachChild((child) => {
      visit(child, serviceYields);
    });
  };
  sourceFile.forEachChild((child) => {
    visit(child);
  });
  return groups;
};

const joinContinuingPaths = (
  firstYields: Map<number, Node>,
  continuing: readonly ReadonlyMap<number, Node>[],
) => {
  firstYields.clear();
  for (const branch of continuing) {
    for (const [service, first] of branch) {
      const previous = firstYields.get(service);
      const isEarlier = previous === undefined || first.pos < previous.pos;
      if (isEarlier) {
        firstYields.set(service, first);
      }
    }
  }
  return continuing.length > 0;
};

const visitBranches = (
  branches: readonly (Node | undefined)[],
  firstYields: Map<number, Node>,
  visitBranch: (branch: Node, branchYields: Map<number, Node>) => boolean,
) =>
  joinContinuingPaths(
    firstYields,
    branches.flatMap((branch) => {
      const branchYields = new Map(firstYields);
      const fallsThrough = branch === undefined || visitBranch(branch, branchYields);
      return fallsThrough ? [branchYields] : [];
    }),
  );

const visitSwitchArms = (
  clauses: readonly CaseOrDefaultClause[],
  firstYields: Map<number, Node>,
  visitPart: (
    part: Node,
    armYields: Map<number, Node>,
    breaks: ReadonlyMap<number, Node>[],
  ) => boolean,
) => {
  const breaks: ReadonlyMap<number, Node>[] = [];
  const tested = new Map(firstYields);
  const matched = new Map<CaseOrDefaultClause, ReadonlyMap<number, Node>>();
  for (const clause of clauses) {
    if (!isDefaultClause(clause)) {
      visitPart(clause.expression, tested, breaks);
      matched.set(clause, new Map(tested));
    }
  }
  const fallingOutOf = (
    [clause, ...laterClauses]: readonly CaseOrDefaultClause[],
    fallingInto?: Map<number, Node>,
  ): Map<number, Node> | undefined => {
    if (clause === undefined) {
      return fallingInto;
    }
    const entered = isDefaultClause(clause) ? tested : matched.get(clause);
    const armYields = new Map<number, Node>();
    joinContinuingPaths(armYields, [
      ...(entered === undefined ? [] : [entered]),
      ...(fallingInto === undefined ? [] : [fallingInto]),
    ]);
    const fallsThrough = clause.statements.every((statement) =>
      visitPart(statement, armYields, breaks),
    );
    return fallingOutOf(laterClauses, fallsThrough ? armYields : undefined);
  };
  const fallingOut = fallingOutOf(clauses);
  const hasDefault = clauses.some((clause) => isDefaultClause(clause));
  return joinContinuingPaths(firstYields, [
    ...breaks,
    ...(fallingOut === undefined ? [] : [fallingOut]),
    ...(hasDefault ? [] : [new Map(tested)]),
  ]);
};

const repeatedYieldsIn = (body: Node, symbolsByPosition: ReadonlyMap<number, CheckerSymbol>) => {
  const repetitions: {
    readonly symbol: CheckerSymbol;
    readonly repeated: Node;
    readonly first: Node;
  }[] = [];
  const visit = (
    node: Node,
    firstYields: Map<number, Node>,
    trackBranches: boolean,
    switchBreaks?: ReadonlyMap<number, Node>[],
  ): boolean => {
    if (isFunctionLikeDeclaration(node)) {
      return true;
    }
    const leavesTheSwitch =
      trackBranches &&
      switchBreaks !== undefined &&
      isBreakStatement(node) &&
      node.label === undefined;
    if (leavesTheSwitch) {
      switchBreaks.push(new Map(firstYields));
      return false;
    }
    if (isYieldExpression(node)) {
      const symbol = symbolsByPosition.get(node.pos);
      if (symbol !== undefined) {
        const first = firstYields.get(symbol.id);
        if (first === undefined) {
          firstYields.set(symbol.id, node);
        } else {
          repetitions.push({ symbol, repeated: node, first });
        }
      }
    }
    const followsIfBranches = trackBranches && isIfStatement(node);
    if (followsIfBranches) {
      visit(node.expression, firstYields, true, switchBreaks);
      return visitBranches([node.thenStatement, node.elseStatement], firstYields, (child, yields) =>
        visit(child, yields, true, switchBreaks),
      );
    }
    const followsConditionalBranches = trackBranches && isConditionalExpression(node);
    if (followsConditionalBranches) {
      visit(node.condition, firstYields, true, switchBreaks);
      return visitBranches([node.whenTrue, node.whenFalse], firstYields, (child, yields) =>
        visit(child, yields, true, switchBreaks),
      );
    }
    const followsSwitchArms = trackBranches && isSwitchStatement(node);
    if (followsSwitchArms) {
      visit(node.expression, firstYields, true, switchBreaks);
      return visitSwitchArms(node.caseBlock.clauses, firstYields, (part, yields, breaks) =>
        visit(part, yields, true, breaks),
      );
    }
    const trackChildBranches =
      trackBranches && !STATEMENTS_WITH_NONLOCAL_CONTROL_FLOW.has(node.kind);
    const exits = node.forEachChild((child) =>
      visit(child, firstYields, trackChildBranches, switchBreaks) ? undefined : true,
    );
    return (
      exits === undefined && !(trackBranches && (isReturnStatement(node) || isThrowStatement(node)))
    );
  };
  visit(body, new Map(), true);
  return repetitions;
};

const serviceTag = (checker: Checker, symbol: CheckerSymbol) =>
  Effect.gen(function* () {
    if ((symbol.flags & (SymbolFlags.Class | SymbolFlags.Variable)) === 0) {
      return false;
    }
    const symbolType = yield* typeScriptRequest(checker, "read a service type", () =>
      checker.getTypeOfSymbol(symbol),
    );
    if (symbolType === undefined) {
      return false;
    }
    const properties = yield* Effect.forEach(SERVICE_PROPERTIES, (property) =>
      typeScriptRequest(checker, "read a service property", () =>
        checker.getPropertyOfType(symbolType, property),
      ),
    );
    return properties.every((property) => property !== undefined);
  });

const fileViolations = (
  checker: Checker,
  sourceFile: SourceFile,
  displayName: string,
  serviceTags: Map<number, boolean>,
) =>
  Effect.gen(function* () {
    const violations: InstanceType<typeof RepeatedServiceYield>[] = [];
    for (const { body, yields: serviceYields } of generatorYieldGroups(sourceFile)) {
      const symbols = yield* resolvedSymbols(
        checker,
        serviceYields.map((serviceYield) => serviceYield.reference),
      );
      const symbolsByPosition = new Map(
        Arrays.zip(symbols, serviceYields).flatMap(([symbol, serviceYield]) =>
          symbol === undefined ? [] : [[serviceYield.yieldExpression.pos, symbol] as const],
        ),
      );
      for (const { symbol, repeated, first } of repeatedYieldsIn(body, symbolsByPosition)) {
        const isServiceTag = serviceTags.get(symbol.id) ?? (yield* serviceTag(checker, symbol));
        serviceTags.set(symbol.id, isServiceTag);
        if (!isServiceTag) {
          continue;
        }
        const repeatedPosition = nodePosition(sourceFile, repeated);
        const firstPosition = nodePosition(sourceFile, first);
        violations.push(
          new RepeatedServiceYield({
            location: `${displayName}:${repeatedPosition.line}:${repeatedPosition.column}`,
            service: symbol.name,
            firstYield: `${firstPosition.line}:${firstPosition.column}`,
          }),
        );
      }
    }
    return violations;
  });

export const findRepeatedServiceYields = <OpeningError, OpeningRequirement>(
  _projectFile: string,
  openedProjects: Effect.Effect<
    Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
    OpeningError,
    OpeningRequirement
  >,
) =>
  Effect.gen(function* () {
    const serviceTags = new Map<number, boolean>();
    const violations: InstanceType<typeof RepeatedServiceYield>[] = [];
    for (const { checker, sourceFiles } of yield* openedProjects) {
      for (const { sourceFile, displayName } of sourceFiles) {
        violations.push(...(yield* fileViolations(checker, sourceFile, displayName, serviceTags)));
      }
    }
    if (violations.length > 0) {
      return yield* new RepeatedServiceYields({ violations });
    }
  }).pipe(Effect.scoped);
