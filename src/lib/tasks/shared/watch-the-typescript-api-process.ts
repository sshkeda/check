import {
  Cause,
  Clock,
  Context,
  Deferred,
  Duration,
  Effect,
  Exit,
  Fiber,
  Option,
  Queue,
  Ref,
  Scope,
} from "effect";
import { API } from "typescript/unstable/async";
import type { Program } from "typescript/unstable/async";

import { TypeScriptApiProcessStopped } from "./project-config-and-tool-errors.ts";
import { ownTypeScriptRequests } from "./request-typescript-facts.ts";
import { typeScriptApiPipe, typescriptApiChild } from "./start-typescript-api-transport.ts";

const TYPESCRIPT_REQUEST_DEADLINE = "10 minutes";
const OUTPUT_SHUTDOWN_LIMIT = "5 seconds";
const OUTPUT_CLOSED = "the TypeScript API process closed its output";
const FORCE_STOP = "SIGKILL";
const ZERO_NANOSECONDS = 0n;

export const TypeScriptApiLaunch = Context.Reference<{
  readonly tsserverPath?: string;
  readonly requestDeadline: `${number} ${Duration.Unit}`;
}>("@sshkeda/check/TypeScriptApiLaunch", {
  defaultValue: () => ({ requestDeadline: TYPESCRIPT_REQUEST_DEADLINE }),
});

const watchRequestDeadlines = (
  stopped: Deferred.Deferred<never, TypeScriptApiProcessStopped>,
  requestDeadline: `${number} ${Duration.Unit}`,
  stopWith: (reason: string) => void,
) =>
  Effect.gen(function* () {
    const clock = yield* Clock.Clock;
    const wake = yield* Queue.sliding<true>(1);
    const deadlines = new Map<symbol, bigint>();
    const limit = Duration.toNanos(requestDeadline);
    const whenStopped = Deferred.await(stopped).pipe(
      Effect.catchTag("TypeScriptApiProcessStopped", () => Effect.void),
    );
    const watch = (): Effect.Effect<void> =>
      Effect.suspend(() => {
        if (Deferred.isDoneUnsafe(stopped)) {
          return Effect.void;
        }
        const oldest = deadlines.values().next().value;
        if (oldest === undefined) {
          return Effect.raceFirst(Effect.asVoid(Queue.take(wake)), whenStopped).pipe(
            Effect.andThen(watch),
          );
        }
        const remaining = oldest - clock.monotonicTimeNanosUnsafe();
        if (remaining <= ZERO_NANOSECONDS) {
          return Effect.sync(() => {
            stopWith(`the TypeScript API process did not answer within ${requestDeadline}`);
          });
        }
        return whenStopped.pipe(
          Effect.timeoutOption(Duration.nanos(remaining)),
          Effect.andThen(watch),
        );
      });
    yield* Effect.forkScoped(watch());
    return {
      started: (ticket: symbol) => {
        if (Option.isNone(limit)) {
          return;
        }
        const wakesWatch = deadlines.size === 0;
        deadlines.set(ticket, clock.monotonicTimeNanosUnsafe() + limit.value);
        if (wakesWatch) {
          Queue.offerUnsafe(wake, true);
        }
      },
      completed: (ticket: symbol) => {
        deadlines.delete(ticket);
      },
    };
  });

