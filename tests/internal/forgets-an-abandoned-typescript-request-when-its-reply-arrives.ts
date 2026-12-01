import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Deferred, Effect, Exit, Function, Option, Ref } from "effect";

import type { TypeScriptApiProcessStopped } from "../../src/lib/tasks/shared/project-config-and-tool-errors.ts";
import { guardRequests } from "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts";
import { rejectedRequest } from "../shared/rejected-request.ts";

const NO_DEADLINES = { started: Function.constVoid, completed: Function.constVoid };
const SENT_REQUESTS = { abandoned: 1, both: 2 } as const;

export const anAbandonedRequestIsForgottenWhenItsReplyArrives = Task.make({
  name: "a TypeScript request whose caller was interrupted lets the relay forget its record once the reply arrives, so later requests prune every record they passed",
  run: Effect.gen(function* () {
    const stopped = yield* Deferred.make<never, TypeScriptApiProcessStopped>();
    const initialized = yield* Deferred.make<void>();
    yield* Deferred.done(initialized, Exit.void);
    const initializing = yield* Ref.make(Option.none<Deferred.Deferred<void>>());
    const wire = { requests: 0, forgottenThrough: new Array<number>() };
    const { guard, drained } = guardRequests(
      stopped,
      initialized,
      initializing,
      NO_DEADLINES,
      {
        count: () => wire.requests,
        forgetThrough: (sequence) => {
          wire.forgottenThrough.push(sequence);
        },
      },
      yield* Effect.scope,
    );
    const lateReply = Promise.withResolvers<string>();
    const sent = yield* Deferred.make<void>();
    yield* Effect.raceFirst(
      guard(() => {
        wire.requests += 1;
        Deferred.doneUnsafe(sent, Effect.void);
        return lateReply.promise;
      }, rejectedRequest),
      Deferred.await(sent),
    );
    lateReply.resolve("answered after its caller left");
    yield* drained;
    yield* guard(() => {
      wire.requests += 1;
      return Promise.resolve("answered");
    }, rejectedRequest);
    expect(wire.forgottenThrough).toEqual([SENT_REQUESTS.abandoned, SENT_REQUESTS.both]);
  }).pipe(Effect.scoped),
});
