import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const droppedFailuresOutsideEffect = Task.make({
  name: "no-dropped-failures reports dying in Layer, Stream and Channel and reading an Option or Result by throwing, and leaves recoveries, type-only imports and other modules to other rules",
  run: checkRuleOutput("droppedFailuresOutsideEffect", [
    {
      rule: "no-dropped-failures",
      valid: [
        'import { Layer } from "effect"; const live = Layer.succeed(Service, value);',
        'import { Stream } from "effect"; work.pipe(Stream.catchTag("NotFound", () => Stream.empty));',
        'import { Option } from "effect"; Option.getOrElse(name, () => "");',
        'import { Stream } from "other"; work.pipe(Stream.orDie);',
        'import { Effect } from "effect"; work.pipe(Effect.catchTag("NotFound", recover));',
        'import { Stream } from "effect"; work.pipe(Stream.catchTags({ NotFound: () => Stream.empty }));',
        'import type { getOrThrow } from "effect/Option"; export const acceptsReader = (read: typeof getOrThrow) => read;',
        'import { type getOrThrow } from "effect/Option"; export const acceptsReader = (read: typeof getOrThrow) => read;',
        'import type { getOrThrowWith } from "effect/Result"; type Reader = typeof getOrThrowWith;',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Layer } from "effect"; work.pipe((Layer as typeof Layer).orDie);',
          "Layer.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe((Stream satisfies object).orDie);',
          "Stream.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; const live = Layer.effect(Service, make).pipe(Layer.orDie);',
          "Layer.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe(Stream.orDie);',
          "Stream.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import * as Stream from "effect/Stream"; work.pipe(Stream.orDie);',
          "Stream.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { orDie } from "effect/Channel";',
          "Channel.orDie is banned",
        ),
        withExpectedDiagnostics(
          'import { Option } from "effect"; const value = Option.getOrThrow(name);',
          "Option.getOrThrow is banned",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; const value = Result.getOrThrowWith(parsed, (failure) => failure);',
          "Result.getOrThrowWith is banned",
        ),
        withExpectedDiagnostics(
          'import { Option } from "effect"; const read = Option.getOrThrow; const value = read(name);',
          "Option.getOrThrow is banned",
        ),
        withExpectedDiagnostics(
          'import { type getOrElse, getOrThrow } from "effect/Option";',
          "Option.getOrThrow is banned",
        ),
        withExpectedDiagnostics(
          'import { UndefinedOr } from "effect"; const value = UndefinedOr.getOrThrow(name);',
          "UndefinedOr.getOrThrow is banned",
        ),
        withExpectedDiagnostics(
          'import { getOrThrowWith } from "effect/UndefinedOr";',
          "UndefinedOr.getOrThrowWith is banned",
        ),
      ],
    },
  ]),
});
