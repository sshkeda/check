import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const dynamicImports = Task.make({
  name: "dynamic imports are rejected while static imports pass, and a literal import() of a Node built-in Effect replaces is left to the rule that bans that module in every file",
  run: checkRuleOutput("dynamicImports", [
    {
      rule: "no-dynamic-import",
      valid: [
        'import { Effect } from "effect";',
        'export { Effect } from "effect";',
        'const loaded = import("node:path");',
      ],
      invalid: [
        withExpectedDiagnostics(
          'const loaded = await import("effect");',
          "dynamic import() is banned",
        ),
        withExpectedDiagnostics(
          "const load = (specifier) => import(specifier);",
          "dynamic import() is banned",
        ),
      ],
    },
  ]),
});

export const allowsExplicitUntimedAtomicsWaits = Task.make({
  name: "Atomics waits with explicit undefined or Infinity timeouts pass, while finite and shadowed timeouts are rejected",
  run: checkRuleOutput("allowsExplicitUntimedAtomicsWaits", [
    {
      rule: "no-clock-reads-and-sleeps",
      valid: [
        "Atomics.wait(cells, 0, 0, undefined);",
        "Atomics.wait(cells, 0, 0, Infinity);",
        "Atomics.waitAsync(cells, 0, 0, undefined);",
        "Atomics.waitAsync(cells, 0, 0, Infinity);",
      ],
      invalid: [
        withExpectedDiagnostics(
          "Atomics.waitAsync(cells, 0, 0, 0);",
          "Atomics.waitAsync with a timeout sleeps",
        ),
        withExpectedDiagnostics(
          "Atomics.waitAsync(cells, 0, 0, timeout);",
          "Atomics.waitAsync with a timeout sleeps",
        ),
        withExpectedDiagnostics(
          "function wait(Infinity) { return Atomics.waitAsync(cells, 0, 0, Infinity); }",
          "Atomics.waitAsync with a timeout sleeps",
        ),
        withExpectedDiagnostics(
          "function wait(undefined) { return Atomics.waitAsync(cells, 0, 0, undefined); }",
          "Atomics.waitAsync with a timeout sleeps",
        ),
      ],
    },
  ]),
});

export const forgetsReassignedDateTimeFormatters = Task.make({
  name: "a reassigned formatter is not classified by its old Intl.DateTimeFormat initializer",
  run: checkRuleOutput("forgetsReassignedDateTimeFormatters", [
    {
      rule: "no-clock-reads-and-sleeps",
      valid: [
        'let formatter: Pick<Intl.DateTimeFormat, "format"> = new Intl.DateTimeFormat(); formatter = { format: () => "fixed" }; formatter.format();',
        'let formatter: Pick<Intl.DateTimeFormat, "formatToParts"> = Intl.DateTimeFormat(); formatter = { formatToParts: () => [] }; formatter.formatToParts();',
      ],
      invalid: [
        withExpectedDiagnostics(
          "let formatter = new Intl.DateTimeFormat(); formatter.format();",
          "format() of Intl.DateTimeFormat without a date formats the current time",
        ),
        withExpectedDiagnostics(
          "const formatter = Intl.DateTimeFormat(); formatter.formatToParts();",
          "formatToParts() of Intl.DateTimeFormat without a date formats the current time",
        ),
      ],
    },
  ]),
});

export const clockPropertiesRespectTheirBindings = Task.make({
  name: "clock properties refer to global or imported runtime objects, while local objects and parameters pass",
  run: checkRuleOutput("clockPropertiesRespectTheirBindings", [
    {
      rule: "no-clock-reads-and-sleeps",
      valid: [
        "function read(process) { return process.uptime(); }",
        "function read(Bun) { return Bun.nanoseconds(); }",
        'import process from "other"; process.uptime();',
        'import Bun from "other"; Bun.nanoseconds();',
        "const process = { uptime: () => 1 }; const { uptime } = process; uptime();",
        "function read(Temporal) { return Temporal.Now.instant(); }",
      ],
      invalid: [
        withExpectedDiagnostics("process.uptime();", "process.uptime is banned"),
        withExpectedDiagnostics("const read = process.hrtime.bigint;", "process.hrtime is banned"),
        withExpectedDiagnostics("const read = Bun.nanoseconds;", "Bun.nanoseconds is banned"),
        withExpectedDiagnostics(
          'import runtime from "node:process"; runtime.uptime();',
          "process.uptime is banned",
        ),
        withExpectedDiagnostics(
          'import * as runtime from "bun"; runtime.nanoseconds();',
          "Bun.nanoseconds is banned",
        ),
        withExpectedDiagnostics(
          "const { uptime } = process; uptime();",
          "process.uptime is banned",
        ),
        withExpectedDiagnostics(
          "let read; ({ nanoseconds: read } = Bun);",
          "Bun.nanoseconds is banned",
        ),
        withExpectedDiagnostics("Temporal.Now.instant();", "Temporal.Now is banned"),
        withExpectedDiagnostics(
          "const { Now } = Temporal; Now.plainDateISO();",
          "Temporal.Now is banned",
        ),
      ],
    },
  ]),
});

