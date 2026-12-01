import { SyntaxKind } from "typescript/unstable/ast";
import type { Identifier, ImportDeclaration, Node, SourceFile } from "typescript/unstable/ast";
import {
  isBindingElement,
  isComputedPropertyName,
  isElementAccessExpression,
  isEnumMember,
  isExpressionWithTypeArguments,
  isGetAccessorDeclaration,
  isIdentifier,
  isImportDeclaration,
  isMethodDeclaration,
  isNamedImports,
  isNamespaceImport,
  isNoSubstitutionTemplateLiteral,
  isNumericLiteral,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isPropertyDeclaration,
  isSetAccessorDeclaration,
  isStringLiteral,
  isTypeAliasDeclaration,
  isTypeNode,
} from "typescript/unstable/ast/is";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { parentOf } from "../../../shared/query-the-typescript-project.ts";
import { STDIO_PERMISSION } from "./stdio-use-errors.ts";

const { effectModule: EFFECT, processConfig, typedUses } = RULE_REGISTRY.stdio;
const { globalObject: PROCESS } = processConfig;
const PROCESS_MEMBERS_THAT_READ_CONFIG = new Set(processConfig.memberNames);
const permissionRules = Object.values(typedUses);

const PERMISSION_OF_MODULE = new Map<string, typeof STDIO_PERMISSION.Type>(
  permissionRules.flatMap(({ evidence, permission }) =>
    evidence.modules.map((moduleName) => [moduleName, permission] as const),
  ),
);
export const PERMISSION_OF_NAME = new Map<string, typeof STDIO_PERMISSION.Type>(
  permissionRules.map(({ evidence, permission }) => [evidence.rootExport, permission]),
);

export const literalKeyText = (key: Node) => {
  const isNamedOrLiteralKey =
    isIdentifier(key) ||
    isStringLiteral(key) ||
    isNoSubstitutionTemplateLiteral(key) ||
    isNumericLiteral(key);
  return isNamedOrLiteralKey ? key.text : undefined;
};

const processMemberRead = (reference: Node) => {
  const parent = parentOf(reference);
  const isMemberRead =
    parent !== undefined && isPropertyAccessExpression(parent) && parent.expression === reference;
  if (isMemberRead) {
    return parent.name.text;
  }
  const isElementRead =
    parent !== undefined && isElementAccessExpression(parent) && parent.expression === reference;
  if (!isElementRead) {
    return;
  }
  const key = parent.argumentExpression;
  return isIdentifier(key) ? undefined : literalKeyText(key);
};

const readsConfigThroughProcess = (processReference: Node) => {
  const parent = parentOf(processReference);
  const isGlobalMember =
    parent !== undefined && isPropertyAccessExpression(parent) && parent.name === processReference;
  const member = processMemberRead(isGlobalMember ? parent : processReference);
  return member === undefined || PROCESS_MEMBERS_THAT_READ_CONFIG.has(member);
};

const namespacePermissions = (moduleName: string) => {
  if (moduleName === EFFECT) {
    return STDIO_PERMISSION.literals;
  }
  const permission = PERMISSION_OF_MODULE.get(moduleName);
  return permission === undefined ? [] : [permission];
};

const importedBindings = (declaration: ImportDeclaration) => {
  const { importClause, moduleSpecifier } = declaration;
  const isNamedModuleImport = importClause !== undefined && isStringLiteral(moduleSpecifier);
  if (!isNamedModuleImport) {
    return [];
  }
  const moduleName = moduleSpecifier.text;
  const isTypeOnlyClause = importClause.phaseModifier === SyntaxKind.TypeKeyword;
  const modulePermission = PERMISSION_OF_MODULE.get(moduleName);
  const bindings = importClause.namedBindings;
  const isNamespace = bindings !== undefined && isNamespaceImport(bindings);
  if (isNamespace) {
    return namespacePermissions(moduleName).map((permission) => ({
      local: bindings.name.text,
      permission,
      isTypeOnly: isTypeOnlyClause,
    }));
  }
  const isNamed = bindings !== undefined && isNamedImports(bindings);
  const named = (isNamed ? bindings.elements : []).flatMap((specifier) => {
    const imported = literalKeyText(specifier.propertyName ?? specifier.name) ?? "";
    const permission = moduleName === EFFECT ? PERMISSION_OF_NAME.get(imported) : modulePermission;
    const isTypeOnly = isTypeOnlyClause || specifier.isTypeOnly;
    return permission === undefined ? [] : [{ local: specifier.name.text, permission, isTypeOnly }];
  });
  const defaultName = importClause.name;
  const hasPermittingDefault = defaultName !== undefined && modulePermission !== undefined;
  const defaultBinding = hasPermittingDefault
    ? [{ local: defaultName.text, permission: modulePermission, isTypeOnly: isTypeOnlyClause }]
    : [];
  return [...named, ...defaultBinding];
};

