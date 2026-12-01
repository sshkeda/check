import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const whileLoopsAreBanned = Task.make({
  name: "no-while reports while, do...while and every for statement, and leaves for...of, for...in, for await...of and loops inside template strings alone",
  run: checkRuleOutput("whileLoopsAreBanned", [
    {
      rule: "no-while",
      valid: [
        "for (const item of items) {}",
        "for (const key in record) {}",
        "async function run() { for await (const item of items) {} }",
        "const source = `while (true) {} do {} while (true); for (;;) {}`;",
      ],
      invalid: [
        withExpectedDiagnostics(
          "while (pending.length > 0) {}",
          "while loops on a condition or counter that outside state must change",
        ),
        withExpectedDiagnostics(
          "do {} while (pending.length > 0);",
          "do...while loops on a condition or counter that outside state must change",
        ),
        withExpectedDiagnostics(
          "for (;;) {}",
          "for loops on a condition or counter that outside state must change",
        ),
        withExpectedDiagnostics(
          "for (const start = 0; ; ) {}",
          "for loops on a condition or counter that outside state must change",
        ),
        withExpectedDiagnostics(
          "for (; pending.length > 0; ) {}",
          "for loops on a condition or counter that outside state must change",
        ),
        withExpectedDiagnostics(
          "for (;true;) {}",
          "for loops on a condition or counter that outside state must change",
        ),
        withExpectedDiagnostics(
          "for (const index = 0; index < 3; ) {}",
          "for loops on a condition or counter that outside state must change",
        ),
      ],
    },
  ]),
});