export const clockReadsAndSleeps = Task.make({
  name: "the Date constructor, DateTime's unsafe clock reads, Intl.DateTimeFormat without a date, Atomics waits with a timeout and Effect timeouts on Effect.never are rejected, while shadowed names, given dates, untimed waits and timeouts on real work pass",
  run: checkRuleOutput("clockReadsAndSleeps", [
    {
      rule: "no-clock-reads-and-sleeps",
      valid: [
        "const Date = (value) => value; Date(1);",
        "function format(Date) { return Date(); }",
        "class Date {} const made = new Date();",
        "const parsed = new Date(1700000000000);",
        "Schema.Date;",
        'import { DateTime } from "effect"; DateTime.now;',
        'import { DateTime } from "other"; DateTime.nowUnsafe();',
        'new Intl.DateTimeFormat("en-US").format(given);',
        'const formatter = new Intl.DateTimeFormat("en-US"); formatter.formatToParts(given);',
        'new Intl.NumberFormat("en-US").format();',
        "Atomics.wait(cells, 0, 0);",
        "const Atomics = { wait: (...values) => values }; Atomics.wait(cells, 0, 0, 1000);",
        'import { Effect } from "effect"; work.pipe(Effect.timeoutOption("1 second"));',
        'import { Effect } from "effect"; Effect.timeout(work, "1 second");',
        'import { Effect } from "effect"; Effect.never.pipe(Effect.onInterrupt(cleanUp));',
        'import { Effect } from "effect"; Effect.never.pipe(Effect.raceFirst(work), Effect.timeoutOption("1 second"));',
        'import { Effect } from "effect"; Effect.never.pipe(Effect.raceFirst(work)).pipe(Effect.timeout("1 second"));',
      ],
      invalid: [
        withExpectedDiagnostics("const now = Date();", "calling the Date constructor is banned"),
        withExpectedDiagnostics(
          "const text = globalDate(Date());",
          "calling the Date constructor is banned",
        ),
        withExpectedDiagnostics("const now = new Date();", "new Date() reads the current time"),
        withExpectedDiagnostics(
          'import { DateTime } from "effect"; DateTime.nowUnsafe();',
          "DateTime.nowUnsafe reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'import { nowUnsafe } from "effect/DateTime"; nowUnsafe();',
          "DateTime.nowUnsafe reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'import * as DateTime from "effect/DateTime"; DateTime.isPastUnsafe(deadline);',
          "DateTime.isPastUnsafe reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'import { DateTime } from "effect"; const read = DateTime.isFutureUnsafe;',
          "DateTime.isFutureUnsafe reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'new Intl.DateTimeFormat("en-US").format();',
          "format() of Intl.DateTimeFormat without a date formats the current time",
        ),
        withExpectedDiagnostics(
          "Intl.DateTimeFormat().formatToParts();",
          "formatToParts() of Intl.DateTimeFormat without a date formats the current time",
        ),
        withExpectedDiagnostics(
          'const formatter = new Intl.DateTimeFormat("en-US"); formatter.format();',
          "format() of Intl.DateTimeFormat without a date formats the current time",
        ),
        withExpectedDiagnostics(
          "Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);",
          "Atomics.wait with a timeout sleeps",
        ),
        withExpectedDiagnostics(
          "Atomics.waitAsync(cells, 0, 0, 1000);",
          "Atomics.waitAsync with a timeout sleeps",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.never.pipe(Effect.timeoutOption("1 second"), Effect.asVoid);',
          "Effect.timeoutOption on Effect.never sleeps",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.timeout(Effect.never, "1 second");',
          "Effect.timeout on Effect.never sleeps",
        ),
        withExpectedDiagnostics(
          'import { Effect, pipe } from "effect"; pipe(Effect.never, Effect.timeoutOrElse({ duration: "1 second", orElse: () => Effect.void }));',
          "Effect.timeoutOrElse on Effect.never sleeps",
        ),
        withExpectedDiagnostics(
          'import { never, timeoutOption } from "effect/Effect"; never.pipe(timeoutOption("1 second"));',
          "Effect.timeoutOption on Effect.never sleeps",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.never.pipe(Effect.onInterrupt(cleanUp)).pipe(Effect.timeoutOption("1 second"));',
          "Effect.timeoutOption on Effect.never sleeps",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.never.pipe(Effect.onInterrupt(cleanUp), Effect.timeout("1 second"));',
          "Effect.timeout on Effect.never sleeps",
        ),
      ],
    },
  ]),
});

