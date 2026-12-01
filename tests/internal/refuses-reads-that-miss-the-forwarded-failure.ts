import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const WATCH = `import { Deferred, Effect, Queue, Schema } from "effect";
class WatchFailed extends Schema.TaggedError<WatchFailed>()("WatchFailed", {}) {}
const watch = Effect.fail(new WatchFailed());
`;

const QUEUE = `${WATCH}const withQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    next: Queue.take(changes),
  };
});
`;

const dropped = (location: string) =>
  `error: [checker-queries] ${location}: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.`;

export const forwardedFailureReadsLeaveTheForkDropped = Task.make({
  name: "Check reports a fork whose fiber is dropped even when its failure is forwarded to a queue or a deferred that some path reads",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "unused.ts": `${QUEUE}export const unusedRead = Effect.gen(function* () {
  const { begin, next } = yield* withQueue;
  yield* begin;
  const unused = Effect.gen(function* () {
    return yield* next;
  });
  return "done";
});
`,
        "sometimes.ts": `${QUEUE}export const readSometimes = (read: boolean) =>
  Effect.gen(function* () {
    const { begin, next } = yield* withQueue;
    yield* begin;
    const later = Effect.gen(function* () {
      return yield* next;
    });
    if (read) {
      yield* later;
    }
  });
`,
        "nested.ts": `${QUEUE}export const readLater = Effect.gen(function* () {
  const { begin, next } = yield* withQueue;
  yield* begin;
  const later = Effect.gen(function* () {
    return yield* next;
  });
  return yield* later;
});
export const readInPlace = Effect.gen(function* () {
  const { begin, next } = yield* withQueue;
  yield* begin;
  return yield* Effect.gen(function* () {
    return yield* next;
  });
});
export const readTwiceNested = Effect.gen(function* () {
  const { begin, next } = yield* withQueue;
  yield* begin;
  const inner = Effect.gen(function* () {
    return yield* next;
  });
  const outer = Effect.gen(function* () {
    return yield* inner;
  });
  return yield* outer;
});
`,
        "older.ts": `${WATCH}export const failedBefore = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed | string>();
  yield* Deferred.fail(ready, "older failure");
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  return yield* Deferred.await(ready);
});
export const failedDataLast = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed | string>();
  yield* Deferred.fail("older failure")(ready);
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  return yield* Deferred.await(ready);
});
export const failedInto = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed | string>();
  yield* Deferred.into(Effect.fail("older failure"), ready);
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  return yield* Deferred.await(ready);
});
const settle = (target: Deferred.Deferred<void, WatchFailed | string>) => Deferred.fail(target, "older failure");
export const failedByAHelper = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed | string>();
  yield* settle(ready);
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  return yield* Deferred.await(ready);
});
`,
        "awaited.ts": `${WATCH}export const awaited = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed>();
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  return yield* Deferred.await(ready);
});
`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("fork-failures"))).toEqual([
      dropped("awaited.ts:6:83"),
      dropped("nested.ts:8:86"),
      dropped("older.ts:7:83"),
      dropped("older.ts:13:83"),
      dropped("older.ts:19:83"),
      dropped("older.ts:26:83"),
      dropped("sometimes.ts:8:86"),
      dropped("unused.ts:8:86"),
    ]);
  }),
});
