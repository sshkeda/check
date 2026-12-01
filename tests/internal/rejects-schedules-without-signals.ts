import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const rejectsEveryScheduleUsage = Task.make({
  name: "no-schedules rejects every timed Schedule usage and scheduled retries outside files allowed pollsWithADeadline, and allows a count-only Schedule.recurs(n)",
  run: checkRuleOutput("rejectsEveryScheduleUsage", [
    {
      rule: "no-schedules",
      valid: [
        'import { Effect } from "effect"; Effect.retry(work, { times: 3 });',
        'import { Schedule } from "effect"; Schedule.recurs(3);',
        'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.recurs(3));',
        'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.recurs(3)));',
        'import { recurs } from "effect/Schedule"; recurs(3);',
        'import { Schedule } from "effect"; Schedule.recurs(3).pipe(Schedule.map((count) => count + 1));',
        'import { Schedule } from "effect"; Schedule.map(Schedule.recurs(3), (count) => count + 1);',
        'import { pipe, Schedule } from "effect"; pipe(Schedule.recurs(3), Schedule.map((count) => count + 1));',
        'import { Schedule } from "effect"; Schedule.recurs(3).pipe(Schedule.map(String), Schedule.map(Number));',
        'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.map(Schedule.recurs(3), String));',
        'import { Schedule } from "other"; Schedule.spaced("1 second");',
        'import { Effect } from "effect"; function make(Schedule) { return Schedule.spaced("1 second"); }',
        'import type { Schedule } from "effect"; type Policy = Schedule.Schedule<number>;',
        "const Schedule = { spaced: () => 1 }; Schedule.spaced();",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; Schedule.spaced("1 second");',
          "Schedule.spaced polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; Schedule.fixed("1 second");',
          "Schedule.fixed polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; Schedule.exponential("10 millis");',
          "Schedule.exponential polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; const forever = Schedule.recurs;',
          "Schedule.recurs polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; Schedule.recurs(3).pipe(Schedule.addDelay(() => "1 second"));',
          "Schedule.addDelay polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; Schedule.recurs(3).pipe(Schedule.map(String), Schedule.addDelay(() => "1 second"));',
          "Schedule.addDelay polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { pipe, Schedule } from "effect"; pipe(Schedule.recurs(3), Schedule.map(String), Schedule.addDelay(() => "1 second"));',
          "Schedule.addDelay polls on a timer",
        ),
        withExpectedDiagnostics(
          'import * as Schedule from "effect/Schedule"; Schedule.forever;',
          "Schedule.forever polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { spaced } from "effect/Schedule"; spaced("1 second");',
          "Schedule.spaced polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule as Policy } from "effect"; Policy.spaced("1 second");',
          "Schedule.spaced polls on a timer",
        ),
        withExpectedDiagnostics(
          'import * as Library from "effect"; Library.Schedule.spaced("1 second");',
          "Schedule.spaced polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; const { spaced } = Schedule;',
          "Schedule polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.repeat(($) => $.spaced("1 second")));',
          "Effect.repeat with a schedule polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.recurs(3).pipe(Schedule.addDelay(() => "1 second")));',
          "Schedule.addDelay retries on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.spaced("1 second")).pipe(Effect.timeout("30 seconds"));',
          "Schedule.spaced retries on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.exponential("1 second")).pipe(Effect.timeout("30 seconds"));',
          "Schedule.exponential retries on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.exponential("1 second")), Effect.timeout("30 seconds"));',
          "Schedule.exponential polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.exponential("1 second").pipe(Schedule.jittered)), Effect.timeout("30 seconds"));',
          "Schedule.exponential retries on a timer",
          "Schedule.jittered retries on a timer",
        ),
        withExpectedDiagnostics(
          'import { pipe, Schedule } from "effect"; pipe(Schedule.recurs(3), Schedule.addDelay(() => "1 second"), Schedule.map(String));',
          "Schedule.addDelay polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; Schedule.spaced("1 second").pipe(Schedule.map(String));',
          "Schedule.spaced polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; const policy = Schedule.max([Schedule.identity(), Schedule.spaced("3 minutes")]).pipe(Schedule.setInputType(), Schedule.while(() => Effect.succeed(true)), Schedule.passthrough);',
          "Schedule.spaced polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.identity().pipe(Schedule.passthrough)));',
          "Schedule.identity polls on a timer",
        ),
        withExpectedDiagnostics(
          'import { Schedule } from "effect"; const first = Schedule.spaced("1 second").pipe(Schedule.passthrough); const second = Schedule.identity();',
          "Schedule.spaced polls on a timer",
          "Schedule.identity polls on a timer",
        ),
      ],
    },
  ]),
});

