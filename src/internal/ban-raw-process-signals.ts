import { defineRule } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { typedLintEvidenceFor } from "./read-typed-lint-evidence.ts";

export const noRawProcessSignals = defineRule({
  meta: RULE_REGISTRY.rawProcessSignals.meta,
  create(context) {
    const positions = typedLintEvidenceFor(context)?.rawProcessSignals ?? [];
    if (positions.length === 0) {
      return {};
    }
    const signals = new Map<string, (typeof positions)[number][2]>(
      positions.map(([start, end, messageId]) => [`${start}:${end}`, messageId]),
    );
    return {
      CallExpression(node) {
        const messageId = signals.get(node.range.join(":"));
        if (messageId !== undefined) {
          context.report({ node, messageId });
        }
      },
    };
  },
});
