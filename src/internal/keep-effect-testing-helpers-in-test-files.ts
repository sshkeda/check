import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { isReportedAsAReExport } from "./ban-re-exports.ts";
import {
  importedExpression,
  importsEmptyBraces,
  memberName,
  moduleExportName,
  typeNameParts,
  typeNameRoot,
} from "./resolve-what-an-expression-imports.ts";

const EFFECT_PACKAGE = "effect";
const EFFECT_SCOPE = "@effect";
const PATH_SEPARATOR = "/";

const effectPathOf = (source: string) => {
  const segments = source.split(PATH_SEPARATOR);
  const [first, second, ...rest] = segments;
  if (first === EFFECT_PACKAGE) {
    return segments;
  }
  const isScopedEffectPackage = first === EFFECT_SCOPE && second !== undefined;
  return isScopedEffectPackage ? [`${first}${PATH_SEPARATOR}${second}`, ...rest] : undefined;
};

const testingHelperAt = (effectPath: readonly string[]) =>
  effectPath
    .flatMap((segment, index) => {
      const modulePath = effectPath.slice(0, index + 1).join(PATH_SEPARATOR);
      if (RULE_REGISTRY.testingHelpers.modules.has(modulePath)) {
        return [modulePath];
      }
      const member = effectPath[index + 1];
      const isTestingExportOfModule =
        member !== undefined && RULE_REGISTRY.testingHelpers.members.get(modulePath)?.has(member);
      return isTestingExportOfModule === true ? [`${segment}.${member}`] : [];
    })
    .at(0);

const effectPathOfImported = (imported: ReturnType<typeof importedExpression>) => {
  const modulePath = imported && effectPathOf(imported.module);
  return imported && modulePath && [...modulePath, ...imported.members];
};

export const noTestingHelpers = defineRule({
  meta: RULE_REGISTRY.testingHelpers.meta,
  create(context) {
    const report = (node: ESTree.Node, helper: string) => {
      context.report({ node, messageId: "testingHelper", data: { helper } });
    };

    const effectPathOfExpression = (node: ESTree.Node) =>
      effectPathOfImported(importedExpression(node, context.sourceCode));

    const reportNewHelper = (node: ESTree.Node, effectPath: readonly string[] | undefined) => {
      if (effectPath === undefined) {
        return;
      }
      if (testingHelperAt(effectPath.slice(0, -1)) !== undefined) {
        return;
      }
      const helper = testingHelperAt(effectPath);
      if (helper !== undefined) {
        report(node, helper);
      }
    };

    const checkModule = (
      source: ESTree.StringLiteral,
      specifiers: readonly { readonly node: ESTree.Node; readonly name: string }[],
    ) => {
      const modulePath = effectPathOf(source.value);
      if (modulePath === undefined) {
        return;
      }
      const helper = testingHelperAt(modulePath);
      if (helper !== undefined) {
        report(source, helper);
        return;
      }
      for (const specifier of specifiers) {
        reportNewHelper(specifier.node, [...modulePath, specifier.name]);
      }
    };

    const qualifiedEffectPath = (name: ESTree.Node) => {
      const [, ...members] = typeNameParts(name);
      const rootPath = effectPathOfExpression(typeNameRoot(name));
      return rootPath && [...rootPath, ...members];
    };

    return {
      ImportDeclaration(declaration) {
        if (importsEmptyBraces(declaration, context.sourceCode)) {
          return;
        }
        checkModule(
          declaration.source,
          declaration.specifiers.flatMap((specifier) =>
            specifier.type === "ImportSpecifier"
              ? [{ node: specifier, name: moduleExportName(specifier.imported) }]
              : [],
          ),
        );
      },
      ExportNamedDeclaration(declaration) {
        if (declaration.source === null) {
          return;
        }
        if (isReportedAsAReExport(declaration, context.filename)) {
          return;
        }
        checkModule(
          declaration.source,
          declaration.specifiers.map((specifier) => ({
            node: specifier,
            name: moduleExportName(specifier.local),
          })),
        );
      },
      ExportAllDeclaration(declaration) {
        if (isReportedAsAReExport(declaration, context.filename)) {
          return;
        }
        const source = declaration.source;
        const member = RULE_REGISTRY.testingHelpers.members
          .get(source.value)
          ?.values()
          .next().value;
        const exportedMembers = member === undefined ? [] : [{ node: source, name: member }];
        checkModule(source, exportedMembers);
      },
      MemberExpression(expression) {
        const object = effectPathOfExpression(expression.object);
        const member = memberName(expression);
        const isNamedMemberOfEffectPath = object !== undefined && member !== undefined;
        reportNewHelper(expression, isNamedMemberOfEffectPath ? [...object, member] : undefined);
      },
      TSQualifiedName(name) {
        reportNewHelper(name, qualifiedEffectPath(name));
      },
    };
  },
});
