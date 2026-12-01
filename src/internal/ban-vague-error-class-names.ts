import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { typedLintEvidenceFor } from "./read-typed-lint-evidence.ts";

export const noVagueErrorNames = defineRule({
  meta: RULE_REGISTRY.vagueErrorNames.meta,
  create(context) {
    const positions = typedLintEvidenceFor(context)?.vagueErrorClasses ?? [];
    if (positions.length === 0) {
      return {};
    }
    const errorNames = new Set(positions);
    const check = (node: ESTree.Class) => {
      const { id } = node;
      const isVagueError = id !== null && errorNames.has(id.range[0]);
      if (isVagueError) {
        context.report({ node, messageId: "vague", data: { name: id.name } });
      }
    };
    return { ClassDeclaration: check, ClassExpression: check };
  },
});
