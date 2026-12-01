import { Effect } from "effect";
import type { Identifier, Node, SourceFile } from "typescript/unstable/ast";
import {
  isBindingElement,
  isCallExpression,
  isExportKeyword,
  isIdentifier,
  isImportDeclaration,
  isImportSpecifier,
  isPropertyAccessExpression,
  isShorthandPropertyAssignment,
  isTypeNode,
  isVariableDeclaration,
  isVariableStatement,
} from "typescript/unstable/ast/is";
import { SignatureKind } from "typescript/unstable/async";
import type { Checker } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { callDeclarationAt, nodePosition } from "../../../shared/query-the-typescript-project.ts";
import type { packageCalleesIn } from "../../../shared/query-the-typescript-project.ts";
import { packageFileOf, typeScriptRequest } from "../../../shared/request-typescript-facts.ts";

const { constructor, modulesByDeclaration, UnsafeStateConstructor } =
  RULE_REGISTRY.unsafeStateConstructors;

const isCallee = (node: Node) => isCallExpression(node.parent) && node.parent.expression === node;

const isDeclaredName = (node: Node) => {
  const { parent } = node;
  const isTheParentsName =
    "name" in parent && parent.name === node && !isShorthandPropertyAssignment(parent);
  const isTheParentsPropertyName = "propertyName" in parent && parent.propertyName === node;
  return isTheParentsName || isTheParentsPropertyName;
};

const constantHolding = (node: Node) => {
  const declaration = node.parent;
  const isInitializer =
    isVariableDeclaration(declaration) &&
    declaration.initializer === node &&
    isIdentifier(declaration.name);
  if (!isInitializer) {
    return;
  }
  const statement = declaration.parent.parent;
  const isExportedStatement =
    isVariableStatement(statement) &&
    statement.modifiers?.some((modifier) => isExportKeyword(modifier)) === true;
  return isExportedStatement ? undefined : declaration.name.text;
};

const constructorBoundBy = (sourceFile: SourceFile, node: Node) => {
  const isABinding = isImportSpecifier(node) || isBindingElement(node);
  if (!isABinding) {
    return;
  }
  const { name, propertyName } = node;
  const isNamedByAnIdentifier = name !== undefined && isIdentifier(name);
  if (!isNamedByAnIdentifier) {
    return;
  }
  return (propertyName ?? name).getText(sourceFile) === constructor ? name.text : undefined;
};

const valueReferencesIn = (sourceFile: SourceFile) => {
  const names = new Set<string>();
  const identifiers: Identifier[] = [];
  const members: Node[] = [];
  const visit = (node: Node, isInAnImport: boolean) => {
    if (isTypeNode(node)) {
      return;
    }
    const bound = constructorBoundBy(sourceFile, node);
    if (bound !== undefined) {
      names.add(bound);
    }
    const isMemberReference =
      !isInAnImport && isPropertyAccessExpression(node) && node.name.text === constructor;
    const isIdentifierReference = !isInAnImport && isIdentifier(node) && !isDeclaredName(node);
    if (isMemberReference) {
      members.push(node);
    } else if (isIdentifierReference) {
      identifiers.push(node);
    }
    const isChildInAnImport = isInAnImport || isImportDeclaration(node);
    node.forEachChild((child) => {
      visit(child, isChildInAnImport);
    });
  };
  sourceFile.forEachChild((child) => {
    visit(child, false);
  });
  const held = new Set<Node>();
  const referencesOf = () => [
    ...members,
    ...identifiers.filter((identifier) => names.has(identifier.text)),
  ];
  const holdNewConstants = () =>
    referencesOf().some((reference) => {
      const constant = held.has(reference) ? undefined : constantHolding(reference);
      if (constant !== undefined) {
        held.add(reference);
        names.add(constant);
      }
      return constant !== undefined;
    });
  const holdEveryConstant = (): void => {
    if (holdNewConstants()) {
      holdEveryConstant();
    }
  };
  holdEveryConstant();
  return referencesOf().filter((reference) => !held.has(reference) && !isCallee(reference));
};

const usedConstructorsIn = (checker: Checker, directory: string, sourceFile: SourceFile) =>
  Effect.gen(function* () {
    if (!sourceFile.text.includes(constructor)) {
      return [];
    }
    const passed = valueReferencesIn(sourceFile);
    if (passed.length === 0) {
      return [];
    }
    const types = yield* typeScriptRequest(
      checker,
      "read the types of values that name makeUnsafe",
      () => checker.getTypeAtLocation(passed),
    );
    const modules = yield* Effect.forEach(passed, (argument, index) =>
      Effect.gen(function* () {
        const type = types[index];
        if (type === undefined) {
          return [];
        }
        const signatures = yield* typeScriptRequest(
          checker,
          "read the signatures of a value that names makeUnsafe",
          () => checker.getSignaturesOfType(type, SignatureKind.Call),
        );
        const declaration = signatures[0]?.declaration;
        if (declaration === undefined) {
          return [];
        }
        const file = packageFileOf(directory, declaration.path);
        const module = file === undefined ? undefined : modulesByDeclaration.get(file);
        if (module === undefined) {
          return [];
        }
        const named = yield* callDeclarationAt(checker, declaration);
        return named?.name === constructor ? [{ argument, module }] : [];
      }),
    );
    return modules.flat();
  });

export const findUnsafeStateConstructors = (
  checker: Checker,
  directory: string,
  sourceFile: SourceFile,
  displayName: string,
  callees: Effect.Success<ReturnType<typeof packageCalleesIn>>,
) =>
  Effect.gen(function* () {
    const called = callees.flatMap(({ call, file, name }) => {
      const module = name === constructor ? modulesByDeclaration.get(file) : undefined;
      return module === undefined ? [] : [{ node: call, module, isUsedAsAValue: false }];
    });
    const passed = (yield* usedConstructorsIn(checker, directory, sourceFile)).map(
      ({ argument, module }) => ({ node: argument, module, isUsedAsAValue: true }),
    );
    return [...called, ...passed]
      .toSorted((first, second) => first.node.pos - second.node.pos)
      .map(
        ({ node, module, isUsedAsAValue }) =>
          new UnsafeStateConstructor({
            location: `${displayName}:${nodePosition(sourceFile, node).line}`,
            module,
            ...(isUsedAsAValue ? { isUsedAsAValue } : {}),
          }),
      );
  });
