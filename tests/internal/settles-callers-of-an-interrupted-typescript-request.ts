import { expect } from "bun:test";
import type { Readable } from "node:stream";

import { Task } from "@sshkeda/task";
import { Deferred, Effect, Exit } from "effect";
import type { API } from "typescript/unstable/async";

import { typeScriptRequest } from "../../src/lib/tasks/shared/request-typescript-facts.ts";
import { typescriptApiChild } from "../../src/lib/tasks/shared/start-typescript-api-transport.ts";
import {
  openedApiOn,
  TypeScriptApiLaunch,
} from "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts";
import { fakeTypeScriptApi, HELD_REPLY_START } from "../shared/typescript-api-backend.ts";

const WATCHDOG = "2 minutes";

const BOTH_CALLERS = 2;

const parsed = (api: API, file: string) =>
  typeScriptRequest(api, `parse ${file}`, () => api.parseConfigFile(file));

const watchForTheHeldReply = (output: Readable) =>
  Effect.gen(function* () {
    const heldReplyRead = yield* Deferred.make<void>();
    const read = { text: "" };
    const onData = (chunk: Buffer) => {
      read.text += chunk.toString("latin1");
      if (read.text.includes(HELD_REPLY_START)) {
        Deferred.doneUnsafe(heldReplyRead, Effect.void);
      }
    };
    yield* Effect.acquireRelease(
      Effect.sync(() => output.on("data", onData)),
      () => Effect.sync(() => output.off("data", onData)),
    );
    return { read: Deferred.await(heldReplyRead) };
  });

const groupIsAlive = (group: number) =>
  Task.exec("sh", [
    "-c",
    'if kill -0 "-$1" 2>/dev/null; then echo alive; fi',
    "group",
    String(group),
  ]).pipe(Effect.map((printed) => printed.trim() === "alive"));

export const settlesTheCallersOfAnInterruptedRequest = Task.make({
  name: "interrupting a TypeScript request while the relay holds an incomplete reply to it settles that caller at once and a second waiting caller with its answer, a fresh request afterwards gets its answer, and closing the session leaves nothing of the tool's process group alive",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("hold-a-reply", "1");
      const session = yield* Effect.gen(function* () {
        const started = yield* typescriptApiChild(fake.tsserverPath, false);
        const api = yield* openedApiOn(started, new Map());
        yield* fake.awaitLaunch;
        const heldReply = yield* watchForTheHeldReply(started.child.stdout);
        const firstCallerInterrupted = yield* Deferred.make<void>();
        const interruptTheFirstCaller = yield* Deferred.make<void>();
        const firstCallerSettled = yield* Deferred.make<void>();
        const firstCall = parsed(api, "/project/first.json").pipe(
          Effect.onInterrupt(() => Deferred.done(firstCallerInterrupted, Exit.void)),
        );
        const secondCallWhileTheFirstIsInterrupted = Effect.gen(function* () {
          yield* heldReply.read;
          const [answer] = yield* Effect.all(
            [
              parsed(api, "/project/second.json"),
              Effect.gen(function* () {
                yield* fake.awaitReceivedRequests(BOTH_CALLERS);
                yield* Deferred.done(interruptTheFirstCaller, Exit.void);
                yield* Deferred.await(firstCallerSettled);
                yield* fake.releaseHeldReply;
              }),
            ],
            { concurrency: "unbounded" },
          );
          return answer;
        });
        const [, secondAnswer] = yield* Effect.all(
          [
            Effect.raceFirst(firstCall, Deferred.await(interruptTheFirstCaller)).pipe(
              Effect.andThen(Deferred.done(firstCallerSettled, Exit.void)),
            ),
            secondCallWhileTheFirstIsInterrupted,
          ],
          { concurrency: "unbounded" },
        );
        const firstWasInterrupted = Deferred.isDoneUnsafe(firstCallerInterrupted);
        const freshAnswer = yield* parsed(api, "/project/fresh.json");
        const group = started.child.pid ?? 0;
        return {
          groupWasAliveInTheSession: yield* groupIsAlive(group),
          firstWasInterrupted,
          secondAnswer,
          freshAnswer,
          group,
        };
      }).pipe(
        Effect.scoped,
        Effect.provideService(TypeScriptApiLaunch, {
          tsserverPath: fake.tsserverPath,
          requestDeadline: "10 minutes",
        }),
      );
      expect({
        groupWasAliveInTheSession: session.groupWasAliveInTheSession,
        firstWasInterrupted: session.firstWasInterrupted,
        secondAnswer: session.secondAnswer,
        freshAnswer: session.freshAnswer,
      }).toEqual({
        groupWasAliveInTheSession: true,
        firstWasInterrupted: true,
        secondAnswer: { options: {}, fileNames: ["/project/second.json"] },
        freshAnswer: { options: {}, fileNames: ["/project/fresh.json"] },
      });
      expect(yield* fake.launched).toEqual([String(session.group)]);
      expect(yield* fake.grandchildren).toHaveLength(1);
      expect(yield* fake.living).toBe("");
      expect(yield* groupIsAlive(session.group)).toBe(false);
    }),
  ),
});
