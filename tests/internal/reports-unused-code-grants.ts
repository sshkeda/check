import { Task } from "@sshkeda/task";

import { checkRuleOutput } from "../shared/check-rule-output.ts";

export const codeGrantsNothingUsesAreReported = Task.make({
  name: "no-unused-code-grants reports each granted handlesEveryFailure, waitsOnTimers, pollsWithADeadline, usesAbbreviations, trustsUnverifiedTypes or replacesTheConsole once when no rule it lifts or relaxes would report anything in the file, counting only rules that run where the file sits",
  run: checkRuleOutput("codeGrantsNothingUsesAreReported", [
    {
      rule: "no-unused-code-grants",
      valid: [
        'import { Clock, Effect, Schedule, Schema } from "effect"; export const VALUE = 1;',
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const run = (work) => work.pipe(Effect.catch(() => Effect.void));',
          grant: { permissions: ["handlesEveryFailure"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const run = (a, b) => Effect.all([a, b], { mode: "result" });',
          grant: { permissions: ["handlesEveryFailure"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const run = (work) => work.pipe(Effect.catchTag("Missing", Effect.fail, () => Effect.void));',
          grant: { permissions: ["handlesEveryFailure"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const paused = Effect.sleep("1 second");',
          grant: { permissions: ["waitsOnTimers"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const paused = Effect.gen(function* () { const clock = yield* Clock.Clock; yield* clock.sleep("1 second"); });',
          grant: { permissions: ["waitsOnTimers"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const polled = (work) => work.pipe(Effect.repeat(Schedule.spaced("1 second")), Effect.timeout("1 minute"));',
          grant: { permissions: ["pollsWithADeadline"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const bounded = (work) => work.pipe(Effect.timeout("1 minute"));',
          filename: "tests/sample.ts",
          grant: { permissions: ["pollsWithADeadline"] },
        },
        { code: "export const args = [];", grant: { permissions: ["usesAbbreviations"] } },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const Port = Schema.declare((input): input is number => typeof input === "number");',
          grant: { permissions: ["trustsUnverifiedTypes"] },
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const paused = Effect.sleep("1 second"); export const args = [];',
          grant: { permissions: ["waitsOnTimers", "usesAbbreviations"] },
        },
        {
          code: "const original = console.warn; export const replace = () => { console.warn = original; };",
          grant: { permissions: ["replacesTheConsole"] },
        },
        {
          code: 'import { Console as Formatter } from "node:console"; export const formatter = (stream) => new Formatter(stream);',
          grant: { permissions: ["replacesTheConsole"] },
        },
      ],
      invalid: [
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const VALUE = 1;',
          grant: { permissions: ["handlesEveryFailure"] },
          errors: [
            "this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
          ],
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const VALUE = 1;',
          grant: { permissions: ["handlesEveryFailure", "waitsOnTimers", "usesAbbreviations"] },
          errors: [
            "this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
            "this file is granted usesAbbreviations, but uses nothing usesAbbreviations allows",
            "this file is granted waitsOnTimers, but uses nothing waitsOnTimers allows",
          ],
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const paused = Effect.sleep("1 second");',
          grant: { permissions: ["waitsOnTimers", "handlesEveryFailure"] },
          errors: [
            "this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
          ],
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const now = new Date();',
          grant: { permissions: ["waitsOnTimers"] },
          errors: ["this file is granted waitsOnTimers, but uses nothing waitsOnTimers allows"],
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const bounded = (work) => work.pipe(Effect.timeout("1 minute"));',
          grant: { permissions: ["pollsWithADeadline"] },
          errors: [
            "this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
          ],
        },
        {
          code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const polled = (work) => work.pipe(Effect.repeat(Schedule.spaced("1 second")));',
          filename: "tests/sample.ts",
          grant: { permissions: ["pollsWithADeadline"] },
          errors: [
            "this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
          ],
        },
        {
          code: "export const isOne = (value: number): value is 1 => value === 1;",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: [
            "this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows",
          ],
        },
        {
          code: "export const methods = Object.entries(console);",
          grant: { permissions: ["replacesTheConsole"] },
          errors: [
            "this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
          ],
        },
        {
          code: "export const stream = console._stdout;",
          grant: { permissions: ["replacesTheConsole"] },
          errors: [
            "this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
          ],
        },
        {
          code: 'export const stream = console["_stdout"];',
          grant: { permissions: ["replacesTheConsole"] },
          errors: [
            "this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
          ],
        },
        {
          code: 'import { Console, log } from "node:console"; export const formatter = (stream) => [new Console(stream), log];',
          grant: { permissions: ["replacesTheConsole"] },
          errors: [
            "this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
          ],
        },
        {
          code: 'import * as terminal from "node:console"; export const formatter = (stream) => new terminal.Console(stream);',
          grant: { permissions: ["replacesTheConsole"] },
          errors: [
            "this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
          ],
        },
      ],
    },
  ]),
});
