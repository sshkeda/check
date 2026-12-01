import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const FAILING = `import { Context, Effect, Fiber, FiberHandle, FiberMap, FiberSet, pipe, Schema } from "effect";
class LineUnreadable extends Schema.TaggedError<LineUnreadable>()("LineUnreadable", {}) {}
const failing = Effect.fail(new LineUnreadable());
`;

const inGenerator = (body: string) =>
  `${FAILING}export const program = Effect.gen(function* () {\n${body}\n});\n`;

const OBSERVED_FAILURE = `import { Cause, Deferred, Effect, Exit, Queue, Schema } from "effect";
class WatchFailed extends Schema.TaggedError<WatchFailed>()("WatchFailed", {}) {}
const watch = Effect.fail(new WatchFailed());
`;

export const aForwardedOrLoggedFailureLeavesTheForkDropped = Task.make({
  name: "fork-failures reports a fork whose fiber is dropped even when its failure is forwarded to a deferred or a queue that is read later, or logged by an exit handler",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "deferred.ts": `${OBSERVED_FAILURE}
export const started = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed>();
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  yield* Deferred.await(ready);
});
`,
        "queue.ts": `${OBSERVED_FAILURE}
const withQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    start: Effect.gen(function* () {
      const ready = yield* Deferred.make<void, WatchFailed>();
      Deferred.doneUnsafe(ready, Exit.void);
      yield* watch.pipe(
        Effect.tapCause((cause) => Effect.andThen(Deferred.failCause(ready, cause), Queue.failCause(changes, cause))),
        Effect.forkScoped,
      );
      yield* Deferred.await(ready);
    }),
    next: Queue.take(changes),
  };
});
const other = Effect.succeed({ start: Effect.void, next: Effect.void });
export const run = Effect.gen(function* () {
  const { start, next } = yield* (process.platform === "darwin" ? withQueue : other);
  yield* start;
  yield* next;
});
`,
        "reported.ts": `${OBSERVED_FAILURE}
const exitCode = (exit: Exit.Exit<void, WatchFailed>) => {
  const saved = Exit.isSuccess(exit) && process.exitCode === undefined;
  if (saved) {
    return Effect.succeed(0);
  }
  const reason = Exit.isFailure(exit) ? Cause.pretty(exit.cause) : "timed out";
  return Effect.logError(\`Could not watch: \${reason}\`).pipe(Effect.as(1));
};
Effect.runFork(watch.pipe(Effect.onExit((exit) => exitCode(exit).pipe(Effect.flatMap((code) => Effect.sync(() => process.exit(code)))))));
Effect.runFork(watch.pipe(Effect.onExit((exit) => (Exit.isFailure(exit) ? Effect.logError(exit.cause) : Effect.void))));
`,
        "unreported.ts": `${OBSERVED_FAILURE}
export const dropped = Effect.gen(function* () {
  const unread = yield* Queue.unbounded<void, WatchFailed>();
  yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(unread, cause)), Effect.forkScoped);
});
Effect.runFork(watch.pipe(Effect.onExit((exit) => Exit.isFailure(exit) ? watch.pipe(Effect.andThen(Effect.logError(exit.cause))) : Effect.void)));
Effect.runFork(watch.pipe(Effect.onExit((exit) => Exit.isFailure(exit) ? Effect.logError("started") : Effect.void)));
export const conditional = (consume: boolean) =>
  Effect.gen(function* () {
    const unread = yield* Queue.unbounded<void, WatchFailed>();
    yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(unread, cause)), Effect.forkScoped);
    if (consume) {
      yield* Queue.take(unread);
    }
  });
export const looped = (items: readonly string[]) =>
  Effect.gen(function* () {
    const unread = yield* Queue.unbounded<void, WatchFailed>();
    yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(unread, cause)), Effect.forkScoped);
    for (const _item of items) {
      yield* Queue.take(unread);
    }
  });
export const elsewhere = Effect.gen(function* () {
  const unread = yield* Queue.unbounded<void, WatchFailed>();
  yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(unread, cause)), Effect.forkScoped);
  return Effect.gen(function* () {
    yield* Queue.take(unread);
  });
});
export const awaitedSometimes = (wait: boolean) =>
  Effect.gen(function* () {
    const ready = yield* Deferred.make<void, WatchFailed>();
    yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
    if (wait) {
      yield* Deferred.await(ready);
    }
  });
const withLaterQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    later: Queue.take(changes),
  };
});
export const skipped = (skip: boolean) =>
  Effect.gen(function* () {
    const unread = yield* Queue.unbounded<void, WatchFailed>();
    yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(unread, cause)), Effect.forkScoped);
    if (skip) {
      return;
    }
    yield* Queue.take(unread);
  });
export const failsFirst = (stop: boolean) =>
  Effect.gen(function* () {
    const unread = yield* Queue.unbounded<void, WatchFailed>();
    yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(unread, cause)), Effect.forkScoped);
    yield* (stop ? Effect.fail("separate failure") : Effect.void);
    yield* Queue.take(unread);
  });
export const failsWhileReading = (stop: boolean) =>
  Effect.gen(function* () {
    const ready = yield* Deferred.make<void, WatchFailed>();
    yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
    const label = yield* (stop ? Effect.fail("separate failure") : Effect.succeed("ready"));
    yield* Deferred.await(ready);
    return label;
  });
export const readSometimes = (consume: boolean) =>
  Effect.gen(function* () {
    const { begin, later } = yield* withLaterQueue;
    yield* begin;
    if (consume) {
      yield* later;
    }
  });
const withStoppedQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    next: Queue.take(changes),
  };
});
export const stopsBeforeNext = (stop: boolean) =>
  Effect.gen(function* () {
    const { begin, next } = yield* withStoppedQueue;
    yield* begin;
    if (stop) {
      return;
    }
    return yield* next;
  });
const withFailingQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    next: Queue.take(changes),
  };
});
export const failsBeforeNext = (stop: boolean) =>
  Effect.gen(function* () {
    const { begin, next } = yield* withFailingQueue;
    yield* begin;
    yield* (stop ? Effect.fail("separate failure") : Effect.void);
    return yield* next;
  });
const format: typeof Cause.pretty = () => "redacted";
Effect.runFork(watch.pipe(Effect.onExit((exit) => (Exit.isFailure(exit) ? Effect.logError(format(exit.cause)) : Effect.void))));
Effect.runFork(watch.pipe(Effect.onExit((exit) => (Exit.isFailure(exit) ? Effect.logError(JSON.parse("{"), exit.cause) : Effect.void))));
const logLater: typeof Effect.logError = () => Effect.void;
Effect.runFork(watch.pipe(Effect.onExit((exit) => (Exit.isFailure(exit) ? logLater(exit.cause) : Effect.void))));
const withNestedQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    next: Queue.take(changes),
  };
});
export const nestedAfterStop = (stop: boolean) =>
  Effect.gen(function* () {
    const { begin, next } = yield* withNestedQueue;
    yield* begin;
    if (stop) {
      return;
    }
    return yield* Effect.gen(function* () {
      return yield* next;
    });
  });
const withFailingStart = (stop: boolean) =>
  Effect.gen(function* () {
    const changes = yield* Queue.unbounded<void, WatchFailed>();
    return {
      begin: Effect.gen(function* () {
        yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
        if (stop) {
          yield* Effect.fail("starter failed");
        }
      }),
      next: Queue.take(changes),
    };
  });
export const startFails = (stop: boolean) =>
  Effect.gen(function* () {
    const { begin, next } = yield* withFailingStart(stop);
    yield* begin;
    return yield* next;
  });
const withReplacedQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    next: Queue.take(changes),
  };
});
export const replacedNext = (stop: boolean) =>
  Effect.gen(function* () {
    let { begin, next } = yield* withReplacedQueue;
    yield* begin;
    next = stop ? Effect.void : next;
    return yield* next;
  });
`,
        "returned.ts": `${OBSERVED_FAILURE}
export const taken = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  const other = yield* Deferred.make<void>();
  yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
  Deferred.doneUnsafe(other, Exit.void);
  return yield* Queue.take(changes);
});
export const awaited = Effect.gen(function* () {
  const ready = yield* Deferred.make<void, WatchFailed>();
  yield* watch.pipe(Effect.tapCause((cause) => Deferred.failCause(ready, cause)), Effect.forkScoped);
  return yield* Deferred.await(ready);
});
const withNextQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    begin: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    next: Queue.take(changes),
  };
});
export const takenNext = Effect.gen(function* () {
  const { begin, next } = yield* withNextQueue;
  yield* begin;
  return yield* next;
});
`,
        "traced.ts": `${OBSERVED_FAILURE}
const withQueue = Effect.gen(function* () {
  const changes = yield* Queue.unbounded<void, WatchFailed>();
  return {
    start: Effect.gen(function* () {
      yield* watch.pipe(Effect.tapCause((cause) => Queue.failCause(changes, cause)), Effect.forkScoped);
    }),
    waitForChange: Queue.take(changes),
  };
});
export const waitUntilFound = (found: () => boolean) =>
  Effect.gen(function* () {
    const { start, waitForChange } = yield* withQueue;
    yield* start;
    const foundOrWaited = Effect.gen(function* () {
      if (found()) {
        return true;
      }
      yield* waitForChange;
      return false;
    });
    yield* Effect.repeat(foundOrWaited, { until: (done) => done });
  });
`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("fork-failures"))).toEqual([
      "error: [checker-queries] deferred.ts:7:83: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] queue.ts:13:9: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] reported.ts:13:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] reported.ts:14:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] returned.ts:8:82: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] returned.ts:14:83: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] returned.ts:21:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] traced.ts:9:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:7:81: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:9:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:10:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:14:83: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:22:83: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:29:81: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:37:85: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:46:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:54:83: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:63:83: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:70:85: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:87:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:105:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:118:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:119:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:121:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:126:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:147:88: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
      "error: [checker-queries] unreported.ts:165:86: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with WatchFailed, and its fiber is dropped where it is made.",
    ]);
  }),
});

