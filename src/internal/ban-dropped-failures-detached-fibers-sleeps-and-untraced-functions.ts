import type { Context, CreateRule, ESTree } from "@oxlint/plugins";

import type { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { effectModuleOperation, moduleExportName } from "./resolve-what-an-expression-imports.ts";

const EFFECT_SUBPATH = "effect/";

export const effectOperationRule = (
  rule: (typeof RULE_REGISTRY.effectOperations)[keyof typeof RULE_REGISTRY.effectOperations],
) => {
  const operations: Readonly<Record<string, readonly string[]>> = rule.operations;
  const bannedOperations = new Map<string, ReadonlySet<string>>(
    Object.entries(operations).map(([moduleName, names]) => [moduleName, new Set(names)]),
  );
  return {
    meta: rule.meta,
    create(context: Pick<Context, "report" | "sourceCode">) {
      const report = (node: ESTree.Node, moduleName: string, operation: string | undefined) => {
        const isBanned =
          operation !== undefined && bannedOperations.get(moduleName)?.has(operation) === true;
        if (isBanned) {
          context.report({ node, messageId: "operation", data: { moduleName, operation } });
        }
      };
      return {
        MemberExpression(node) {
          for (const moduleName of bannedOperations.keys()) {
            report(node, moduleName, effectModuleOperation(node, context.sourceCode, moduleName));
          }
        },
        ImportDeclaration(node) {
          const moduleName = node.source.value.startsWith(EFFECT_SUBPATH)
            ? node.source.value.slice(EFFECT_SUBPATH.length)
            : undefined;
          const isValueImportOfABannedModule =
            node.importKind !== "type" &&
            moduleName !== undefined &&
            bannedOperations.has(moduleName);
          if (!isValueImportOfABannedModule) {
            return;
          }
          for (const specifier of node.specifiers) {
            const isValueSpecifier =
              specifier.type === "ImportSpecifier" && specifier.importKind !== "type";
            if (isValueSpecifier) {
              report(specifier, moduleName, moduleExportName(specifier.imported));
            }
          }
        },
      };
    },
  } satisfies CreateRule;
};
