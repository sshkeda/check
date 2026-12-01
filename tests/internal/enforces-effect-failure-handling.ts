import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const unsafeOperations = Task.make({
  name: "Effect failure, fiber, tracing and sleeping restrictions are separate rules that follow imports and respect shadowing",
  run: checkRuleOutput("unsafeOperations", [
    {
      rule: "no-dropped-failures",
      valid: [
        'import { Effect } from "effect"; Effect.catchTag("Failure", recover);',
        'import { Effect } from "other"; Effect.orDie(work);',
        'import { Effect } from "effect"; function test(Effect) { Effect.ignore(work); }',
        'import { orDie } from "other";',
        'import { Effect } from "effect"; Effect.timeout(work, "1 second");',
        'import { Effect } from "effect"; const run = Effect.fn("run")(function* () {});',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.orDie(work);',
          "Effect.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect["orDie"](work);',
          "Effect.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import * as Effect from "effect/Effect"; work.pipe(Effect.orDie);',
          "Effect.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { orDie as crash } from "effect/Effect";',
          "Effect.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { Effect as Effects } from "effect"; Effects.orDieWith(work, fail);',
          "Effect.orDieWith is banned",
        ),
      ],
    },
    {
      rule: "no-detached-fibers",
      valid: [
        'import { Effect } from "effect"; Effect.catchTag("Failure", recover);',
        'import { Effect } from "other"; Effect.orDie(work);',
        'import { Effect } from "effect"; function test(Effect) { Effect.ignore(work); }',
        'import { orDie } from "other";',
        'import { Effect } from "effect"; Effect.timeout(work, "1 second");',
        'import { Effect } from "effect"; const run = Effect.fn("run")(function* () {});',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import * as Library from "effect"; Library.Effect.forkDetach(work);',
          "Effect.forkDetach is banned",
        ),
      ],
    },
    {
      rule: "no-sleep",
      valid: [
        'import { Effect } from "effect"; Effect.catchTag("Failure", recover);',
        'import { Effect } from "other"; Effect.orDie(work);',
        'import { Effect } from "effect"; function test(Effect) { Effect.ignore(work); }',
        'import { orDie } from "other";',
        'import { Effect } from "effect"; Effect.timeout(work, "1 second");',
        'import { Effect } from "effect"; const run = Effect.fn("run")(function* () {});',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.sleep("1 second");',
          "Effect.sleep is banned",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.delay("1 second"));',
          "Effect.delay is banned",
        ),
        withExpectedDiagnostics(
          'import { delay as wait } from "effect/Effect";',
          "Effect.delay is banned",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.tick("1 second");',
          "Stream.tick is banned",
        ),
        withExpectedDiagnostics('import { tick } from "effect/Stream";', "Stream.tick is banned"),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; values.pipe(Stream.debounce("1 second"));',
          "Stream.debounce is banned",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.throttle(values, { cost, units: 1, duration: "1 second" });',
          "Stream.throttle is banned",
        ),
        withExpectedDiagnostics(
          'import { throttleEffect } from "effect/Stream";',
          "Stream.throttleEffect is banned",
        ),
      ],
    },
    {
      rule: "no-untraced-functions",
      valid: [
        'import { Effect } from "effect"; Effect.catchTag("Failure", recover);',
        'import { Effect } from "other"; Effect.orDie(work);',
        'import { Effect } from "effect"; function test(Effect) { Effect.ignore(work); }',
        'import { orDie } from "other";',
        'import { Effect } from "effect"; Effect.timeout(work, "1 second");',
        'import { Effect } from "effect"; const run = Effect.fn("run")(function* () {});',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const run = Effect.fnUntraced(function* () {});',
          "Effect.fnUntraced is banned",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const run = Effect.fnUntracedEager(function* () {});',
          "Effect.fnUntracedEager is banned",
        ),
      ],
    },
  ]),
});

export const taggedRecovery = Task.make({
  name: "Effect recovery callbacks use tagged errors instead of instanceof",
  run: checkRuleOutput("taggedRecovery", [
    {
      rule: "no-error-instanceof",
      valid: [
        'import { Effect } from "effect"; Effect.catchTag("Failure", failure => recover(failure));',
        'import { Effect } from "effect"; Effect.catch(failure => other instanceof Other);',
        'import { Effect } from "effect"; Effect.catch(failure => { function nested(failure) { return failure instanceof Error; } return nested; });',
        'import { Effect } from "other"; Effect.catch(failure => failure instanceof Error);',
        'import { Effect } from "effect"; Effect.catch(failure => { { const failure = other; return failure instanceof Other; } });',
        'import { Effect } from "effect"; Effect.tryPromise({ try: run, catch: failure => failure instanceof Error });',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catch(failure => failure instanceof Error);',
          "instanceof tests a value reached from the parameter of Effect.catch",
        ),
        withExpectedDiagnostics(
          'import { Effect as Effects } from "effect"; Effects.catchIf(failure => failure instanceof Failure, recover);',
          "instanceof tests a value reached from the parameter of Effect.catchIf",
        ),
        withExpectedDiagnostics(
          'import * as Effect from "effect/Effect"; Effect.mapError(failure => failure instanceof Failure ? first : second);',
          "instanceof tests a value reached from the parameter of Effect.mapError",
        ),
        withExpectedDiagnostics(
          'import { mapError } from "effect/Effect"; mapError(failure => failure instanceof Failure);',
          "instanceof tests a value reached from the parameter of Effect.mapError",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchTag("Failure", failure => failure.cause instanceof Error);',
          "instanceof tests a value reached from the parameter of Effect.catchTag",
        ),
      ],
    },
  ]),
});
