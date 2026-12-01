import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Data, Deferred, Effect, Exit, Function, Option, Ref, References } from "effect";

import type { TypeScriptApiProcessStopped } from "../../src/lib/tasks/shared/project-config-and-tool-errors.ts";
import { guardRequests } from "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts";
import { rejectedRequest } from "../shared/rejected-request.ts";

class HandshakeFailed extends Data.TaggedError("HandshakeFailed") {}

const NO_DEADLINES = { started: Function.constVoid, completed: Function.constVoid };
const NO_WIRE = { count: () => 0, forgetThrough: Function.constVoid };
const SCHEDULER_TURNS_BEFORE_THE_INTERRUPT = 40;
const SCHEDULER_TURNS_TO_SETTLE = 1000;

const settledWithinSchedulerTurns = <Value, Failure>(answer: Effect.Effect<Value, Failure>) =>
  Effect.raceFirst(
    Effect.asSome(answer),
    Effect.replicateEffect(Effect.yieldNow, SCHEDULER_TURNS_TO_SETTLE, { discard: true }).pipe(
      Effect.as(Option.none<Value>()),
    ),
  );

const startingApi = Effect.gen(function* () {
  const stopped = yield* Deferred.make<never, TypeScriptApiProcessStopped>();
  const initialized = yield* Deferred.make<void>();
  const initializing = yield* Ref.make(Option.none<Deferred.Deferred<void>>());
  const { guard } = guardRequests(
    stopped,
    initialized,
    initializing,
    NO_DEADLINES,
    NO_WIRE,
    yield* Effect.scope,
  );
  return { initialized, initializing, guard };
});

const interruptedAfterSchedulerTurns = (turns: number) =>
  Effect.gen(function* () {
    const { initializing, guard } = yield* startingApi;
    const handshake = Promise.withResolvers<string>();
    const sent = { first: false };
    const startUpInterrupted = yield* Effect.raceFirst(
      guard(() => {
        sent.first = true;
        return handshake.promise;
      }, rejectedRequest).pipe(Effect.as(false)),
      Effect.replicateEffect(Effect.yieldNow, turns, { discard: true }).pipe(
        Effect.andThen(Effect.sync(() => Option.isSome(Ref.getUnsafe(initializing)))),
      ),
    );
    if (sent.first) {
      handshake.reject(new HandshakeFailed());
    }
    const next = yield* settledWithinSchedulerTurns(
      guard(() => Promise.resolve("answered"), rejectedRequest),
    );
    return { interruptedBeforeTheSend: startUpInterrupted && !sent.first, next };
  }).pipe(Effect.scoped, Effect.provideService(References.MaxOpsBeforeYield, 1));

export const releasesTheGateOfAStartUpRequestInterruptedBeforeItSends = Task.make({
  name: "a TypeScript start-up request interrupted at any point before or after it sends releases the start-up gate, so the next request sends and gets its answer",
  run: Effect.gen(function* () {
    const attempts = yield* Effect.forEach(
      Array.from({ length: SCHEDULER_TURNS_BEFORE_THE_INTERRUPT }, (_unused, turns) => turns),
      interruptedAfterSchedulerTurns,
    );
    expect(attempts.map(({ next }) => next)).toEqual(attempts.map(() => Option.some("answered")));
    expect(attempts.some(({ interruptedBeforeTheSend }) => interruptedBeforeTheSend)).toBe(true);
  }),
});

export const keepsAnAbandonedHandshakeSerializedUntilItFails = Task.make({
  name: "a TypeScript start-up request interrupted after it sends keeps later requests waiting until its handshake settles, and when the handshake fails without initializing, the next request takes over the start-up",
  run: Effect.gen(function* () {
    const { initialized, guard } = yield* startingApi;
    const handshake = Promise.withResolvers<string>();
    const handshakeSent = yield* Deferred.make<void>();
    const order = new Array<string>();
    yield* Effect.raceFirst(
      guard(() => {
        order.push("handshake sent");
        Deferred.doneUnsafe(handshakeSent, Effect.void);
        return handshake.promise;
      }, rejectedRequest),
      Deferred.await(handshakeSent),
    );
    const next = guard(() => {
      order.push("next sent");
      return Promise.resolve("answered");
    }, rejectedRequest);
    const failTheHandshake = Effect.andThen(
      Effect.yieldNow,
      Effect.sync(() => {
        order.push("handshake failed");
        handshake.reject(new HandshakeFailed());
      }),
    );
    expect(
      yield* settledWithinSchedulerTurns(
        Effect.all([next, failTheHandshake], { concurrency: "unbounded" }),
      ),
    ).toEqual(Option.some(["answered", undefined]));
    expect(order).toEqual(["handshake sent", "handshake failed", "next sent"]);
    expect(Deferred.isDoneUnsafe(initialized)).toBe(false);
  }).pipe(Effect.scoped),
});

export const sendsEveryWaiterAfterTheHandshakeInitializes = Task.make({
  name: "TypeScript requests that wait for a start-up handshake all send once it initializes the API",
  run: Effect.gen(function* () {
    const { initialized, guard } = yield* startingApi;
    const handshake = Promise.withResolvers<string>();
    const order = new Array<string>();
    const waiter = (name: string) =>
      guard(() => {
        order.push(`${name} sent`);
        return Promise.resolve(`${name} answered`);
      }, rejectedRequest);
    const owner = guard(() => {
      order.push("handshake sent");
      return handshake.promise;
    }, rejectedRequest);
    const initializeOnceBothWait = Effect.gen(function* () {
      yield* Effect.yieldNow;
      order.push("both wait");
      yield* Deferred.done(initialized, Exit.void);
      handshake.resolve("initialized");
    });
    expect(
      yield* settledWithinSchedulerTurns(
        Effect.all(
          [owner, waiter("first waiter"), waiter("second waiter"), initializeOnceBothWait],
          {
            concurrency: "unbounded",
          },
        ),
      ),
    ).toEqual(
      Option.some(["initialized", "first waiter answered", "second waiter answered", undefined]),
    );
    expect(order).toEqual([
      "handshake sent",
      "both wait",
      "first waiter sent",
      "second waiter sent",
    ]);
  }).pipe(Effect.scoped),
});