export const cronStepsFromTheCurrentTime = Task.make({
  name: "Cron.next, Cron.prev and Cron.sequence without a start time are rejected, while given start times, spread arguments and other modules pass",
  run: checkRuleOutput("cronStepsFromTheCurrentTime", [
    {
      rule: "no-clock-reads-and-sleeps",
      valid: [
        'import { Cron } from "effect"; Cron.next(cron, start);',
        'import { prev } from "effect/Cron"; prev(cron, start);',
        'import { Cron } from "effect"; Cron.sequence(cron, start);',
        'import { Cron } from "effect"; Cron.next(...steps);',
        'import { Cron } from "other"; Cron.next(cron);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Cron } from "effect"; Cron.next(cron);',
          "Cron.next reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'import { prev } from "effect/Cron"; prev(cron);',
          "Cron.prev reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'import { Cron } from "effect"; Cron.next(cron, undefined);',
          "Cron.next reads the current time outside Effect Clock",
        ),
        withExpectedDiagnostics(
          'import * as Cron from "effect/Cron"; Cron.sequence(cron);',
          "Cron.sequence reads the current time outside Effect Clock",
        ),
      ],
    },
  ]),
});

export const clockServiceSleeps = Task.make({
  name: "sleeping through the Clock service yielded from Clock.Clock or passed to clockWith is rejected, while its other members, other objects and reassigned bindings pass",
  run: checkRuleOutput("clockServiceSleeps", [
    {
      rule: "no-clock-reads-and-sleeps",
      valid: [
        'import { Clock, Effect } from "effect"; Effect.gen(function* () { const clock = yield* Clock.Clock; return clock.currentTimeMillis; });',
        'import { Effect } from "effect"; Effect.gen(function* () { const clock = yield* other; yield* clock.sleep("1 second"); });',
        'import { Effect } from "effect"; Effect.map(other, (clock) => clock.sleep("1 second"));',
        'import { Effect } from "effect"; Effect.map(other, ({ sleep }) => sleep("1 second"));',
        'import { Effect } from "effect"; Effect.clockWith(({ currentTimeMillis }) => currentTimeMillis);',
        'import { Clock, Effect } from "effect"; Effect.gen(function* () { let clock = yield* Clock.Clock; clock = other; yield* clock.sleep("1 second"); });',
        'import { Clock } from "other"; function* run() { const clock = yield* Clock.Clock; yield* clock.sleep("1 second"); }',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Clock, Effect } from "effect"; Effect.gen(function* () { const clock = yield* Clock.Clock; yield* clock.sleep("1 second"); });',
          "Clock.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import { Clock, Effect } from "effect"; Effect.gen(function* () { const { sleep } = yield* Clock.Clock; yield* sleep("1 second"); });',
          "Clock.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import { Clock, Effect } from "effect"; Effect.gen(function* () { yield* (yield* Clock.Clock).sleep("1 second"); });',
          "Clock.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.clockWith((clock) => clock.sleep("1 second"));',
          "Clock.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import * as Clock from "effect/Clock"; Clock.clockWith(function (clock) { return clock.sleep("1 second"); });',
          "Clock.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.clockWith(({ sleep }) => sleep("1 second"));',
          "Clock.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import * as Clock from "effect/Clock"; Clock.clockWith(function ({ sleep: wait }) { return wait("1 second"); });',
          "Clock.sleep is banned",
        ),
      ],
    },
  ]),
});
