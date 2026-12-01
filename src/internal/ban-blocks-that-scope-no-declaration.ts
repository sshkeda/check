import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";

const { STATEMENT_LIST_PARENTS, BLOCK_SCOPED_DECLARATIONS, FUNCTION_SCOPED_VARIABLE_KIND } =
  RULE_REGISTRY.loneBlocks.patterns;

const declaresInBlockScope = (statement: ESTree.Statement) =>
  statement.type === "VariableDeclaration"
    ? statement.kind !== FUNCTION_SCOPED_VARIABLE_KIND
    : BLOCK_SCOPED_DECLARATIONS.has(statement.type);

const isTheWholeSwitchCase = (block: ESTree.BlockStatement) =>
  block.parent.type === "SwitchCase" &&
  block.parent.consequent.length === 1 &&
  block.parent.consequent[0] === block;

const isUnparenthesizedString = (statement: ESTree.Statement | undefined) =>
  statement?.type === "ExpressionStatement" &&
  statement.expression.type === "Literal" &&
  typeof statement.expression.value === "string" &&
  statement.expression.start === statement.start;

const isDirective = (statement: ESTree.Node) =>
  statement.type === "ExpressionStatement" && typeof statement.directive === "string";

const standsWhereADirectiveCan = (block: ESTree.BlockStatement) => {
  const { parent } = block;
  const isPrologueHolder =
    parent.type === "Program" ||
    (parent.type === "BlockStatement" &&
      (parent.parent.type === "FunctionDeclaration" ||
        parent.parent.type === "FunctionExpression" ||
        parent.parent.type === "ArrowFunctionExpression"));
  if (!isPrologueHolder) {
    return false;
  }
  const siblings: readonly ESTree.Node[] = parent.body;
  return siblings.slice(0, siblings.indexOf(block)).every((sibling) => isDirective(sibling));
};

const wouldMakeADirective = (block: ESTree.BlockStatement) =>
  isUnparenthesizedString(block.body[0]) && standsWhereADirectiveCan(block);

export const noLoneBlocks = defineRule({
  meta: RULE_REGISTRY.loneBlocks.meta,
  create(context) {
    return {
      BlockStatement(node) {
        const isLone =
          STATEMENT_LIST_PARENTS.has(node.parent.type) &&
          !isTheWholeSwitchCase(node) &&
          !node.body.some(declaresInBlockScope) &&
          !wouldMakeADirective(node);
        if (isLone) {
          context.report({ node, messageId: "redundant" });
        }
      },
    };
  },
});
