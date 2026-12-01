import type { Context, CreateRule, ESTree } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { effectModuleOperation, propertyKeyName } from "./resolve-what-an-expression-imports.ts";

const COLLECTING_OPERATION = "all";
const MODE = "mode";
const DEFAULT_MODE = "default";

const unsafeOptionsMessage = (options: ESTree.Node | undefined) => {
  if (options === undefined) {
    return;
  }
  if (options.type !== "ObjectExpression") {
    return "opaqueOptions";
  }
  const hasKeyItCannotName = options.properties.some(
    (property) => property.type === "SpreadElement" || propertyKeyName(property) === undefined,
  );
  if (hasKeyItCannotName) {
    return "opaqueOptions";
  }
  const mode = options.properties.find((property) => propertyKeyName(property) === MODE);
  if (mode?.type !== "Property") {
    return;
  }
  const isDefaultMode = mode.value.type === "Literal" && mode.value.value === DEFAULT_MODE;
  return isDefaultMode ? undefined : "results";
};

export const noFailuresAsResults = {
  meta: RULE_REGISTRY.failuresAsResults.meta,
  create(context: Pick<Context, "report" | "sourceCode">) {
    return {
      CallExpression(node) {
        const operation = effectModuleOperation(node.callee, context.sourceCode, "Effect");
        if (operation !== COLLECTING_OPERATION) {
          return;
        }
        const messageId = unsafeOptionsMessage(node.arguments[1]);
        if (messageId !== undefined) {
          context.report({ node: node.arguments[1] ?? node, messageId });
        }
      },
    };
  },
} satisfies CreateRule;
