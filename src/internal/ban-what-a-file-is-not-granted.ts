import type { Context, CreateRule, ESTree, Visitor } from "@oxlint/plugins";
import { Schema } from "effect";

import {
  BANS_NO_GRANT_LIFTS,
  bansNoGrantLifts,
  RULE_REGISTRY,
  UNUSED_GRANT_REPORTED,
  unusedGrantMessage,
} from "../lib/rule-registry/index.ts";
import { decodeRuleOptions, ruleOptionsJsonSchema } from "./describe-and-decode-rule-options.ts";
import { typedLintEvidenceFor } from "./read-typed-lint-evidence.ts";
import { passesOtherResultFailuresOn } from "./recognize-named-result-recovery.ts";
import {
  banVisitors,
  compiledBans,
  mergedVisitors,
} from "./visit-uses-matching-permission-bans.ts";

const BAN_OPTIONS = Schema.Struct({
  bans: Schema.optionalKey(Schema.Literals(["all", BANS_NO_GRANT_LIFTS])),
  unusedGrant: Schema.optionalKey(Schema.Literal(UNUSED_GRANT_REPORTED)),
});

export const permissionBanRule = (permission: keyof typeof RULE_REGISTRY.permissionBans) => {
  const entry = RULE_REGISTRY.permissionBans[permission];
  const { message } = entry;
  const liftedByAGrant = compiledBans(entry.bans);
  const liftedByNoGrant = compiledBans(bansNoGrantLifts(entry));
  const liftedByNoGrantBeyondTheGrantableImports = compiledBans(
    bansNoGrantLifts(entry).filter((ban) => ban.kind !== "created-require"),
  );
  const messageEvenWhenGranted =
    "bannedEvenWhenGranted" in entry ? entry.bannedEvenWhenGranted.message : message;

  return {
    meta: {
      type: "problem",
      messages: {
        banned: message,
        bannedEvenWhenGranted: messageEvenWhenGranted,
        unusedGrant: unusedGrantMessage(permission),
      },
      schema: ruleOptionsJsonSchema(BAN_OPTIONS),
    },
    create(context: Pick<Context, "options" | "physicalFilename" | "report" | "sourceCode">) {
      const options = decodeRuleOptions(BAN_OPTIONS, context.options);
      const isGranted = options?.bans === BANS_NO_GRANT_LIFTS;
      const reporterOf =
        (messageId: "banned" | "bannedEvenWhenGranted") => (node: ESTree.Node, usage: string) => {
          const isNamedResultRecovery =
            permission === "handlesEveryFailure" &&
            usage === "Result.getOrElse" &&
            passesOtherResultFailuresOn(node, context.sourceCode);
          if (!isNamedResultRecovery) {
            context.report({ node, messageId, data: { usage } });
          }
        };
      const grantedUsages = new Set<ESTree.Node>();
      const isUnusedGrantReported = isGranted && options.unusedGrant === UNUSED_GRANT_REPORTED;
      const declaredMembers = new Map(
        (typedLintEvidenceFor(context)?.bannedMembers ?? []).flatMap(
          ([rule, start, end, member]) =>
            rule === entry.id ? [[`${start}:${end}`, member] as const] : [],
        ),
      );
      return mergedVisitors([
        ...(isGranted
          ? []
          : [banVisitors(context, liftedByAGrant, reporterOf("banned"), declaredMembers)]),
        banVisitors(
          context,
          isGranted ? liftedByNoGrant : liftedByNoGrantBeyondTheGrantableImports,
          reporterOf("bannedEvenWhenGranted"),
        ),
        ...(isUnusedGrantReported
          ? [
              banVisitors(
                context,
                liftedByAGrant,
                (node) => {
                  grantedUsages.add(node);
                },
                declaredMembers,
              ),
              {
                "Program:exit"(node) {
                  if (grantedUsages.size === 0) {
                    context.report({ node, messageId: "unusedGrant" });
                  }
                },
              } satisfies Visitor,
            ]
          : []),
      ]);
    },
  } satisfies CreateRule;
};