export const requiresDeadlinesInScheduleFiles = Task.make({
  name: "no-schedules in files allowed pollsWithADeadline accepts repeating or retrying with Schedule.spaced or a possibly jittered Schedule.exponential when a timeout bounds it",
  run: checkRuleOutput("requiresDeadlinesInScheduleFiles", [
    {
      rule: "no-schedules",
      valid: [
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat({ until, schedule: Schedule.spaced("50 millis") }), Effect.timeout("10 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeout(Effect.repeat(work, Schedule.spaced("1 second")), "30 seconds");',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.spaced("1 second"))).pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: recover }));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule, pipe } from "effect"; pipe(work, Effect.repeat(Schedule.spaced("1 second")), Effect.timeoutOption("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.gen(function* () { yield* work.pipe(Effect.repeat(Schedule.spaced("1 second"))); }).pipe(Effect.timeout("1 minute"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.spaced("1 second").pipe(Schedule.while(({ input }) => input.pending), Schedule.passthrough)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.spaced("1 second")).pipe(Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry({ times: 30, schedule: Schedule.spaced("1 second") }), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeout(Effect.retry(work, Schedule.spaced("1 second")), "30 seconds");',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retryOrElse(Schedule.spaced("1 second"), recover), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.retry(other, Schedule.spaced("1 second")).pipe(Effect.timeout("30 seconds")) });',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => other.pipe(Effect.retry(Schedule.spaced("1 second")), Effect.timeout("30 seconds")) }));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.timeout(Effect.repeat(other, Schedule.spaced("1 second")), "30 seconds") });',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => other.pipe(Effect.repeat(Schedule.spaced("1 second")), Effect.timeout("30 seconds")) }));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.exponential("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeout(Effect.retry(work, Schedule.exponential("1 second")), "30 seconds");',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry({ times: 30, schedule: Schedule.exponential("1 second") }), Effect.timeoutOption("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.exponential("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeout(Effect.repeat(work, Schedule.exponential("1 second")), "30 seconds");',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat({ until, schedule: Schedule.exponential("1 second") }), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.jittered(Schedule.exponential("1 second"))).pipe(Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.exponential("1 second").pipe(Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule, pipe } from "effect"; work.pipe(Effect.retry(pipe(Schedule.exponential("1 second"), Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Function, Schedule } from "effect"; work.pipe(Effect.repeat(Function.pipe(Schedule.exponential("1 second"), Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Function as Functions, Schedule } from "effect"; work.pipe(Effect.retry(Functions.pipe(Schedule.exponential("1 second"), Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; import * as Functions from "effect/Function"; work.pipe(Effect.repeat(Functions.pipe(Schedule.exponential("1 second"), Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import * as Library from "effect"; work.pipe(Library.Effect.retry(Library.Function.pipe(Library.Schedule.exponential("1 second"), Library.Schedule.jittered)), Library.Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule, pipe as through } from "effect"; work.pipe(Effect.repeat(through(Schedule.exponential("1 second"), Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; import { pipe as through } from "effect/Function"; work.pipe(Effect.retry(through(Schedule.exponential("1 second"), Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.jittered(Schedule.exponential("1 second").pipe(Schedule.jittered))), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect } from "effect"; import { exponential, jittered } from "effect/Schedule"; work.pipe(Effect.retry(exponential("1 second").pipe(jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.retry(other, Schedule.exponential("1 second")).pipe(Effect.timeout("30 seconds")) });',
          grant: { permissions: ["pollsWithADeadline"] },
        },
      ],
      invalid: [
        {
          code: 'import { Schedule } from "effect"; const policy = Schedule.spaced("1 second");',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.spaced("1 second")));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.retry(work, Schedule.spaced("1 second"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry({ times: 30, schedule: Schedule.spaced("1 second") }));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeout("30 seconds"), Effect.retry(Schedule.spaced("1 second")));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.retry(other, Schedule.spaced("1 second")) });',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => other.pipe(Effect.retry(Schedule.spaced("1 second"))) }));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.repeat(other, Schedule.spaced("1 second")) });',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => other.pipe(Effect.repeat(Schedule.spaced("1 second"))) }));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.spaced polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.exponential("1 second")));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.repeat(work, Schedule.exponential("1 second"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeout("30 seconds"), Effect.retry(Schedule.exponential("1 second")));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.retry(other, Schedule.exponential("1 second")) });',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => other.pipe(Effect.retry(Schedule.exponential("1 second"))) }));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.repeat(other, Schedule.exponential("1 second")) });',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => other.pipe(Effect.repeat(Schedule.exponential("1 second"))) }));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.exponential polls without a deadline"],
        },
        {
          code: 'import { Effect } from "effect"; work.pipe(Effect.retry(($) => $.spaced("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Effect.retry with a schedule is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.fixed("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.fixed is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.fibonacci("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.fibonacci is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.cron("* * * * *")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.cron is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.windowed("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.windowed is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.exponential("1 second").pipe(Schedule.addDelay(() => "1 second"))), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.addDelay is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.repeat(Schedule.jittered(Schedule.spaced("1 second"))), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.jittered is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.spaced("1 second").pipe(Schedule.jittered)), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Schedule.jittered is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect } from "effect"; work.pipe(Effect.repeat(($) => $.spaced("1 second")), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: ["Effect.repeat with a schedule is a timed schedule no file may use"],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.exponential("1 second").pipe(Schedule.jittered)));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: [
            "Schedule.exponential polls without a deadline",
            "Schedule.jittered polls without a deadline",
          ],
        },
        {
          code: 'import { Effect, Schedule } from "effect"; work.pipe(Effect.retry(Schedule.jittered(Schedule.fixed("1 second"))), Effect.timeout("30 seconds"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: [
            "Schedule.jittered is a timed schedule no file may use",
            "Schedule.fixed is a timed schedule no file may use",
          ],
        },
      ],
    },
  ]),
});