export const guardRequests = (
  stopped: Deferred.Deferred<never, TypeScriptApiProcessStopped>,
  initialized: Deferred.Deferred<void>,
  initializing: Ref.Ref<Option.Option<Deferred.Deferred<void>>>,
  deadlines: Effect.Success<ReturnType<typeof watchRequestDeadlines>>,
  wire: { readonly count: () => number; readonly forgetThrough: (sequence: number) => void },
  scope: Scope.Scope,
) => {
  const pending = new Map<
    symbol,
    { readonly promise: Promise<unknown>; readonly startedAfter: number }
  >();
  const afterStop = Deferred.await(stopped);
  const forgetRequest = (ticket: symbol) => {
    pending.delete(ticket);
    const earliest = pending.values().next().value;
    wire.forgetThrough(earliest?.startedAfter ?? wire.count());
  };
  const settled = (
    ticket: symbol,
    outcome: Exit.Exit<unknown, unknown>,
    release: Effect.Effect<void>,
  ) => {
    const forget = Effect.sync(() => {
      forgetRequest(ticket);
    });
    const interrupted = Exit.isFailure(outcome) && Cause.hasInterruptsOnly(outcome.cause);
    const abandoned = interrupted ? pending.get(ticket) : undefined;
    if (abandoned === undefined) {
      return Effect.andThen(interrupted ? Effect.void : forget, release);
    }
    return Effect.tryPromise({ try: () => abandoned.promise, catch: String }).pipe(
      Effect.ignore,
      Effect.andThen(forget),
      Effect.andThen(release),
      Effect.forkIn(scope, { startImmediately: true }),
      Effect.asVoid,
    );
  };
  const guard = <Value, Failure>(
    request: () => Promise<Value>,
    rejected: (cause: unknown) => Failure,
  ) => {
    const sendNow = (ticket: symbol) =>
      Effect.gen(function* () {
        if (Deferred.isDoneUnsafe(stopped)) {
          return yield* afterStop;
        }
        return yield* Effect.tryPromise({
          try: () => {
            const startedAfter = wire.count();
            const promise = request();
            pending.set(ticket, { promise, startedAfter });
            return promise;
          },
          catch: rejected,
        });
      });
    const send = (ticket: symbol): Effect.Effect<Value, Failure | TypeScriptApiProcessStopped> =>
      Effect.gen(function* () {
        if (Deferred.isDoneUnsafe(stopped)) {
          return yield* afterStop;
        }
        if (Deferred.isDoneUnsafe(initialized)) {
          return yield* sendNow(ticket).pipe(
            Effect.onExit((outcome) => settled(ticket, outcome, Effect.void)),
          );
        }
        const startUp = yield* Deferred.make<void>();
        const releaseStartUp = Ref.update(initializing, (current) => {
          const isThisStartUp = Option.isSome(current) && current.value === startUp;
          return isThisStartUp ? Option.none() : current;
        }).pipe(Effect.andThen(Deferred.done(startUp, Exit.void)), Effect.asVoid);
        return yield* Effect.uninterruptibleMask((restore) =>
          Effect.gen(function* () {
            const earlier = yield* Ref.modify(initializing, (first) => [
              first,
              Option.isSome(first) ? first : Option.some(startUp),
            ]);
            if (Option.isSome(earlier)) {
              yield* restore(Deferred.await(earlier.value));
              return yield* restore(send(ticket));
            }
            return yield* restore(sendNow(ticket)).pipe(
              Effect.onExit((outcome) => settled(ticket, outcome, releaseStartUp)),
            );
          }),
        );
      });
    return Effect.suspend(() => {
      const ticket = Symbol();
      return Effect.gen(function* () {
        deadlines.started(ticket);
        return yield* send(ticket);
      }).pipe(
        Effect.ensuring(
          Effect.sync(() => {
            deadlines.completed(ticket);
          }),
        ),
      );
    }).pipe(
      Effect.matchEffect({
        onFailure: (failure) => (Deferred.isDoneUnsafe(stopped) ? afterStop : Effect.fail(failure)),
        onSuccess: (value) => (Deferred.isDoneUnsafe(stopped) ? afterStop : Effect.succeed(value)),
      }),
    );
  };
  const drained = Effect.suspend(() =>
    Effect.forEach(
      [...pending.values()],
      ({ promise }) => Effect.tryPromise({ try: () => promise, catch: String }).pipe(Effect.ignore),
      { concurrency: "unbounded", discard: true },
    ),
  );
  return { guard, drained };
};