const sideEffectImportPermission = (declaration: ImportDeclaration) => {
  const specifier = declaration.moduleSpecifier;
  const isSideEffectImport = declaration.importClause === undefined && isStringLiteral(specifier);
  return isSideEffectImport ? PERMISSION_OF_MODULE.get(specifier.text) : undefined;
};

const permissionOfProcessReference = (reference: Identifier) => {
  const readsConfig = reference.text === PROCESS && readsConfigThroughProcess(reference);
  return readsConfig ? RULE_REGISTRY.stdio.typedUses.arguments.permission : undefined;
};

const valueBindingNamesOf = (declaration: ImportDeclaration) => {
  const { importClause } = declaration;
  const hasValueBindings =
    importClause !== undefined && importClause.phaseModifier !== SyntaxKind.TypeKeyword;
  if (!hasValueBindings) {
    return [];
  }
  const bindings = importClause.namedBindings;
  const isNamespace = bindings !== undefined && isNamespaceImport(bindings);
  const isNamed = bindings !== undefined && isNamedImports(bindings);
  const namespaceName = isNamespace ? [bindings.name] : [];
  const named = isNamed ? bindings.elements : [];
  return [
    ...(importClause.name === undefined ? [] : [importClause.name]),
    ...namespaceName,
    ...named.filter((specifier) => !specifier.isTypeOnly).map((specifier) => specifier.name),
  ].map((name) => name.text);
};

const isAPropertyKey = (node: Identifier) => {
  const parent = parentOf(node);
  if (parent === undefined) {
    return false;
  }
  const isAMemberWithAName =
    isPropertyAssignment(parent) ||
    isPropertyDeclaration(parent) ||
    isMethodDeclaration(parent) ||
    isGetAccessorDeclaration(parent) ||
    isSetAccessorDeclaration(parent) ||
    isEnumMember(parent);
  const namesTheMember = isAMemberWithAName && parent.name === node;
  const namesADestructuredKey = isBindingElement(parent) && parent.propertyName === node;
  return namesTheMember || namesADestructuredKey;
};

const importDeclarationsIn = (sourceFile: SourceFile) => {
  const declarations: ImportDeclaration[] = [];
  const visit = (node: Node): void => {
    if (isImportDeclaration(node)) {
      declarations.push(node);
      return;
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return declarations;
};

const visitComputedKeysIn = (node: Node, visit: (expression: Node) => void): void => {
  if (isComputedPropertyName(node)) {
    visit(node.expression);
    return;
  }
  node.forEachChild((child) => {
    visitComputedKeysIn(child, visit);
  });
};

export const PERMISSION_OF_ROOT_EXPORT_FILE = new Map<string, typeof STDIO_PERMISSION.Type>(
  [...PERMISSION_OF_NAME].map(([rootExport, permission]) => [
    `${EFFECT}/dist/${rootExport.toLowerCase()}.d.ts`,
    permission,
  ]),
);

export const permissionsUsedOutsideStdioReadsIn = (sourceFile: SourceFile) => {
  const used = new Set<typeof STDIO_PERMISSION.Type>();
  const candidateNames = new Set(PERMISSION_OF_NAME.keys());
  const valueReferences: Identifier[] = [];
  for (const declaration of importDeclarationsIn(sourceFile)) {
    const sideEffectPermission = sideEffectImportPermission(declaration);
    if (sideEffectPermission !== undefined) {
      used.add(sideEffectPermission);
    }
    const bindings = importedBindings(declaration);
    for (const binding of bindings) {
      if (binding.isTypeOnly) {
        candidateNames.add(binding.local);
      } else {
        used.add(binding.permission);
      }
    }
    if (bindings.length === 0) {
      for (const name of valueBindingNamesOf(declaration)) {
        candidateNames.add(name);
      }
    }
  }
  const visit = (node: Node): void => {
    if (isImportDeclaration(node)) {
      return;
    }
    if (isExpressionWithTypeArguments(node)) {
      visit(node.expression);
      for (const typeArgument of node.typeArguments ?? []) {
        visitComputedKeysIn(typeArgument, visit);
      }
      return;
    }
    const isErasedType = isTypeNode(node) || isTypeAliasDeclaration(node);
    if (isErasedType) {
      visitComputedKeysIn(node, visit);
      return;
    }
    if (isIdentifier(node)) {
      const permission = permissionOfProcessReference(node);
      const mayNameAnEffectModule = candidateNames.has(node.text) && !isAPropertyKey(node);
      if (permission !== undefined) {
        used.add(permission);
      } else if (mayNameAnEffectModule) {
        valueReferences.push(node);
      }
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return { used, valueReferences };
};
