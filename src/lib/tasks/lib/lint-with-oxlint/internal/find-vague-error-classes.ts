import { Effect } from "effect";
import type { Identifier, Node, SourceFile } from "typescript/unstable/ast";
import { isClassDeclaration, isClassExpression } from "typescript/unstable/ast/is";
import type { Checker, Type } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { typeScriptRequest } from "../../../shared/request-typescript-facts.ts";

const { errorBase, patterns } = RULE_REGISTRY.vagueErrorNames;

const isErrorType = (
  checker: Checker,
  type: Type,
  visited: ReadonlySet<number> = new Set(),
): Effect.Effect<boolean, Effect.Error<ReturnType<typeof typeScriptRequest>>> =>
  Effect.gen(function* () {
    if (visited.has(type.id)) {
      return false;
    }
    const symbol = yield* typeScriptRequest(checker, "read an error base symbol", () =>
      type.getSymbol(),
    );
    const isNativeError =
      symbol?.name === errorBase.name &&
      symbol.declarations.some(({ path }) => path.endsWith(errorBase.declaration));
    if (isNativeError) {
      return true;
    }
    const bases = yield* typeScriptRequest(checker, "read error base types", () =>
      type.isIntersectionType() ? type.getTypes() : type.getBaseTypes(),
    );
    const seen = new Set([...visited, type.id]);
    const found = yield* Effect.forEach(bases ?? [], (base) => isErrorType(checker, base, seen));
    return found.some(Boolean);
  });

export const findVagueErrorClasses = (checker: Checker, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    const candidates: Identifier[] = [];
    const visit = (node: Node): void => {
      const isVaguelyNamed =
        (isClassDeclaration(node) || isClassExpression(node)) &&
        node.name !== undefined &&
        patterns.VAGUE_ERROR_NAME.test(node.name.text);
      if (isVaguelyNamed) {
        candidates.push(node.name);
      }
      node.forEachChild(visit);
    };
    sourceFile.forEachChild(visit);
    if (candidates.length === 0) {
      return [];
    }
    const symbols = yield* typeScriptRequest(checker, "resolve vague class names", () =>
      checker.getSymbolAtLocation(candidates),
    );
    const positions = yield* Effect.forEach(candidates, (candidate, index) =>
      Effect.gen(function* () {
        const symbol = symbols[index];
        if (symbol === undefined) {
          return [];
        }
        const type = yield* typeScriptRequest(checker, "read a class instance type", () =>
          checker.getDeclaredTypeOfSymbol(symbol),
        );
        return (yield* isErrorType(checker, type)) ? [candidate.getStart(sourceFile)] : [];
      }),
    );
    return positions.flat();
  });
