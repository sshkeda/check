import { defineRule } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";

export const noTypeDeclarations = defineRule({
  meta: RULE_REGISTRY.typeDeclarations.meta,
  create(context) {
    return {
      TSTypeAliasDeclaration(node) {
        context.report({ node: node.id, messageId: "typeAlias", data: { name: node.id.name } });
      },
      TSInterfaceDeclaration(node) {
        context.report({ node: node.id, messageId: "interface", data: { name: node.id.name } });
      },
      TSEnumDeclaration(node) {
        context.report({ node: node.id, messageId: "enum", data: { name: node.id.name } });
      },
      TSModuleDeclaration(node) {
        const name = context.sourceCode.getText(node.id);
        const isAmbientModule = node.kind === "global" || node.id.type === "Literal";
        if (isAmbientModule) {
          context.report({
            node,
            messageId: "ambient",
            data: { name: node.kind === "global" ? name : `module ${name}` },
          });
          return;
        }
        context.report({
          node: node.id,
          messageId: "namespace",
          data: { keyword: node.kind, name },
        });
      },
    };
  },
});
