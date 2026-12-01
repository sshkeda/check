import { defineRule } from "@oxlint/plugins";

import type { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import {
  isGlobalReference,
  isMemberExpressionObject,
  isReferencePosition,
  isShorthandKey,
} from "./resolve-what-an-expression-imports.ts";

export const globalRule = (rule: (typeof RULE_REGISTRY.globals)[number]) => {
  const restrictedGlobals: ReadonlySet<string> = new Set(rule.globals);
  return defineRule({
    meta: rule.meta,
    create(context) {
      return {
        Identifier(node) {
          const isRestrictedGlobalReference =
            restrictedGlobals.has(node.name) &&
            !isShorthandKey(node) &&
            (isMemberExpressionObject(node) || isReferencePosition(node)) &&
            isGlobalReference(node, context.sourceCode, node.name);
          if (isRestrictedGlobalReference) {
            context.report({ node, messageId: "global", data: { name: node.name } });
          }
        },
      };
    },
  });
};
