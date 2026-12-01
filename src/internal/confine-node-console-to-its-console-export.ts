import type { Context, CreateRule, ESTree, Visitor } from "@oxlint/plugins";
import { Schema } from "effect";

import {
  CONSOLE_EXPORT,
  CONSOLE_REPLACED,
  NODE_CONSOLE,
  RULE_REGISTRY,
} from "../lib/rule-registry/index.ts";
import { CONSOLE, equivalentModuleSpecifiers } from "../shared/bans-each-permission-lifts.ts";
import { decodeRuleOptions, ruleOptionsJsonSchema } from "./describe-and-decode-rule-options.ts";
import {
  importsOnlyTypes,
  isGlobalReference,
  memberName,
  moduleExportName,
  staticKeyName,
} from "./resolve-what-an-expression-imports.ts";

const NODE_CONSOLE_SPECIFIERS: ReadonlySet<string> = new Set(
  equivalentModuleSpecifiers(NODE_CONSOLE),
);

const NODE_CONSOLE_OPTIONS = Schema.Struct({
  console: Schema.optionalKey(Schema.Literal(CONSOLE_REPLACED)),
});

const isTheConsoleExport = (specifier: ESTree.ImportDeclaration["specifiers"][number]) =>
  specifier.type === "ImportSpecifier" && moduleExportName(specifier.imported) === CONSOLE_EXPORT;

export const noNodeConsole = {
  meta: {
    type: "problem",
    messages: RULE_REGISTRY.nodeConsole.messages,
    schema: ruleOptionsJsonSchema(NODE_CONSOLE_OPTIONS),
  },
  create(context: Pick<Context, "options" | "report" | "sourceCode">) {
    const isGranted =
      decodeRuleOptions(NODE_CONSOLE_OPTIONS, context.options)?.console === CONSOLE_REPLACED;
    const report = (source: ESTree.Node, module: string, isTheConsoleOnly: boolean) => {
      if (!isTheConsoleOnly) {
        context.report({ node: source, messageId: "forbiddenForm", data: { module } });
        return;
      }
      if (!isGranted) {
        context.report({ node: source, messageId: "outsideTheGrant", data: { module } });
      }
    };
    return {
      ImportDeclaration(node: ESTree.ImportDeclaration) {
        const isNodeConsoleWithValues =
          NODE_CONSOLE_SPECIFIERS.has(node.source.value) &&
          !importsOnlyTypes(node, context.sourceCode);
        if (!isNodeConsoleWithValues) {
          return;
        }
        const valueSpecifiers = node.specifiers.filter(
          (specifier) => specifier.type !== "ImportSpecifier" || specifier.importKind !== "type",
        );
        report(
          node.source,
          node.source.value,
          valueSpecifiers.length > 0 &&
            valueSpecifiers.every((specifier) => isTheConsoleExport(specifier)),
        );
      },
      ImportExpression(node: ESTree.ImportExpression) {
        const module = staticKeyName(node.source);
        const loadsNodeConsole = module !== undefined && NODE_CONSOLE_SPECIFIERS.has(module);
        if (loadsNodeConsole) {
          report(node.source, module, false);
        }
      },
    };
  },
} satisfies CreateRule;

const NO_CONSOLE_OPTIONS = Schema.Struct({
  allow: Schema.optionalKey(Schema.Array(Schema.String)),
});

export const consoleMembersNoConsoleReports = {
  create(context: Pick<Context, "options" | "report" | "sourceCode">) {
    const allowed = new Set(decodeRuleOptions(NO_CONSOLE_OPTIONS, context.options)?.allow);
    return {
      MemberExpression(node) {
        const name = memberName(node);
        const isReported =
          isGlobalReference(node.object, context.sourceCode, CONSOLE) &&
          (name === undefined || !allowed.has(name));
        if (isReported) {
          context.report({ node, message: name ?? CONSOLE });
        }
      },
    } satisfies Visitor;
  },
};
