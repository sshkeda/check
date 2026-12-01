import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";

const { JOINING_OPERATORS } = RULE_REGISTRY.compoundConditions.patterns;

const unwrappedNegation = (node: ESTree.Expression): ESTree.Expression => {
  const isNegation = node.type === "UnaryExpression" && node.operator === "!";
  return isNegation ? unwrappedNegation(node.argument) : node;
};

export const noUnnamedCompoundConditions = defineRule({
  meta: RULE_REGISTRY.compoundConditions.meta,
  create(context) {
    const reportUnnamed = (test: ESTree.Expression, testKind: "if" | "ternary") => {
      const condition = unwrappedNegation(test);
      const joinsChecks =
        condition.type === "LogicalExpression" && JOINING_OPERATORS.has(condition.operator);
      if (joinsChecks) {
        context.report({
          node: test,
          messageId: "unnamed",
          data: { test: testKind, operator: condition.operator },
        });
      }
    };
    return {
      IfStatement(node) {
        reportUnnamed(node.test, "if");
      },
      ConditionalExpression(node) {
        reportUnnamed(node.test, "ternary");
      },
    };
  },
});
