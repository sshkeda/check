import { defineRule } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { isEditedAfterTypeScriptReadIt } from "./read-typed-lint-evidence.ts";

export const noEditsDuringCheck = defineRule({
  meta: RULE_REGISTRY.editsDuringCheck.meta,
  create(context) {
    if (!isEditedAfterTypeScriptReadIt(context)) {
      return {};
    }
    return {
      Program(node) {
        context.report({ node, messageId: "edited" });
      },
    };
  },
});
