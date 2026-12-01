import { Task } from "@sshkeda/task";

import { checkRuleOutput } from "../shared/check-rule-output.ts";

export const testsBoundOnlyByTheirTask = Task.make({
  name: "no-test-timeouts refuses every Effect timeout and timed Schedule however they are imported, and leaves count-bounded retries, TestClock and AbortSignal.timeout, which no-clock-reads-and-sleeps refuses in every file, alone",
  run: checkRuleOutput("testsBoundOnlyByTheirTask", [
    {
      rule: "no-test-timeouts",
      valid: [
        {
          code: 'import { Effect } from "effect"; Effect.retry(work, { times: 3 });',
          filename: "tests/sample.ts",
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.recurs(3));',
          filename: "tests/sample.ts",
        },
        {
          code: 'import { Effect } from "effect"; Effect.repeat(work, { until: (done) => done });',
          filename: "tests/sample.ts",
        },
        {
          code: 'import { Effect } from "effect"; import { TestClock } from "effect/testing"; Effect.gen(function* () { yield* TestClock.adjust("1 minute"); });',
          filename: "tests/sample.ts",
        },
        {
          code: 'import { Effect } from "other"; Effect.timeout(work, "1 second");',
          filename: "tests/sample.ts",
        },
        {
          code: 'import { Effect } from "effect"; Effect.timed(work);',
          filename: "tests/sample.ts",
        },
        { code: "AbortSignal.timeout(1000);", filename: "tests/sample.ts" },
        { code: "new AbortController().signal;", filename: "tests/sample.ts" },
      ],
      invalid: [
        {
          code: 'import { Effect } from "effect"; Effect.timeout(work, "1 second");',
          filename: "tests/sample.ts",
          errors: ["Effect.timeout sets a deadline inside a test"],
        },
        {
          code: 'import { Effect } from "effect"; work.pipe(Effect.timeoutOption("1 second"));',
          filename: "tests/sample.ts",
          errors: ["Effect.timeoutOption sets a deadline inside a test"],
        },
        {
          code: 'import { Effect } from "effect"; Effect.timeoutOrElse(work, { duration: "1 second", orElse: recover });',
          filename: "tests/sample.ts",
          errors: ["Effect.timeoutOrElse sets a deadline inside a test"],
        },
        {
          code: 'import * as Effect from "effect/Effect"; Effect.timeout(work, "1 second");',
          filename: "tests/sample.ts",
          errors: ["Effect.timeout sets a deadline inside a test"],
        },
        {
          code: 'import { timeout } from "effect/Effect"; timeout(work, "1 second");',
          filename: "tests/sample.ts",
          errors: ["Effect.timeout sets a deadline inside a test"],
        },
        {
          code: 'import { Effect as Effectful } from "effect"; Effectful.timeout(work, "1 second");',
          filename: "tests/sample.ts",
          errors: ["Effect.timeout sets a deadline inside a test"],
        },
        {
          code: 'import { Schedule } from "effect"; Schedule.spaced("1 second");',
          filename: "tests/sample.ts",
          errors: ["Schedule.spaced polls on a timer"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.repeat(work, Schedule.fixed("1 second"));',
          filename: "tests/sample.ts",
          errors: ["Schedule.fixed polls on a timer"],
        },
      ],
    },
  ]),
});