export const checkReportsUnobservedForkFailures = Task.make({
  name: "Check names each fork with a dropped fiber and the failure types it can still fail with",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "scripts/run.ts": 'import "../tests/dropped.ts";\nimport "../tests/observed.ts";\n',
        "dropped/a.ts": `${FAILING}Effect.runFork(failing);\n`,
        "dropped/b.ts": `${FAILING}export const start = (services: Context.Context<never>) => {\n  const fork = Effect.runForkWith(services);\n  fork(failing);\n  Effect.runForkWith(services)(failing);\n};\n`,
        "dropped/c.ts": inGenerator(
          "  yield* Effect.forkChild(failing);\n  yield* failing.pipe(Effect.forkChild({ startImmediately: true }));",
        ),
        "dropped/d.ts": inGenerator(
          "  yield* failing.pipe(Effect.forkScoped);\n  yield* Effect.forkScoped(failing);",
        ),
        "dropped/e.ts": inGenerator(
          "  const scope = yield* Effect.scope;\n  yield* Effect.forkIn(failing, scope);\n  yield* failing.pipe(Effect.forkIn(scope));",
        ),
        "dropped/f.ts": inGenerator(
          "  yield* Effect.forkDetach(failing);\n  void (yield* Effect.forkDetach(failing));",
        ),
        "dropped/g.ts": inGenerator(
          '  yield* failing.pipe(Effect.forkScoped, Effect.asVoid);\n  yield* Effect.forkChild(failing).pipe(Effect.asVoid);\n  yield* failing.pipe(Effect.forkChild, Effect.as("started"));',
        ),
        "dropped/h.ts": `${FAILING}process.once("SIGTERM", () => {\n  Effect.runFork(failing);\n});\nvoid Effect.runFork(failing);\n`,
        "dropped/i.ts": `${FAILING}class LineMissing extends Schema.TaggedError<LineMissing>()("LineMissing", {}) {}\nEffect.runFork(Effect.fail(new LineMissing()).pipe(Effect.andThen(failing), Effect.catchTag("LineUnreadable", Effect.logError)));\n`,
        "dropped/j.ts": `${FAILING}failing.pipe(Effect.runFork);\npipe(failing, Effect.runFork);\n`,
        "dropped/k.ts": inGenerator(
          '  yield* pipe(Effect.forkChild(Effect.fail("x")), Effect.asVoid);\n  yield* Effect.fail("x").pipe(Effect.forkChild, Effect.asVoid, Effect.andThen(Effect.void));',
        ),
        "dropped/l.ts": inGenerator('  yield* Effect.forkChild({})(Effect.fail("x"));'),
        "dropped/m.ts": `${FAILING}import { Data } from "effect";\nclass LineMissing extends Data.TaggedError("LineMissing") {}\nclass LineLate extends Data.TaggedError("LineLate") {}\nEffect.runFork(Effect.fail(new LineMissing()));\nEffect.runFork(Effect.fail(new LineMissing()).pipe(Effect.andThen(Effect.fail(new LineLate()))));\n`,
        "observed/q.ts": inGenerator(
          '  yield* failing.pipe(Effect.forkChild, Effect.withSpan("read"), Effect.asVoid);\n  yield* failing.pipe(Effect.forkChild, Effect.withSpan("read")).pipe(Effect.delay("1 second"), Effect.asVoid);',
        ),
        "observed/r.ts": `${FAILING}import { pipe as apply } from "effect";\nexport const program = Effect.gen(function* () {\n  yield* apply(Effect.fail("lost"), Effect.forkChild);\n});\n`,
        "observed/s.ts": `${FAILING}const proxy = (<A>(self: A, fork: (value: A) => unknown) => fork(self)) as unknown as typeof pipe;\nexport const program = Effect.gen(function* () {\n  yield* proxy(failing, Effect.forkChild, Effect.flatMap(Fiber.join));\n});\n`,
        "dropped/r.ts": `${FAILING}import { Cause, Exit } from "effect";\nconst ignore = (_cause: Cause.Cause<unknown>) => {};\nconst report: (cause: Cause.Cause<unknown>) => void = Effect.logError;\nconst format: typeof Cause.pretty = () => "redacted";\nconst line = process.argv[2] ?? "{";\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { ignore(exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { report(exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { console.error(JSON.parse(line), exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { console.error(format(exit.cause)); } }); } });\n`,
        "tests/dropped.ts": `${FAILING}Effect.runFork(failing);\n`,
        "tapped/a.ts": `${FAILING}Effect.runFork(failing.pipe(Effect.onExit(() => Effect.void)));\nEffect.runFork(failing.pipe(Effect.tapCause(Effect.logError)));\nEffect.runFork(failing.pipe(Effect.tapError(Effect.logError)));\nEffect.runFork(failing.pipe(Effect.onError(() => Effect.void)));\n`,
        "tapped/b.ts": inGenerator(
          '  yield* Effect.forkChild(Effect.all([Effect.fail("x").pipe(Effect.tapCause(Effect.logError))]));',
        ),
        "tapped/c.ts": `${FAILING}Effect.runFork(failing.pipe(Effect.tapCause(Effect.logError), Effect.andThen(Effect.fail("later"))));\n`,
        "dropped/o.ts": `${FAILING}Effect.runFork(failing, { uninterruptible: true });\nconst options: Effect.RunOptions = { uninterruptible: true };\nEffect.runFork(failing, options);\nexport const start = (services: Context.Context<never>) => {\n  const fork = Effect.runForkWith(services);\n  fork(failing, { uninterruptible: true });\n};\n`,
        "dropped/p.ts": `${FAILING}import { Cause, Exit } from "effect";\nconst observe = (exit: Exit.Exit<unknown, unknown>) => {\n  if (Exit.isFailure(exit)) {\n    console.error(Cause.pretty(exit.cause));\n  }\n};\nconst other = { addObserver: (observer: typeof observe) => observer };\nconst ignored = { onFiberStart: () => {} };\nEffect.runFork(failing, { onFiberStart: () => {} });\nEffect.runFork(failing, { onFiberStart: undefined });\nEffect.runFork(failing, ignored);\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver(() => {}); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { if (fiber.id > 1) { fiber.addObserver(observe); } } });\nEffect.runFork(failing, { onFiberStart: () => { other.addObserver(observe); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { void exit; }); } });\nEffect.runFork(failing, { ...ignored });\nconst shouldLog = process.argv.length > 2;\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (shouldLog && Exit.isFailure(exit)) { console.error(exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (!shouldLog) { return; } if (Exit.isFailure(exit)) { console.error(exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { for (const line of process.argv) { console.error(line, exit.cause); } } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { setTimeout(() => console.error(exit.cause), 0); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { void (shouldLog && console.error(exit.cause)); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { console?.error(exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { Cause.pretty(exit.cause); } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { exit.cause; } }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { const text = Cause.pretty(exit.cause); void text; } }); } });\n`,
        "observed/p.ts": inGenerator(
          "  yield* pipe(failing, Effect.forkChild, Effect.flatMap(Fiber.join));",
        ),
        "observed/o.ts": `${FAILING}import { Cause, Exit } from "effect";\nconst observe = (exit: Exit.Exit<unknown, unknown>) => {\n  if (Exit.isFailure(exit)) {\n    console.error(Cause.pretty(exit.cause));\n  }\n};\nconst watched = { onFiberStart: (fiber: Fiber.Fiber<unknown, unknown>) => { fiber.addObserver(observe); } };\nEffect.runFork(failing, watched);\nexport const start = (services: Context.Context<never>) => {\n  Effect.runForkWith(services)(failing, watched);\n};\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { const line = "fork ended"; console.error(line, exit.cause); }); } });\nEffect.runFork(failing, { onFiberStart: (fiber) => { fiber.addObserver((exit) => { if (Exit.isFailure(exit)) { const text = Cause.pretty(exit.cause); console.error(text); } }); } });\n`,
        "exits/a.ts": `${FAILING}Effect.runFork(Effect.exit(failing));\nEffect.runFork(Effect.result(failing));\n`,
        "exits/b.ts": inGenerator(
          "  yield* failing.pipe(Effect.exit, Effect.forkChild);\n  yield* failing.pipe(Effect.option, Effect.forkChild);\n  yield* Effect.option(failing).pipe(Effect.forkChild);",
        ),
        "exits/c.ts": inGenerator(
          "  const fiber = yield* Effect.forkChild(Effect.exit(failing));\n  return yield* Fiber.join(fiber);",
        ),
        "exits/d.ts": `${FAILING}Effect.runFork(Effect.exit(failing).pipe(Effect.flatMap(() => Effect.void)));\n`,
        "observed/a.ts": inGenerator(
          "  const fiber = yield* Effect.forkChild(failing);\n  yield* Fiber.join(fiber);\n  const unread = Effect.runFork(failing);\n  yield* Effect.runFork(failing);",
        ),
        "observed/b.ts": inGenerator("  return yield* failing.pipe(Effect.forkScoped);"),
        "observed/c.ts": `${FAILING}import { Cause, Exit } from "effect";\nexport const start = () => Effect.runFork(failing);\nexport const keep = (fiber: Fiber.Fiber<never, LineUnreadable>) => fiber;\nexport const kept = () => keep(Effect.runFork(failing));\nconst observe = (exit: Exit.Exit<unknown, unknown>) => {\n  if (Exit.isFailure(exit)) {\n    console.error(Cause.pretty(exit.cause));\n  }\n};\nEffect.runFork(failing, { onFiberStart(fiber) { fiber.addObserver(observe); } });\n`,
        "observed/d.ts": inGenerator(
          '  const set = yield* FiberSet.make();\n  yield* FiberSet.run(set, failing);\n  yield* failing.pipe(FiberSet.run(set));\n  const run = FiberSet.run(set);\n  const start = run;\n  yield* start(failing);\n  const map = yield* FiberMap.make<string>();\n  yield* FiberMap.run(map, "key", failing);\n  const handle = yield* FiberHandle.make();\n  yield* FiberHandle.run(handle, failing);\n  yield* set.pipe(FiberSet.size);',
        ),
        "observed/e.ts": `${FAILING}class Owner {\n  constructor(readonly fibers: FiberSet.FiberSet) {}\n}\nconst waitFor = (fibers: FiberSet.FiberSet) => FiberSet.join(fibers);\nexport const program = Effect.gen(function* () {\n  const owner = { fibers: yield* FiberSet.make() };\n  yield* FiberSet.run(owner.fibers, failing);\n  yield* waitFor(owner.fibers);\n  const left = new Owner(yield* FiberSet.make());\n  const right = new Owner(yield* FiberSet.make());\n  yield* FiberSet.run(left.fibers, failing);\n  yield* FiberSet.join(right.fibers);\n});\n`,
        "observed/f.ts": `${FAILING}Effect.runFork(failing.pipe(Effect.catchCause((cause) => Effect.logError(cause))));\nEffect.runFork(failing.pipe(Effect.tapCause(Effect.logError), Effect.andThen(Effect.fail("later")), Effect.catchCause((cause) => Effect.logError(cause))));\nexport const program = Effect.gen(function* () {\n  yield* Effect.forkChild(Effect.all([Effect.fail("x")]).pipe(Effect.catchCause((cause) => Effect.logError(cause))));\n  yield* failing.pipe(Effect.catchTag("LineUnreadable", Effect.logError), Effect.forkScoped);\n});\n`,
        "observed/g.ts": `${FAILING}Effect.runFork(Effect.void);\nexport const program = Effect.gen(function* () {\n  yield* Effect.log("started").pipe(Effect.forkScoped);\n});\n`,
        "observed/h.ts": `${FAILING}export const inBackground = <Failure>(effect: Effect.Effect<void, Failure>) => {\n  Effect.runFork(effect);\n};\nexport const anyFailure = (effect: Effect.Effect<void, unknown>) => {\n  Effect.runFork(effect);\n};\nexport const tagged = <F>(work: Effect.Effect<F, F & { readonly _tag: "Failure" }>) => {\n  Effect.runFork(work);\n};\nexport const spread = <F extends ReadonlyArray<unknown>>(work: Effect.Effect<void, readonly [LineUnreadable, ...F]>) => {\n  Effect.runFork(work);\n};\nexport const partial = <F>(work: Effect.Effect<void, Partial<F>>) => {\n  Effect.runFork(work);\n};\nexport const excluded = <F>(work: Effect.Effect<void, Exclude<F, string>>) => {\n  Effect.runFork(work);\n};\nexport const key = <F>(work: Effect.Effect<void, keyof F>) => {\n  Effect.runFork(work);\n};\nexport const indexed = <F, K extends keyof F>(work: Effect.Effect<void, F[K]>) => {\n  Effect.runFork(work);\n};\n`,
        "observed/i.ts": inGenerator("  Effect.forkChild(failing);"),
        "observed/j.ts": `${FAILING}export const labelled = <T extends string>(work: Effect.Effect<void, \`Failure:\${T}\`>) => {\n  Effect.runFork(work);\n};\n`,
        "observed/k.ts": `${FAILING}export class Runner {\n  start(work: Effect.Effect<void, this>) {\n    Effect.runFork(work);\n  }\n}\n`,
        "observed/l.ts": `${FAILING}export const upper = <T extends string>(work: Effect.Effect<void, Uppercase<T>>) => {\n  Effect.runFork(work);\n};\nexport const lower = <T extends string>(work: Effect.Effect<void, Lowercase<T>>) => {\n  Effect.runFork(work);\n};\nexport const capital = <T extends string>(work: Effect.Effect<void, Capitalize<T>>) => {\n  Effect.runFork(work);\n};\nexport const uncapital = <T extends string>(work: Effect.Effect<void, Uncapitalize<T>>) => {\n  Effect.runFork(work);\n};\n`,
        "observed/m.ts": `${FAILING}export const member = <F>(work: Effect.Effect<void, { readonly _tag: "Failure" } & { readonly details: { readonly value: F } }>) => {\n  Effect.runFork(work);\n};\nexport const conflicting = <T extends string>(work: Effect.Effect<void, { readonly _tag: T } & { readonly _tag: "Wanted" }>) => {\n  Effect.runFork(work);\n};\nexport function background<E extends { code: unknown }>() {\n  type Failure<A> = { [K in keyof E]: E[K] | A };\n  type Shape<A> = { [K in keyof E]: A };\n  return (work: Effect.Effect<void, Failure<string>>, shape: Effect.Effect<void, Shape<string>>) => {\n    Effect.runFork(work);\n    Effect.runFork(shape);\n  };\n}\nexport const impossible = (work: Effect.Effect<void, { readonly _tag: "A" } & { readonly _tag: "B" }>) => {\n  Effect.runFork(work);\n};\n`,
        "observed/n.ts": inGenerator(
          '  yield* Effect.forkChild(failing).pipe(Effect.flatMap(Fiber.join), Effect.asVoid);\n  yield* failing.pipe(Effect.forkChild, Effect.tap(Fiber.join), Effect.asVoid);\n  yield* failing.pipe(Effect.forkChild, Effect.withSpan("read"), Effect.flatMap(Fiber.join), Effect.asVoid);',
        ),
        "tests/observed.ts": inGenerator(
          "  const fiber = yield* Effect.forkChild(failing);\n  yield* Fiber.join(fiber);",
        ),
        "failure-types/a.ts": `${FAILING}export const nested = <F>(work: Effect.Effect<void, LineUnreadable | ReadonlyArray<F>>) => {\n  Effect.runFork(work);\n};\nexport const deep = <F>(work: Effect.Effect<void, ReadonlyArray<ReadonlyArray<ReadonlyArray<ReadonlyArray<ReadonlyArray<F>>>>>>) => {\n  Effect.runFork(work);\n};\nexport const mixed = <F>(work: Effect.Effect<void, LineUnreadable | F>) => {\n  Effect.runFork(work);\n};\nexport const pattern = (work: Effect.Effect<void, \`x\${string}\`>) => {\n  Effect.runFork(work);\n};\nexport const upper = (work: Effect.Effect<void, Uppercase<string>>) => {\n  Effect.runFork(work);\n};\n`,
        "failure-types/b.ts": `${FAILING}export class Runner {\n  first(work: Effect.Effect<void, readonly [Runner, this]>) {\n    Effect.runFork(work);\n  }\n  last(work: Effect.Effect<void, readonly [this, Runner]>) {\n    Effect.runFork(work);\n  }\n  either(work: Effect.Effect<void, Runner | this>) {\n    Effect.runFork(work);\n  }\n}\n`,
        "failure-types/c.ts": `${FAILING}interface Failure<T> {\n  readonly next: Failure<T[]>;\n}\nexport const start = (work: Effect.Effect<void, Failure<string>>) => {\n  Effect.runFork(work);\n};\n`,
        "failure-types/d.ts": `${FAILING}import { Data } from "effect";\nclass Oops extends Data.TaggedError("Oops")<{}> {}\nexport const empty = (work: Effect.Effect<void, readonly []>) => {\n  Effect.runFork(work);\n};\nexport const frozen = (work: Effect.Effect<void, Readonly<[]>>) => {\n  Effect.runFork(work);\n};\nEffect.runFork(Effect.fail(new Oops()));\n`,
        "failure-types/e.ts": `${FAILING}import { Data } from "effect";\nconst Oops = Data.TaggedError("Oops");\nEffect.runFork(Effect.fail(new Oops()));\nexport const fixed = (work: Effect.Effect<void, Readonly<{ readonly line: number }>>) => {\n  Effect.runFork(work);\n};\ntype Oops = Record<"_tag", "Oops">;\nexport const record = (work: Effect.Effect<void, Oops>) => {\n  Effect.runFork(work);\n};\nexport const intersection = (work: Effect.Effect<void, { readonly _tag: "Missing" } & { readonly line: number }>) => {\n  Effect.runFork(work);\n};\n`,
        "failure-union/a.ts": `${FAILING}class LineMissing extends Schema.TaggedError<LineMissing>()("LineMissing", {}) {}\nexport const read = () => {\n  Effect.runFork(Effect.fail(new LineMissing()).pipe(Effect.andThen(failing)));\n};\n`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] dropped/a.ts:4:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/b.ts:6:3: fork-failures ForkFailureUnobserved: Effect.runForkWith forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/b.ts:7:3: fork-failures ForkFailureUnobserved: Effect.runForkWith forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/c.ts:5:10: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/c.ts:6:23: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/d.ts:5:23: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/d.ts:6:10: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/e.ts:6:10: fork-failures ForkFailureUnobserved: Effect.forkIn forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/e.ts:7:23: fork-failures ForkFailureUnobserved: Effect.forkIn forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/f.ts:5:10: fork-failures ForkFailureUnobserved: Effect.forkDetach forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/f.ts:6:16: fork-failures ForkFailureUnobserved: Effect.forkDetach forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/g.ts:5:23: fork-failures ForkFailureUnobserved: Effect.forkScoped forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/g.ts:6:10: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/g.ts:7:23: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/h.ts:5:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/h.ts:7:6: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/i.ts:5:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineMissing, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/j.ts:4:14: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/j.ts:5:15: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/k.ts:5:15: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with string, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/k.ts:6:32: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with string, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/l.ts:5:10: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with string, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/m.ts:7:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineMissing, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/m.ts:8:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineLate or LineMissing, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/o.ts:4:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/o.ts:6:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/o.ts:9:3: fork-failures ForkFailureUnobserved: Effect.runForkWith forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:12:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:13:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:14:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:15:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:16:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:17:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:18:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:19:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:21:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:22:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:23:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:24:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:25:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:26:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:27:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:28:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/p.ts:29:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/r.ts:9:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/r.ts:10:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/r.ts:11:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] dropped/r.ts:12:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] exits/a.ts:4:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] exits/a.ts:5:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] exits/b.ts:5:36: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] exits/b.ts:6:38: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] exits/b.ts:7:38: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/a.ts:5:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable or readonly F[], and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/a.ts:8:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with readonly (readonly (readonly (readonly (readonly F[])[])[])[])[], and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/a.ts:11:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        `error: [checker-queries] failure-types/a.ts:14:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with \`x\${string}\`, and its fiber is dropped where it is made.`,
        "error: [checker-queries] failure-types/a.ts:17:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with Uppercase<string>, and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/b.ts:6:5: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with readonly [Runner, this], and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/b.ts:9:5: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with readonly [this, Runner], and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/b.ts:12:5: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with Runner, and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/c.ts:8:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with Failure<string>, and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/d.ts:7:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with readonly [], and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/d.ts:10:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with readonly [], and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/d.ts:12:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with Oops, and its fiber is dropped where it is made.",
        'error: [checker-queries] failure-types/e.ts:6:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with YieldableError & { readonly _tag: "Oops"; } & Readonly<{}>, and its fiber is dropped where it is made.',
        "error: [checker-queries] failure-types/e.ts:8:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with Readonly<{ readonly line: number; }>, and its fiber is dropped where it is made.",
        "error: [checker-queries] failure-types/e.ts:12:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with Oops, and its fiber is dropped where it is made.",
        'error: [checker-queries] failure-types/e.ts:15:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with { readonly _tag: "Missing"; } & { readonly line: number; }, and its fiber is dropped where it is made.',
        "error: [checker-queries] failure-union/a.ts:6:3: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineMissing or LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] observed/c.ts:13:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] observed/o.ts:11:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] observed/o.ts:13:3: fork-failures ForkFailureUnobserved: Effect.runForkWith forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] observed/o.ts:15:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] observed/o.ts:16:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] tapped/a.ts:4:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] tapped/a.ts:5:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] tapped/a.ts:6:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] tapped/a.ts:7:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
        "error: [checker-queries] tapped/b.ts:5:10: fork-failures ForkFailureUnobserved: Effect.forkChild forks an effect that can still fail with string, and its fiber is dropped where it is made.",
        "error: [checker-queries] tapped/c.ts:4:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable or string, and its fiber is dropped where it is made.",
        "error: [checker-queries] tests/dropped.ts:4:1: fork-failures ForkFailureUnobserved: Effect.runFork forks an effect that can still fail with LineUnreadable, and its fiber is dropped where it is made.",
      ],
    });
  }),
});
