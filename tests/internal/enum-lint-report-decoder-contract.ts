import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { tsgolintRuleMessages } from "../../src/lib/tasks/lib/lint-with-oxlint/internal/read-tsgolint-rule-messages.ts";

export const refusesATruncatedEnumReport = Task.make({
  name: "a truncated enum backend report fails instead of silently dropping its findings",
  run: Effect.sync(() => {
    const header = Buffer.from([1, 0, 0, 0, 1]);
    expect(() => tsgolintRuleMessages(header)).toThrow("truncated message body");
  }),
});

export const namesMalformedEnumReports = Task.make({
  name: "malformed enum backend errors and diagnostics fail with EnumLintFailed",
  run: Effect.sync(() => {
    const body = Buffer.from("{}");
    for (const kind of [0, 1]) {
      const header = Buffer.from([0, 0, 0, 0, kind]);
      header.writeUInt32LE(body.length, 0);
      expect(() => tsgolintRuleMessages(Buffer.concat([header, body]))).toThrow(
        RULE_REGISTRY.enumAssignments.EnumLintFailed,
      );
    }
  }),
});
