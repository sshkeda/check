import { Effect } from "effect";
import { Visitor } from "oxc-parser";
import type {
  ParseResult,
  Directive,
  ArrowFunctionExpression,
  Function as FunctionNode,
  JSXElementName,
  JSXIdentifier,
  JSXNamespacedName,
  Statement,
} from "oxc-parser";

import { lineNumbersIn } from "../../../shared/count-the-line-of-an-offset.ts";
import { DEFAULT_EXPORT } from "../../../shared/find-module-requests.ts";
import type { projectSymbolsIn } from "../../../shared/query-the-typescript-project.ts";
import { bindingNamesOf, parameterNamesOf } from "./list-binding-names.ts";

const rootOfJsxName = (name: JSXElementName): JSXIdentifier | JSXNamespacedName =>
  name.type === "JSXMemberExpression" ? rootOfJsxName(name.object) : name;

const declaredNamesOf = (statement: Directive | Statement): readonly string[] => {
  const declaration =
    statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
  if (declaration === null) {
    return [];
  }
  if (declaration.type === "VariableDeclaration") {
    return declaration.declarations.flatMap((declarator) => bindingNamesOf(declarator.id));
  }
  const declaresNamedBinding =
    declaration.type === "FunctionDeclaration" ||
    declaration.type === "ClassDeclaration" ||
    declaration.type === "TSDeclareFunction";
  if (declaresNamedBinding) {
    return declaration.id === null ? [] : [declaration.id.name];
  }
  if (declaration.type !== "ExportDefaultDeclaration") {
    return [];
  }
  const defaultExported = declaration.declaration;
  const isDefaultFunctionOrClass =
    defaultExported.type === "FunctionDeclaration" || defaultExported.type === "ClassDeclaration";
  if (!isDefaultFunctionOrClass) {
    return [];
  }
  return defaultExported.id === null ? [] : [defaultExported.id.name];
};

