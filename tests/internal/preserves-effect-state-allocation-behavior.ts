import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import {
  Deferred,
  Effect,
  Exit,
  Fiber,
  Latch,
  Ref,
  Schema,
  Scope,
  Semaphore,
  SynchronizedRef,
} from "effect";

import { failureAsValue } from "../shared/failure-as-value.ts";

class HostStartupFailed extends Schema.TaggedError<HostStartupFailed>()("HostStartupFailed", {}) {}

const RELEASES_AFTER_FAILED_START = 2;
const INITIAL_REF_VALUE = 41;

const sharedChatHistory = Effect.gen(function* () {
  const history = yield* Ref.make<readonly string[]>([]);
  return {
    post: (message: string) => Ref.update(history, (messages) => [...messages, message]),
    read: Ref.get(history),
  };
});

const makeReadableDemand = Effect.gen(function* () {
  const ready = yield* Latch.make(false);
  return {
    read: () => Latch.openUnsafe(ready),
    push: (chunk: string) => ready.whenOpen(Effect.as(Latch.close(ready), chunk)),
  };
});

const makeDeployInputCache = Effect.gen(function* () {
  const published = yield* Ref.make(new Map<string, Deferred.Deferred<string>>());
  return (input: string, deploy: Effect.Effect<string>) =>
    Effect.uninterruptibleMask((restore) =>
      Effect.gen(function* () {
        const candidate = yield* Deferred.make<string>();
        const existing = yield* Ref.modify(published, (runs) => {
          const previous = runs.get(input);
          return [previous, previous === undefined ? new Map([...runs, [input, candidate]]) : runs];
        });
        if (existing !== undefined) {
          return yield* restore(Deferred.await(existing));
        }
        return yield* restore(deploy).pipe(
          Effect.onExit((exit) =>
            Effect.gen(function* () {
              if (Exit.isFailure(exit)) {
                yield* Ref.update(
                  published,
                  (runs) => new Map([...runs].filter(([key]) => key !== input)),
                );
              }
              yield* Deferred.done(candidate, exit);
            }),
          ),
        );
      }),
    );
});

const openHost = (releases: Ref.Ref<number>, start: Effect.Effect<void, HostStartupFailed>) =>
  Effect.gen(function* () {
    const scope = yield* Scope.make();
    const build = Scope.addFinalizer(
      scope,
      Ref.update(releases, (count) => count + 1),
    );
    yield* Effect.andThen(build, start).pipe(Effect.onError(() => Scope.close(scope, Exit.void)));
    return { dispose: Scope.close(scope, Exit.void) };
  });

const protectGlobalExit = Effect.gen(function* () {
  const permits = yield* Semaphore.make(1);
  return <Value>(call: Effect.Effect<Value>) => Semaphore.withPermit(permits, call);
});

export const safeStateAllocation = Task.make({
  name: "preserves Effect state allocation behavior with safe constructors",
  run: Effect.gen(function* () {
    const history = yield* sharedChatHistory;
    yield* history.post("hello");
    expect(yield* history.read).toEqual(["hello"]);
    const freshHistory = yield* sharedChatHistory;
    expect(yield* freshHistory.read).toEqual([]);

    const demand = yield* makeReadableDemand;
    const pendingChunk = yield* demand.push("payload").pipe(Effect.forkChild);
    expect(demand.read()).toBe(true);
    expect(yield* Fiber.join(pendingChunk)).toBe("payload");
    expect(demand.read()).toBe(true);

    const runForInput = yield* makeDeployInputCache;
    const starts = yield* Ref.make(0);
    const deploy = Ref.updateAndGet(starts, (count) => count + 1).pipe(Effect.map(String));
    expect(
      yield* Effect.all([runForInput("same", deploy), runForInput("same", deploy)], {
        concurrency: "unbounded",
      }),
    ).toEqual(["1", "1"]);
    expect(yield* runForInput("changed", deploy)).toBe("2");

    const releases = yield* Ref.make(0);
    const host = yield* openHost(releases, Effect.void);
    expect(yield* Ref.get(releases)).toBe(0);
    yield* host.dispose;
    yield* host.dispose;
    expect(yield* Ref.get(releases)).toBe(1);
    const failed = yield* failureAsValue(openHost(releases, Effect.fail(new HostStartupFailed())));
    expect(failed).toBeInstanceOf(HostStartupFailed);
    expect(yield* Ref.get(releases)).toBe(RELEASES_AFTER_FAILED_START);

    const serialize = yield* protectGlobalExit;
    const owners = yield* Ref.make(0);
    const callWithTrap = serialize(
      Effect.acquireUseRelease(
        Ref.updateAndGet(owners, (count) => count + 1),
        (count) => Effect.as(Effect.yieldNow, count),
        () => Ref.update(owners, (count) => count - 1),
      ),
    );
    expect(yield* Effect.all([callWithTrap, callWithTrap], { concurrency: "unbounded" })).toEqual([
      1, 1,
    ]);

    const initial = yield* Ref.make(INITIAL_REF_VALUE);
    expect(Ref.getUnsafe(initial)).toBe(INITIAL_REF_VALUE);
    expect(yield* Ref.updateAndGet(initial, (value) => value + 1)).toBe(INITIAL_REF_VALUE + 1);

    const span = yield* SynchronizedRef.make<number | null>(null);
    const spanStarts = yield* Ref.make(0);
    const openSpan = SynchronizedRef.modifyEffect(span, (current) =>
      current === null
        ? Ref.updateAndGet(spanStarts, (count) => count + 1).pipe(
            Effect.tap(() => Effect.yieldNow),
            Effect.map((started) => [started, started] as const),
          )
        : Effect.succeed([current, current] as const),
    );
    expect(yield* Effect.all([openSpan, openSpan], { concurrency: "unbounded" })).toEqual([1, 1]);
    expect(yield* Ref.get(spanStarts)).toBe(1);

    const registered = yield* Deferred.make<boolean>();
    const pending = yield* Ref.make(false);
    const reply = yield* Effect.acquireUseRelease(
      Effect.andThen(Ref.set(pending, true), Deferred.succeed(registered, true)),
      () => Effect.never,
      () => Ref.set(pending, false),
    ).pipe(Effect.forkChild);
    yield* Deferred.await(registered);
    yield* Fiber.interrupt(reply);
    expect(yield* Ref.get(pending)).toBe(false);
  }),
});
