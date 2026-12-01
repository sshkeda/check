import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const refusesGlobalErrorInFailureTypes = Task.make({
  name: "no-plain-error-failures rejects Effect, Stream and Layer types that fail with the global Error, and accepts tagged errors and never",
  run: checkRuleOutput("refusesGlobalErrorInFailureTypes", [
    {
      rule: "no-plain-error-failures",
      valid: [
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<string, Missing> => Effect.succeed(\'\');',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<string, Missing | Refused> => Effect.succeed(\'\');',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<string, never> => Effect.succeed(\'\');',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<string> => Effect.succeed(\'\');',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport class Backend extends Context.Service<Backend, { readonly create: (name: string) => Effect.Effect<void, Missing> }>()(\'Backend\') {}',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const walk = (): Effect.Effect<void, Effect.Error<ReturnType<typeof load>>> => Effect.void;',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const stops = <Services, Error, Requirements>(layer: Layer.Layer<Services, Error, Requirements>) => layer;',
        'import { Effect } from "effect"; class Error extends Set<string> {} export const read = (): Effect.Effect<void, Error> => Effect.void;',
        "export const read = (): Effect.Effect<void, Error> => Effect.void;",
        'import { Effect } from "./effect.ts"; export const read = (): Effect.Effect<void, Error> => Effect.void;',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const errors: ReadonlyArray<Error> = [];',
        'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<Error> => Effect.succeed(new Missing());',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport class Backend extends Context.Service<Backend, {\n  readonly create: (name: string) => Effect.Effect<void, Error>;\n  readonly destroy: Effect.Effect<void, Error>;\n  remove(name: string): Effect.Effect<void, Error>;\n}>()(\'Backend\') {}',
          "create fails with Error",
          "destroy fails with Error",
          "remove fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const describe = (name: string): Effect.Effect<string, Error> => Effect.fail(new Missing()).pipe(Effect.as(name));',
          "describe fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport function describe(name: string): Effect.Effect<string, Error> { return Effect.succeed(name); }',
          "describe fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<string, Error | Missing> => Effect.succeed(\'\');',
          "read fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = (): Effect.Effect<string, (Missing | Error)> => Effect.succeed(\'\');',
          "read fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read: Effect.Effect<string, globalThis.Error> = Effect.succeed(\'\');',
          "read fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const run = (effect: Effect.Effect<void, Error>) => effect;',
          "effect fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nclass Store { load(): Effect.Effect<void, Error> { return Effect.void; } }',
          "load fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const lines: Stream.Stream<string, Error> = Stream.empty;',
          "lines fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const live: Layer.Layer<never, Error> = Layer.empty;',
          "live fails with Error",
        ),
        withExpectedDiagnostics(
          'import * as Effect from "effect/Effect"; export const read = (): Effect.Effect<void, Error> => Effect.void;',
          "read fails with Error",
        ),
        withExpectedDiagnostics(
          'import type { Effect } from "effect/Effect"; export const read = (): Effect<void, Error> => undefined as never;',
          "read fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\ntype Failing = Effect.Effect<void, Error>;',
          "Failing fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const readLine = Effect.fn("readLine")(function* (line: string): Effect.fn.Return<string, Error> { return line; });',
          "readLine fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Context, Effect, Layer, Schema, Stream } from "effect";\nclass Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\nclass Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}\nexport const read = Effect.gen(function* (): Effect.gen.Return<string, Error> { return \'\'; });',
          "read fails with Error",
        ),
        withExpectedDiagnostics(
          'import { Exit } from "effect"; export const read: Exit.Exit<string, Error> = Exit.succeed("");',
          "read fails with Error",
        ),
      ],
    },
  ]),
});