export const parsedFile = (
  parsed: ParseResult,
  text: string,
  symbolIdsAt: ReturnType<ReturnType<typeof projectSymbolsIn>>,
) =>
  Effect.gen(function* () {
    const body = parsed.program.body.flatMap((statement) => {
      const declaration =
        statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
      const declaresSeveralVariables =
        declaration?.type === "VariableDeclaration" && declaration.declarations.length > 1;
      return declaresSeveralVariables
        ? declaration.declarations.map(({ start, end, id }) => ({
            start,
            end,
            names: bindingNamesOf(id),
          }))
        : [{ start: statement.start, end: statement.end, names: declaredNamesOf(statement) }];
    });
    const statementAt = (offset: number, low = 0, high = body.length): number => {
      if (low >= high) {
        return -1;
      }
      const middle = (low + high) >>> 1;
      if (offset < (body[middle]?.start ?? offset)) {
        return statementAt(offset, low, middle);
      }
      return offset < (body[middle]?.end ?? offset)
        ? middle
        : statementAt(offset, middle + 1, high);
    };
    const statementOfLocal = new Map(
      [...body.entries()].flatMap(([index, { names }]) =>
        names.map((name) => [name, index] as const),
      ),
    );
    const exportedStatement = (
      entry: (typeof parsed.module.staticExports)[number]["entries"][number],
    ) =>
      entry.localName.name === null
        ? statementAt(entry.start)
        : statementOfLocal.get(entry.localName.name);
    const lineAt = lineNumbersIn(text);
    const exports = new Map<
      string,
      { statement: ReturnType<typeof exportedStatement>; line: number }
    >();
    const localNameOfExport = new Map<string, string>();
    const exportsOfStatement = new Map<number, string[]>();
    for (const declaration of parsed.module.staticExports) {
      for (const entry of declaration.entries) {
        const exportedName =
          entry.exportName.kind === "Default" ? DEFAULT_EXPORT : entry.exportName.name;
        const localName = entry.localName.name;
        if (exportedName === null) {
          continue;
        }
        const statement = exportedStatement(entry);
        exports.set(exportedName, { statement, line: lineAt(entry.start) });
        if (localName !== null) {
          localNameOfExport.set(exportedName, localName);
        }
        if (statement !== undefined) {
          exportsOfStatement.set(statement, [
            ...(exportsOfStatement.get(statement) ?? []),
            exportedName,
          ]);
        }
      }
    }
    const identifiers: { name: string; start: number }[] = [];
    const shorthandStarts = new Set<number>();
    const notReferences = new Set<number>();
    const skippedRanges: { start: number; end: number }[] = [];
    const scopes: {
      readonly start: number;
      readonly end: number;
      readonly names: Set<string>;
    }[] = [];
    const declarations: {
      readonly start: number;
      readonly names: readonly string[];
    }[] = [];
    const addScope = (
      node: { readonly start: number; readonly end: number },
      names: readonly string[],
    ) => scopes.push({ start: node.start, end: node.end, names: new Set(names) });
    const functionScope = (node: ArrowFunctionExpression | FunctionNode) =>
      addScope(node, node.params.flatMap(parameterNamesOf));
    new Visitor({
      Identifier(node) {
        identifiers.push({ name: node.name, start: node.start });
      },
      MemberExpression(node) {
        if (!node.computed) {
          notReferences.add(node.property.start);
        }
      },
      JSXOpeningElement(node) {
        const rootName = rootOfJsxName(node.name);
        if (rootName.type === "JSXIdentifier") {
          identifiers.push({ name: rootName.name, start: rootName.start });
        }
      },
      Property(node) {
        if (!node.computed) {
          if (node.shorthand) {
            shorthandStarts.add(node.value.start);
          } else {
            notReferences.add(node.key.start);
          }
        }
      },
      MethodDefinition(node) {
        if (!node.computed) {
          notReferences.add(node.key.start);
        }
      },
      PropertyDefinition(node) {
        if (!node.computed) {
          notReferences.add(node.key.start);
        }
      },
      TSPropertySignature(node) {
        if (!node.computed) {
          notReferences.add(node.key.start);
        }
      },
      TSMethodSignature(node) {
        if (!node.computed) {
          notReferences.add(node.key.start);
        }
      },
      TSQualifiedName(node) {
        notReferences.add(node.right.start);
      },
      ImportDeclaration(node) {
        skippedRanges.push(node);
      },
      ExportNamedDeclaration(node) {
        if (node.declaration === null) {
          skippedRanges.push(node);
        }
      },
      FunctionDeclaration(node) {
        functionScope(node);
        declarations.push({
          start: node.start,
          names: node.id === null ? [] : [node.id.name],
        });
      },
      FunctionExpression(node) {
        functionScope(node);
        if (node.id !== null) {
          addScope(node, [node.id.name]);
        }
      },
      ArrowFunctionExpression(node) {
        functionScope(node);
      },
      ClassDeclaration(node) {
        declarations.push({
          start: node.start,
          names: node.id === null ? [] : [node.id.name],
        });
      },
      ClassExpression(node) {
        if (node.id !== null) {
          addScope(node, [node.id.name]);
        }
      },
      CatchClause(node) {
        addScope(node, bindingNamesOf(node.param));
      },
      BlockStatement(node) {
        addScope(node, []);
      },
      StaticBlock(node) {
        addScope(node, []);
      },
      SwitchStatement(node) {
        addScope(node, []);
      },
      ForStatement(node) {
        addScope(node, []);
      },
      ForInStatement(node) {
        addScope(node, []);
      },
      ForOfStatement(node) {
        addScope(node, []);
      },
      VariableDeclaration(node) {
        declarations.push({
          start: node.start,
          names: node.declarations.flatMap((declarator) => bindingNamesOf(declarator.id)),
        });
      },
    }).visit(parsed.program);
    const innermostScopeOf = (offset: number) =>
      scopes
        .filter((scope) => scope.start < offset && offset < scope.end)
        .toSorted((first, second) => second.start - first.start)[0];
    for (const declaration of declarations) {
      const scope = innermostScopeOf(declaration.start);
      if (scope === undefined) {
        continue;
      }
      for (const name of declaration.names) {
        scope.names.add(name);
      }
    }
    const isShadowed = (name: string, offset: number) =>
      scopes.some((scope) => scope.start <= offset && offset < scope.end && scope.names.has(name));
    const referencesByStatement = body.map(() => new Set<string>());
    const candidates = identifiers.filter(
      (identifier) =>
        !notReferences.has(identifier.start) &&
        !skippedRanges.some(
          (range) => range.start <= identifier.start && identifier.start < range.end,
        ),
    );
    if (symbolIdsAt === undefined) {
      for (const identifier of candidates) {
        if (!isShadowed(identifier.name, identifier.start)) {
          referencesByStatement[statementAt(identifier.start)]?.add(identifier.name);
        }
      }
    } else {
      const exportedLocals = new Set(localNameOfExport.values());
      const candidatesNamed = Map.groupBy(candidates, (identifier) => identifier.name);
      const declarationOf = new Map(
        [...exportedLocals].flatMap((name) => {
          const declaring = statementOfLocal.get(name);
          const declared = candidatesNamed
            .get(name)
            ?.find((identifier) => statementAt(identifier.start) === declaring);
          return declared === undefined ? [] : [[name, declared.start] as const];
        }),
      );
      const referencing = candidates.filter((identifier) => exportedLocals.has(identifier.name));
      const ids = yield* symbolIdsAt([
        ...[...declarationOf].map(([name, start]) => ({
          start,
          end: start + name.length,
          shorthand: false,
        })),
        ...referencing.map((identifier) => ({
          start: identifier.start,
          end: identifier.start + identifier.name.length,
          shorthand: shorthandStarts.has(identifier.start),
        })),
      ]);
      const declaredIds = new Map(
        [...declarationOf.keys()].map((name, index) => [name, ids[index]?.id] as const),
      );
      for (const [index, identifier] of referencing.entries()) {
        const id = ids[declarationOf.size + index]?.id;
        const refersToTheTopLevelDeclaration =
          id !== undefined && id === declaredIds.get(identifier.name);
        if (refersToTheTopLevelDeclaration) {
          referencesByStatement[statementAt(identifier.start)]?.add(identifier.name);
        }
      }
    }
    return {
      exports,
      referencesByStatement,
      localNameOfExport,
      exportsOfStatement,
    };
  });
