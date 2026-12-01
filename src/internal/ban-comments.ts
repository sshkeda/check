import { defineRule } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { directivesAmong } from "../shared/find-directive-comments.ts";

export const noComments = defineRule({
  meta: RULE_REGISTRY.comments.meta,
  create(context) {
    return {
      "Program:exit"() {
        const { sourceCode } = context;
        const comments = sourceCode.getAllComments();
        const directives = new Set(directivesAmong(sourceCode.text, comments));
        for (const comment of comments) {
          const isCodeComment = comment.type !== "Shebang" && !directives.has(comment);
          if (isCodeComment) {
            context.report({ loc: comment.loc, messageId: "comment" });
          }
        }
      },
    };
  },
});
