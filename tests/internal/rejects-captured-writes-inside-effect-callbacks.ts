import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const capturedWritesAreRefs = Task.make({
  name: "no-shared-holders reports a const object literal written inside a function passed to an Effect, Stream or Layer operation when the literal is declared outside that function, and leaves writes in plain functions, literals declared inside the callback, parameters, other values, globals and look-alike modules alone",
  run: checkRuleOutput("capturedWritesAreRefs", [
    {
      rule: "no-shared-holders",
      valid: [
        "const build = () => { const total = { count: 0 }; [1, 2].map((item) => { total.count += item; }); return total; };",
        'import { Effect, Stream } from "effect";\nexport const made = Effect.sync(() => { const total = { count: 0 }; total.count += 1; return total; });',
        'import { Effect, Stream } from "effect";\nexport const run = (input: { count: number }) => Effect.sync(() => input.count);',
        'import { Effect, Stream } from "effect";\nexport const exit = Effect.sync(() => { process.exitCode = 1; });',
        'import { Effect, Stream } from "effect";\nexport const made = Effect.sync(() => { const write = (box: { count: number }) => { box.count = 1; }; return write; });',
        "const Effect = { sync: (run: () => void) => run }; const state = { count: 0 }; Effect.sync(() => { state.count += 1; });",
        'import { Option } from "effect"; const state = { count: 0 }; Option.match(Option.none(), { onNone: () => { state.count = 1; }, onSome: () => {} });',
        'import { Effect, Stream } from "effect";\nexport const mark = (run: { done: boolean }) => Effect.sync(() => { run.done = true; });',
        'import { Effect, Stream } from "effect";\nexport const mark = (runs: Map<string, { done: boolean }>) => Effect.gen(function* () { const run = runs.get("a"); yield* Effect.sync(() => { if (run) { run.done = true; } }); });',
        'import { Effect, Stream } from "effect";\nexport const made = Effect.suspend(() => { const state = { count: 0 }; Effect.runSync(Effect.succeed((run: () => void) => run()))(() => { state.count++; }); return Effect.void; });',
        'import { Effect, Stream } from "effect";\nexport const made = (input: { count: number }) => Effect.suspend(() => { const { state } = { state: input }; return Effect.sync(() => { state.count++; }); });',
        'import { Effect, Stream } from "effect";\nexport const made = Effect.suspend(() => { const state = { count: 0 }; const step = () => { state.count++; }; return Effect.succeed(Effect.isEffect(step)); });',
        'import { Effect, Stream } from "effect";\nconst keys = { name: "a" }; export const read = Effect.sync(() => { ({ [keys.name]: first } = source); });',
        'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment() { state.count++; } increment();',
        'import { Effect, Stream } from "effect";\nfunction increment() { const state = { count: 0 }; state.count++; } Effect.sync(increment);',
        'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment() { state.count++; } export const make = (increment: () => void) => Effect.sync(increment);',
        'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment() { state.count++; } { const increment = () => 1; Effect.sync(increment); }',
        'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment() { state.count++; } increment = () => 1; Effect.sync(increment);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; export const increment = Effect.mapEager(Effect.yieldNow, () => { state.count += 1; });',
          "state is written inside a function passed to Effect.mapEager, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; export const increment = Effect.yieldNow.pipe(Effect.mapEager(() => { state.count += 1; }));',
          "state is written inside a function passed to Effect.mapEager, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const made = Effect.suspend(() => { const state = { count: 0 }; return Effect.mapEager(Effect.succeed(1), () => state.count++); });',
          "state is written inside a function passed to Effect.mapEager, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const make = Effect.suspend(() => { const state = { count: 0 }; function increment() { state.count++; } return Effect.mapEager(Effect.succeed(1), increment); });',
          "state is written inside a function passed to Effect.mapEager, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment() { state.count++; } Effect.sync(increment);',
          "state is written inside a function passed to Effect.sync, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; Effect.sync(increment); function increment() { state.count++; }',
          "state is written inside a function passed to Effect.sync, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const make = Effect.suspend(() => { const state = { count: 0 }; const step = Effect.sync(increment); function increment() { state.count++; } return step; });',
          "state is written inside a function passed to Effect.sync, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment(increment: number) { state.count += increment; } Effect.sync(increment);',
          "state is written inside a function passed to Effect.sync, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function* increment() { state.count++; yield* Effect.void; } Effect.gen(increment);',
          "state is written inside a function passed to Effect.gen, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nconst state = { count: 0 }; function increment() { state.count++; return Promise.resolve(); } Effect.tryPromise({ try: increment, catch: () => "failed" });',
          "state is written inside a function passed to Effect.tryPromise, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const make = Effect.gen(function* () { const state = { count: 0 }; const one = Effect.gen(function* () { state.count += yield* Effect.succeed(1); }); yield* Effect.all([one, one], { concurrency: 2 }); });',
          "state is written inside a function passed to Effect.gen, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const make = Effect.suspend(() => { const turn = { now: false }; return Effect.sync(() => { turn.now = true; }); });',
          "turn is written inside a function passed to Effect.sync, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const read = (stream: Stream.Stream<number>) => Effect.gen(function* () { const body = { size: 0 }; yield* stream.pipe(Stream.runForEach((chunk) => { [body.size] = [chunk]; return Effect.void; })); return body.size; });',
          "body is written inside a function passed to Stream.runForEach, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const make = Effect.suspend(() => { const cache: { last?: number } = { last: 1 }; return Effect.tryPromise({ try: () => fetch("a").then(() => { delete cache.last; }), catch: () => "failed" }); });',
          "cache is written inside a function passed to Effect.tryPromise, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import * as Effect from "effect/Effect";\nconst watching = { id: 0 } satisfies { id: number };\nexport const watch = Effect.fn("watch")(function* (id: number) { (watching satisfies { id: number }).id = id; watching.id++; });',
          "watching is written inside a function passed to Effect.fn, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Effect, Stream } from "effect";\nexport const make = Effect.suspend(() => { const state = { count: 0 }; const one = function* () { const seen = state.count; yield* Effect.yieldNow; state.count = seen + 1; }; const step = () => { state.count -= 1; }; return Effect.all([Effect.gen(one), Effect.sync(step)], { concurrency: 2 }); });',
          "state is written inside a function passed to Effect.gen, which can run it concurrently or later",
        ),
        withExpectedDiagnostics(
          'import { Context, Layer } from "effect";\nclass Counter extends Context.Service<Counter, { count: number }>()("Counter") {}\nexport const make = () => { const state = { count: 0 }; return Layer.sync(Counter)(() => { state.count++; return state; }); };',
          "state is written inside a function passed to Layer.sync, which can run it concurrently or later",
        ),
      ],
    },
  ]),
});
