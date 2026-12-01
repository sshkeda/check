import type { ESTree, SourceCode } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { effectModuleOperation, resolvedVariable } from "./resolve-what-an-expression-imports.ts";

const isVariableReference = (node: ESTree.Node, sourceCode: SourceCode) =>
  resolvedVariable(node, sourceCode)?.references.some(({ identifier }) => identifier === node) ===
  true;

export const serviceFactoryOf = (node: ESTree.Node, sourceCode: SourceCode) => {
  const isMemberOrVariableReference =
    node.type === "MemberExpression" || isVariableReference(node, sourceCode);
  if (!isMemberOrVariableReference) {
    return;
  }
  const factory = effectModuleOperation(node, sourceCode, "Context");
  const isServiceFactory =
    factory !== undefined && RULE_REGISTRY.uncalledMembers.serviceFactories.has(factory);
  return isServiceFactory ? factory : undefined;
};
