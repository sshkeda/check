import { defineRule } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";

export const noWhile = defineRule({
  meta: RULE_REGISTRY.loops.meta,
  create(context) {
    return {
      WhileStatement(node) {
        context.report({ node, messageId: "conditionLoop", data: { loop: "while" } });
      },
      DoWhileStatement(node) {
        context.report({ node, messageId: "conditionLoop", data: { loop: "do...while" } });
      },
      ForStatement(node) {
        context.report({ node, messageId: "conditionLoop", data: { loop: "for" } });
      },
    };
  },
});
