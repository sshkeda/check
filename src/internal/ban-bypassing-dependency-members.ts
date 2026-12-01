import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import { Schema } from "effect";

import { CONSOLE_REPLACED, RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { CONSOLE } from "../shared/bans-each-permission-lifts.ts";
import { decodeRuleOptions, ruleOptionsJsonSchema } from "./describe-and-decode-rule-options.ts";
import { typedLintEvidenceFor } from "./read-typed-lint-evidence.ts";
import {
  isGlobalObjectReference,
  memberNameOrConstantKey,
} from "./resolve-references-for-permission-bans.ts";
import {
  constantValue,
  isGlobalReference,
  unwrappedExpression,
} from "./resolve-what-an-expression-imports.ts";

const { meta, consoleMethods, terminalStreams } = RULE_REGISTRY.dependencyMembers;

const CONSOLE_OPTIONS = Schema.Struct({
  console: Schema.optionalKey(Schema.Literal(CONSOLE_REPLACED)),
});

export const noDependencyMemberBypass = defineRule({
  meta: { ...meta, schema: ruleOptionsJsonSchema(CONSOLE_OPTIONS) },
  create(context) {
    const members = typedLintEvidenceFor(context)?.dependencyMembers ?? [];
    if (members.length === 0) {
      return {};
    }
    const { sourceCode } = context;
    const replacementsAllowed =
      decodeRuleOptions(CONSOLE_OPTIONS, context.options)?.console === CONSOLE_REPLACED;
    const evidence = Map.groupBy(members, ([start, end]) => `${start}:${end}`);
    const isReportedAsATerminalWrite = (receiver: ESTree.Node) => {
      const stream = unwrappedExpression(receiver);
      if (stream.type !== "MemberExpression") {
        return false;
      }
      const name = memberNameOrConstantKey(stream, sourceCode);
      return (
        name !== undefined &&
        terminalStreams.names.has(name) &&
        isGlobalObjectReference(stream.object, sourceCode, terminalStreams.globalObject)
      );
    };
    return {
      MemberExpression(node) {
        for (const [, , member, kind] of evidence.get(node.range.join(":")) ?? []) {
          const isTerminalStream = kind === "terminalStreamReplacement";
          const isLeftToTerminalWrites =
            isTerminalStream && isReportedAsATerminalWrite(node.object);
          if (isLeftToTerminalWrites) {
            continue;
          }
          const messageId = isTerminalStream ? "replacement" : kind;
          const isGrantedReplacement =
            messageId === "replacement" &&
            replacementsAllowed &&
            consoleMethods.has(member) &&
            isGlobalReference(constantValue(node.object, sourceCode), sourceCode, CONSOLE);
          if (!isGrantedReplacement) {
            context.report({ node, messageId, data: { member } });
          }
        }
      },
    };
  },
});
