import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const everyVariableIsConst = Task.make({
  name: "no-let reports every let, for...of and for...in headers included, leaves the let that starts a for statement to no-while, and names the bindings it declares without their types",
  run: checkRuleOutput("everyVariableIsConst", [
    {
      rule: "no-let",
      valid: [
        "const total = 1;",
        "for (const item of items) {}",
        "for (const [index, item] of items.entries()) {}",
        "for (const key in record) {}",
        "for (let index = 0; index < 3; index += 1) {}",
      ],
      invalid: [
        withExpectedDiagnostics("let total = 0;", "let declares total, which can be reassigned"),
        withExpectedDiagnostics(
          "let first = 1, second = 2;",
          "let declares first, second, which can be reassigned",
        ),
        withExpectedDiagnostics(
          "for (let item of items) {}",
          "let declares item, which can be reassigned",
        ),
        withExpectedDiagnostics(
          "let { size, ...rest } = box;",
          "let declares size, rest, which can be reassigned",
        ),
        withExpectedDiagnostics(
          "let count: number = 0, [first = 1, , ...others]: Array<number> = [];",
          "let declares count, first, others, which can be reassigned",
        ),
      ],
    },
  ]),
});

export const mutableRefIsBanned = Task.make({
  name: "no-mutable-ref reports MutableRef from effect however it is imported, and leaves Ref, types and local names alone",
  run: checkRuleOutput("mutableRefIsBanned", [
    {
      rule: "no-mutable-ref",
      valid: [
        'import { Ref } from "effect"; const counter = Ref.make(0);',
        'import type { MutableRef } from "effect"; type Counter = MutableRef.MutableRef<number>;',
        "const MutableRef = { make: (value: number) => value }; MutableRef.make(0);",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { MutableRef } from "effect"; const counter = MutableRef.make(0);',
          "MutableRef.make keeps a reassignable value in a synchronous box",
        ),
        withExpectedDiagnostics(
          'import * as MutableRef from "effect/MutableRef"; MutableRef.set(counter, 1);',
          "MutableRef.set keeps a reassignable value in a synchronous box",
        ),
        withExpectedDiagnostics(
          'import { make } from "effect/MutableRef"; make(0);',
          "MutableRef.make keeps a reassignable value in a synchronous box",
        ),
      ],
    },
  ]),
});
