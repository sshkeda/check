import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { effectModuleReference } from "./resolve-what-an-expression-imports.ts";

const bindingNamesOf = (pattern: ESTree.Node): readonly string[] => {
  if (pattern.type === "Identifier") {
    return [pattern.name];
  }
  if (pattern.type === "ObjectPattern") {
    return pattern.properties.flatMap((property) =>
      bindingNamesOf(property.type === "RestElement" ? property.argument : property.value),
    );
  }
  if (pattern.type === "ArrayPattern") {
    return pattern.elements.flatMap((element) => (element === null ? [] : bindingNamesOf(element)));
  }
  if (pattern.type === "RestElement") {
    return bindingNamesOf(pattern.argument);
  }
  return pattern.type === "AssignmentPattern" ? bindingNamesOf(pattern.left) : [];
};

export const noLet = defineRule({
  meta: RULE_REGISTRY.letBindings.meta,
  create(context) {
    return {
      VariableDeclaration(node) {
        const isLetNotStartingAForStatement =
          node.kind === "let" && node.parent.type !== "ForStatement";
        if (isLetNotStartingAForStatement) {
          context.report({
            node,
            messageId: "reassignable",
            data: {
              names: node.declarations
                .flatMap((declarator) => bindingNamesOf(declarator.id))
                .join(", "),
            },
          });
        }
      },
    };
  },
});

export const noMutableRef = defineRule({
  meta: RULE_REGISTRY.mutableRef.meta,
  create(context) {
    const reportMutableRef = (node: ESTree.Node) => {
      const usage = effectModuleReference(
        node,
        context.sourceCode,
        RULE_REGISTRY.mutableRef.module,
      );
      if (usage !== undefined) {
        context.report({ node, messageId: "boxedVariable", data: { usage } });
      }
    };
    return {
      Identifier: reportMutableRef,
      MemberExpression: reportMutableRef,
    };
  },
});
