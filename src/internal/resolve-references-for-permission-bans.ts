import type { ESTree, SourceCode } from "@oxlint/plugins";

import {
  IMPORT_META,
  moduleSpecifiersOfGlobalObject,
} from "../shared/bans-each-permission-lifts.ts";
import {
  DEFAULT_EXPORT,
  isGlobalReference,
  isImportMeta,
  memberName,
  moduleExportName,
  propertyKeyName,
  resolvedVariable,
  staticKeyName,
  unwrappedExpression,
} from "./resolve-what-an-expression-imports.ts";

export const dottedPath = (path: readonly string[]) => path.join(".");

export const specifierImportedName = (
  specifier: ESTree.ImportDeclaration["specifiers"][number],
) => {
  if (specifier.type !== "ImportSpecifier") {
    return;
  }
  return moduleExportName(specifier.imported);
};

const WHOLE_MODULE_IMPORTS = new Set(["ImportDefaultSpecifier", "ImportNamespaceSpecifier"]);

const isWholeModuleImportOf = (
  node: ESTree.Node,
  sourceCode: SourceCode,
  moduleSpecifiers: readonly string[],
) => {
  const definition = resolvedVariable(node, sourceCode)?.defs[0]?.node;
  if (definition?.parent?.type !== "ImportDeclaration") {
    return false;
  }
  const importsWholeModule =
    WHOLE_MODULE_IMPORTS.has(definition.type) ||
    (definition.type === "ImportSpecifier" && specifierImportedName(definition) === DEFAULT_EXPORT);
  return importsWholeModule && moduleSpecifiers.includes(definition.parent.source.value);
};

const constantInitializer = (node: ESTree.Node, sourceCode: SourceCode) => {
  const definitions = resolvedVariable(node, sourceCode)?.defs ?? [];
  const declarator = definitions.length === 1 ? definitions[0]?.node : undefined;
  const isConstantDeclarator =
    declarator?.type === "VariableDeclarator" &&
    declarator.id.type === "Identifier" &&
    declarator.parent.type === "VariableDeclaration" &&
    declarator.parent.kind === "const";
  return isConstantDeclarator ? (declarator.init ?? undefined) : undefined;
};

const constantKeyName = (
  key: ESTree.Node,
  sourceCode: SourceCode,
  followedAliases: Set<ESTree.Node> = new Set(),
): string | undefined => {
  const unwrapped = unwrappedExpression(key);
  if (unwrapped.type !== "Identifier") {
    return staticKeyName(unwrapped);
  }
  const initializer = constantInitializer(unwrapped, sourceCode);
  const isFollowedOrMissing = initializer === undefined || followedAliases.has(initializer);
  if (isFollowedOrMissing) {
    return;
  }
  followedAliases.add(initializer);
  return constantKeyName(initializer, sourceCode, followedAliases);
};

export const memberNameOrConstantKey = (node: ESTree.MemberExpression, sourceCode: SourceCode) =>
  memberName(node) ?? (node.computed ? constantKeyName(node.property, sourceCode) : undefined);

export const propertyKeyNameOrConstantKey = (property: ESTree.Node, sourceCode: SourceCode) => {
  const name = propertyKeyName(property);
  const isComputedProperty =
    name === undefined && property.type === "Property" && property.computed;
  return isComputedProperty ? constantKeyName(property.key, sourceCode) : name;
};

export const isGlobalObjectReference = (
  expression: ESTree.Node,
  sourceCode: SourceCode,
  globalObject: string,
  followedAliases: Set<ESTree.Node> = new Set(),
): boolean => {
  const node = unwrappedExpression(expression);
  if (globalObject === IMPORT_META) {
    return isImportMeta(node);
  }
  if (isGlobalReference(node, sourceCode, globalObject)) {
    return true;
  }
  const moduleSpecifiers = moduleSpecifiersOfGlobalObject(globalObject);
  const isWholeModuleImport =
    moduleSpecifiers.length > 0 &&
    node.type === "Identifier" &&
    isWholeModuleImportOf(node, sourceCode, moduleSpecifiers);
  if (isWholeModuleImport) {
    return true;
  }
  const aliased = constantInitializer(node, sourceCode);
  const isUnfollowedAlias = aliased !== undefined && !followedAliases.has(aliased);
  return (
    isUnfollowedAlias &&
    isGlobalObjectReference(
      aliased,
      sourceCode,
      globalObject,
      new Set([...followedAliases, aliased]),
    )
  );
};
