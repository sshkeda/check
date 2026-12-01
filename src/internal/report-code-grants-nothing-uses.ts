import type { Context, CreateRule, Rule } from "@oxlint/plugins";
import { Schema } from "effect";

import { CODE_GRANTS, grantReplayFor, RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { decodeRuleOptions, ruleOptionsJsonSchema } from "./describe-and-decode-rule-options.ts";
import { isEditedAfterTypeScriptReadIt } from "./read-typed-lint-evidence.ts";
import { mergedVisitors } from "./visit-uses-matching-permission-bans.ts";

const { meta, insideTestsOption } = RULE_REGISTRY.unusedCodeGrants;

const UNUSED_CODE_GRANT_OPTIONS = Schema.Struct({
  permissions: Schema.optionalKey(Schema.Array(Schema.Literals(CODE_GRANTS))),
  testHome: Schema.optionalKey(Schema.Literal(insideTestsOption)),
});

export const unusedCodeGrantRule = (
  ruleForGrant: (id: string) => Pick<Rule, "create"> | undefined,
) =>
  ({
    meta: {
      ...meta,
      schema: ruleOptionsJsonSchema(UNUSED_CODE_GRANT_OPTIONS),
    },
    create(context) {
      if (isEditedAfterTypeScriptReadIt(context)) {
        return {};
      }
      const { sourceCode } = context;
      const options = decodeRuleOptions(UNUSED_CODE_GRANT_OPTIONS, context.options);
      const kind = options?.testHome === insideTestsOption ? "test" : "other";
      const runUnder = (id: string, ruleOptions: Context["options"]) => {
        const rule = ruleForGrant(id);
        if (rule?.create === undefined) {
          return [];
        }
        const reported = new Set<unknown>();
        const visitor = rule.create({
          ...context,
          physicalFilename: context.physicalFilename,
          sourceCode,
          options: ruleOptions,
          report: (diagnostic) => {
            reported.add(diagnostic.node ?? diagnostic);
          },
        });
        return [{ visitor, reported }];
      };
      const watched = (options?.permissions ?? []).map((permission) => {
        const changed = grantReplayFor(permission, kind);
        return {
          permission,
          withoutTheGrant: changed
            .filter(({ runsWithoutGrant }) => runsWithoutGrant)
            .flatMap(({ id }) => runUnder(id, [])),
          withTheGrant: changed.flatMap(({ id, withGrant }) =>
            withGrant === "off" ? [] : runUnder(id, [withGrant[1]]),
          ),
        };
      });
      const isUsed = ({ withoutTheGrant, withTheGrant }: (typeof watched)[number]) => {
        const stillReported = new Set(withTheGrant.flatMap(({ reported }) => [...reported]));
        return withoutTheGrant.some(({ reported }) =>
          [...reported].some((node) => !stillReported.has(node)),
        );
      };
      return mergedVisitors([
        ...watched.flatMap(({ withoutTheGrant, withTheGrant }) =>
          [...withoutTheGrant, ...withTheGrant].map(({ visitor }) => visitor),
        ),
        {
          "Program:exit"(node) {
            for (const grant of watched) {
              if (!isUsed(grant)) {
                context.report({
                  node,
                  messageId: "unusedGrant",
                  data: { permission: grant.permission },
                });
              }
            }
          },
        },
      ]);
    },
  }) satisfies CreateRule;