export const openedApiOn = (
  { child, stop }: Effect.Success<ReturnType<typeof typescriptApiChild>>,
  sourceTextOverrides: ReadonlyMap<string, string>,
) =>
  Effect.gen(function* () {
    const { requestDeadline } = yield* TypeScriptApiLaunch;
    const stopped = yield* Deferred.make<never, TypeScriptApiProcessStopped>();
    const initialized = yield* Deferred.make<void>();
    const initializing = yield* Ref.make(Option.none<Deferred.Deferred<void>>());
    const wakeInitializingRequests = () => {
      const waiting = Ref.getUnsafe(initializing);
      if (Option.isSome(waiting)) {
        Deferred.doneUnsafe(waiting.value, Effect.void);
      }
    };
    const exited = yield* Deferred.make<void>();
    const closedOutput = yield* Deferred.make<void>();
    const stopWith = (reason: string) => {
      Deferred.doneUnsafe(stopped, Effect.fail(new TypeScriptApiProcessStopped({ reason })));
      stop();
    };
    const output = { closed: false };
    const onExit = (code: number | null, signal: NodeJS.Signals | null) => {
      const closedByCheck = output.closed && signal === FORCE_STOP;
      const signalReason = closedByCheck
        ? OUTPUT_CLOSED
        : `the TypeScript API process exited on signal ${signal}`;
      const reason =
        code === null ? signalReason : `the TypeScript API process exited with code ${code}`;
      Deferred.doneUnsafe(stopped, Effect.fail(new TypeScriptApiProcessStopped({ reason })));
      Deferred.doneUnsafe(exited, Effect.void);
    };
    const onOutputClosed = () => {
      output.closed = true;
      stop();
      Deferred.doneUnsafe(closedOutput, Effect.void);
    };
    child.once("exit", onExit);
    child.on("error", (error) => {
      stopWith(`the TypeScript API process failed: ${error.message}`);
    });
    child.stdout.once("close", onOutputClosed);
    const hasExited = child.exitCode !== null || child.signalCode !== null;
    if (hasExited) {
      onExit(child.exitCode, child.signalCode);
    }
    if (child.stdout.destroyed) {
      onOutputClosed();
    }
    yield* Effect.forkScoped(
      Deferred.await(closedOutput).pipe(
        Effect.andThen(
          Deferred.await(exited).pipe(
            Effect.timeoutOrElse({
              duration: OUTPUT_SHUTDOWN_LIMIT,
              orElse: () =>
                Effect.sync(() => {
                  stopWith(OUTPUT_CLOSED);
                }),
            }),
          ),
        ),
      ),
    );
    const work = { requests: 0 };
    const relay = yield* typeScriptApiPipe(
      child,
      sourceTextOverrides,
      stopWith,
      (isInitialized) => {
        work.requests += 1;
        const firstReadyRequest = isInitialized && Deferred.doneUnsafe(initialized, Effect.void);
        if (firstReadyRequest) {
          wakeInitializingRequests();
        }
        return work.requests;
      },
    );
    const api = new API({ pipe: relay.pipe });
    const deadlines = yield* watchRequestDeadlines(stopped, requestDeadline, stopWith);
    const { guard, drained } = guardRequests(
      stopped,
      initialized,
      initializing,
      deadlines,
      { count: () => work.requests, forgetThrough: relay.forgetRequestsThrough },
      yield* Effect.scope,
    );
    ownTypeScriptRequests(api, guard);
    const closed = yield* Effect.forkScoped(
      Deferred.await(stopped).pipe(
        Effect.flip,
        Effect.tap(({ reason }) =>
          Effect.sync(() => {
            relay.discardChildTraffic(reason);
            wakeInitializingRequests();
          }),
        ),
        Effect.andThen(drained),
        Effect.andThen(Effect.promise(() => api.close())),
        Effect.ensuring(Effect.sync(relay.close)),
      ),
    );
    yield* Effect.addFinalizer(() =>
      Effect.sync(() => {
        stopWith("the TypeScript API was closed");
      }).pipe(
        Effect.andThen(Fiber.join(closed)),
        Effect.ensuring(
          Effect.suspend(() =>
            Effect.withSpan(Effect.void, "typescript-api-requests", {
              attributes: { "check.typescript.requests": work.requests },
            }),
          ),
        ),
      ),
    );
    return api;
  });

export const openedApi = (sourceTextOverrides: ReadonlyMap<string, string>) =>
  Effect.gen(function* () {
    const { tsserverPath } = yield* TypeScriptApiLaunch;
    const startup = yield* Scope.fork(yield* Effect.scope);
    return yield* typescriptApiChild(tsserverPath, sourceTextOverrides.size > 0).pipe(
      Effect.flatMap((started) => openedApiOn(started, sourceTextOverrides)),
      Scope.provide(startup),
      Effect.onError((cause) => Scope.close(startup, Exit.failCause(cause))),
    );
  });

export const shareSourceFileRequests = (
  read: Program["getSourceFile"],
): Program["getSourceFile"] => {
  const pending = new Map<string, ReturnType<typeof read>>();
  return (file) => {
    if (typeof file !== "string") {
      return read(file);
    }
    const request =
      pending.get(file) ??
      Effect.runPromise(
        Effect.promise(() => read(file)).pipe(
          Effect.ensuring(
            Effect.sync(() => {
              pending.delete(file);
            }),
          ),
        ),
      );
    pending.set(file, request);
    return request;
  };
};
