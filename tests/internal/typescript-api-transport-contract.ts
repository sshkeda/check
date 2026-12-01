import { expect } from "bun:test";
import type { Readable } from "node:stream";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";
import type { Duration } from "effect";
import type { API } from "typescript/unstable/async";

import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { openTypeScriptProjects } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { typeScriptRequest } from "../../src/lib/tasks/shared/request-typescript-facts.ts";
import { typescriptApiChild } from "../../src/lib/tasks/shared/start-typescript-api-transport.ts";
import {
  openedApi,
  openedApiOn,
  TypeScriptApiLaunch,
} from "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  encodeFixtureJson,
  linkNodeModulesWithCheck,
  makeProject,
} from "../shared/checked-project.ts";
import { failureAsValue } from "../shared/failure-as-value.ts";
import { fakeTypeScriptApi, PARTIAL_REPLY } from "../shared/typescript-api-backend.ts";

const TYPE_SCRIPT_REQUEST_MODULE = new URL(
  "../../src/lib/tasks/shared/request-typescript-facts.ts",
  import.meta.url,
).href;
const TYPE_SCRIPT_API_MODULE = new URL(
  "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts",
  import.meta.url,
).href;
const TYPE_SCRIPT_TRANSPORT_MODULE = new URL(
  "../../src/lib/tasks/shared/start-typescript-api-transport.ts",
  import.meta.url,
).href;
const EARLY_ENDINGS = {
  "early-exit": { event: "exit", hasEnded: "child.exitCode !== null" },
  "early-signal": {
    event: "close",
    hasEnded: "child.signalCode !== null && child.stdout.destroyed",
  },
} as const;
const WATCHDOG = "2 minutes";

const parsed = (api: API, file: string) =>
  failureAsValue(typeScriptRequest(api, `parse ${file}`, () => api.parseConfigFile(file))).pipe(
    Effect.map((failure) => failure.message),
  );

const failuresOfConcurrentAndLaterParses = <Failure, Requirements>(
  fake: {
    readonly tsserverPath: string;
    readonly awaitLaunch: Effect.Effect<void, Failure, Requirements>;
  },
  concurrentFiles: readonly string[],
  requestDeadline: `${number} ${Duration.Unit}` = "10 minutes",
) =>
  Effect.gen(function* () {
    const api = yield* openedApi(new Map());
    yield* fake.awaitLaunch;
    const concurrent = yield* Effect.forEach(concurrentFiles, (file) => parsed(api, file), {
      concurrency: "unbounded",
    });
    const later = yield* parsed(api, "/project/later.json");
    return { concurrent, later };
  }).pipe(
    Effect.scoped,
    Effect.provideService(TypeScriptApiLaunch, {
      tsserverPath: fake.tsserverPath,
      requestDeadline,
    }),
  );

const failedToParse = (file: string, reason: string) =>
  `the TypeScript API failed to parse ${file}: ${reason}`;

export const pendingRequestsFailWhenTheProcessExits = Task.make({
  name: "when the TypeScript API process exits while requests wait, every waiting and later request fails with its exit code, nothing starts it again and no process is left",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("exit", "3");
      const files = ["/project/a.json", "/project/b.json", "/project/c.json"];
      const { concurrent, later } = yield* failuresOfConcurrentAndLaterParses(fake, files);
      const exited = "the TypeScript API process exited with code 23";
      expect(concurrent).toEqual(files.map((file) => failedToParse(file, exited)));
      expect(later).toBe(failedToParse("/project/later.json", exited));
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

export const pendingRequestsFailWhenTheProcessClosesItsOutput = Task.make({
  name: "when the TypeScript API process closes its output but stays alive, every waiting and later request fails, nothing starts it again and the process is stopped",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("close-output", "2");
      const files = ["/project/a.json", "/project/b.json"];
      const { concurrent, later } = yield* failuresOfConcurrentAndLaterParses(fake, files);
      const closed = "the TypeScript API process closed its output";
      expect(concurrent).toEqual(files.map((file) => failedToParse(file, closed)));
      expect(later).toBe(failedToParse("/project/later.json", closed));
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

export const closingNeverWaitsOnSnapshotReleases = Task.make({
  name: "closing a TypeScript API that still holds a snapshot finishes even though its process exits on any further request, and leaves no process",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("exit", "1");
      yield* Effect.gen(function* () {
        const api = yield* openedApi(new Map());
        yield* typeScriptRequest(api, "load the project", () =>
          api.updateSnapshot({ openProjects: ["/project/tsconfig.json"] }),
        );
      }).pipe(
        Effect.scoped,
        Effect.provideService(TypeScriptApiLaunch, {
          tsserverPath: fake.tsserverPath,
          requestDeadline: "10 minutes",
        }),
      );
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

export const unansweredRequestsFailAtTheDeadline = Task.make({
  name: "a TypeScript API request with no answer by the request deadline fails naming the deadline, later requests fail without a new process, and the silent process is stopped",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("silent", "1");
      const { concurrent, later } = yield* failuresOfConcurrentAndLaterParses(
        fake,
        ["/project/a.json"],
        "200 millis",
      );
      const unanswered = "the TypeScript API process did not answer within 200 millis";
      expect(concurrent).toEqual([failedToParse("/project/a.json", unanswered)]);
      expect(later).toBe(failedToParse("/project/later.json", unanswered));
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

const partialReplyRead = (output: Readable) =>
  Effect.callback<void>((resume) => {
    const read = { text: "" };
    const onData = (chunk: Buffer) => {
      read.text += chunk.toString("latin1");
      if (read.text.includes(PARTIAL_REPLY)) {
        resume(Effect.void);
      }
    };
    output.on("data", onData);
    return Effect.sync(() => {
      output.off("data", onData);
    });
  });

export const aPartialReplyFailsWaitingRequestsWhenTheProcessExits = Task.make({
  name: "when the TypeScript API process exits in the middle of a reply, the waiting and later requests fail with its exit code and no process is left",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("partial-frame", "1");
      const { waiting, later } = yield* Effect.gen(function* () {
        const started = yield* typescriptApiChild(fake.tsserverPath, false);
        const api = yield* openedApiOn(started, new Map());
        yield* fake.awaitLaunch;
        const [waitingFailure] = yield* Effect.all(
          [
            parsed(api, "/project/a.json"),
            partialReplyRead(started.child.stdout).pipe(Effect.andThen(fake.releasePartialReply)),
          ],
          { concurrency: "unbounded" },
        );
        const laterFailure = yield* parsed(api, "/project/later.json");
        return { waiting: waitingFailure, later: laterFailure };
      }).pipe(
        Effect.scoped,
        Effect.provideService(TypeScriptApiLaunch, {
          tsserverPath: fake.tsserverPath,
          requestDeadline: "10 minutes",
        }),
      );
      const exited = "the TypeScript API process exited with code 23";
      expect(waiting).toBe(failedToParse("/project/a.json", exited));
      expect(later).toBe(failedToParse("/project/later.json", exited));
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

export const aHeaderWithoutAnEndFailsTheSessionAtTheHeaderLimit = Task.make({
  name: "when the TypeScript API process sends a message header longer than the header limit, the waiting and later requests fail at once naming the limit and the process is stopped",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("long-header", "1");
      const { concurrent, later } = yield* failuresOfConcurrentAndLaterParses(fake, [
        "/project/a.json",
      ]);
      const tooLong = "the TypeScript API process sent a message header longer than 8192 bytes";
      expect(concurrent).toEqual([failedToParse("/project/a.json", tooLong)]);
      expect(later).toBe(failedToParse("/project/later.json", tooLong));
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

export const anInputFailureFailsTheNextRequestWithItsCause = Task.make({
  name: "when a write to the TypeScript API process input fails while the process stays alive, the next request fails at once naming the write failure, and the process is stopped",
  timeout: WATCHDOG,
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("stays-alive", "1");
      const failure = yield* Effect.gen(function* () {
        const started = yield* typescriptApiChild(fake.tsserverPath, false);
        const api = yield* openedApiOn(started, new Map());
        yield* fake.awaitLaunch;
        started.child.stdin.destroy(new Error("write EPIPE"));
        return yield* parsed(api, "/project/a.json");
      }).pipe(
        Effect.scoped,
        Effect.provideService(TypeScriptApiLaunch, {
          tsserverPath: fake.tsserverPath,
          requestDeadline: "10 minutes",
        }),
      );
      expect(failure).toBe(
        failedToParse(
          "/project/a.json",
          "the TypeScript API process stopped reading its input: write EPIPE",
        ),
      );
      expect(yield* fake.launched).toHaveLength(1);
      expect(yield* fake.living).toBe("");
    }),
  ),
});

const requestFailureAfterTheProcessStopsEarly = (mode: "early-exit" | "early-signal") =>
  Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const fake = yield* fakeTypeScriptApi(mode, "1");
      const ending = EARLY_ENDINGS[mode];
      const directory = yield* fileSystem.makeTempDirectoryScoped();
      yield* linkNodeModulesWithCheck(directory);
      yield* fileSystem.writeFileString(
        path.join(directory, "run.ts"),
        [
          'import { BunFileSystem, BunPath } from "@effect/platform-bun";',
          'import { Effect, Layer } from "effect";',
          `import { typeScriptRequest } from ${yield* encodeFixtureJson(TYPE_SCRIPT_REQUEST_MODULE)};`,
          `import { openedApiOn, TypeScriptApiLaunch } from ${yield* encodeFixtureJson(TYPE_SCRIPT_API_MODULE)};`,
          `import { typescriptApiChild } from ${yield* encodeFixtureJson(TYPE_SCRIPT_TRANSPORT_MODULE)};`,
          "const program = Effect.gen(function* () {",
          `  const started = yield* typescriptApiChild(${yield* encodeFixtureJson(fake.tsserverPath)}, false);`,
          "  const { child } = started;",
          "  yield* Effect.callback((resume) => {",
          `    if (${ending.hasEnded}) {`,
          "      resume(Effect.void);",
          "      return;",
          "    }",
          `    child.once(${yield* encodeFixtureJson(ending.event)}, () => resume(Effect.void));`,
          "  });",
          `  if (!(${ending.hasEnded})) {`,
          '    return "the process had not ended before Check attached its listeners";',
          "  }",
          "  const api = yield* openedApiOn(started, new Map());",
          '  return yield* typeScriptRequest(api, "parse /project/a.json", () => api.parseConfigFile("/project/a.json"));',
          "}).pipe(",
          "  Effect.scoped,",
          `  Effect.provideService(TypeScriptApiLaunch, { tsserverPath: ${yield* encodeFixtureJson(fake.tsserverPath)}, requestDeadline: "5 seconds" }),`,
          "  Effect.provide(Layer.merge(BunFileSystem.layer, BunPath.layer)),",
          '  Effect.match({ onFailure: (failure) => failure.message, onSuccess: () => "answered" }),',
          ");",
          "console.log(await Effect.runPromise(program));",
          "",
        ].join("\n"),
      );
      const printed = yield* Task.exec("bun", ["run.ts"], { cwd: directory });
      return printed.trim();
    }),
  );

export const startupNoticesAnExitBeforeTheListenersAttach = Task.make({
  name: "when the TypeScript API process exits before Check attaches its listeners, the next request fails naming its exit code instead of waiting",
  timeout: WATCHDOG,
  run: Effect.gen(function* () {
    const printed = yield* requestFailureAfterTheProcessStopsEarly("early-exit");
    expect(printed).toBe(
      failedToParse("/project/a.json", "the TypeScript API process exited with code 23"),
    );
  }),
});

export const startupNamesAnEarlySignalExitAfterTheOutputClosed = Task.make({
  name: "when the TypeScript API process exits on a signal and its output closes before Check attaches its listeners, the next request fails naming the signal",
  timeout: WATCHDOG,
  run: Effect.gen(function* () {
    const printed = yield* requestFailureAfterTheProcessStopsEarly("early-signal");
    expect(printed).toBe(
      failedToParse("/project/a.json", "the TypeScript API process exited on signal SIGTERM"),
    );
  }),
});

export const aStoppedProxyAndItsServerAreReaped = Task.make({
  name: "a source request that stops the TypeScript API proxy leaves neither the proxy nor its server alive",
  timeout: WATCHDOG,
  run: Effect.gen(function* () {
    const fake = yield* fakeTypeScriptApi("proxy", "getSourceFile");
    const { tsconfigFile } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      "index.ts": "export const ANSWER = 42;\n",
    });
    const failure = yield* openTypeScriptProjects(tsconfigFile).pipe(
      failureAsValue,
      Effect.scoped,
      Effect.provide(ProjectQueryCachesLive),
      Effect.provideService(TypeScriptApiLaunch, {
        tsserverPath: fake.tsserverPath,
        requestDeadline: "10 minutes",
      }),
    );
    expect(failure.message).toBe(
      "the TypeScript API failed to read a source file: the TypeScript API process exited with code 23",
    );
    const launched = yield* fake.launched;
    expect(launched.length).toBeGreaterThan(0);
    expect(yield* fake.real).toHaveLength(launched.length);
    expect(yield* fake.living).toBe("");
    expect(yield* fake.livingReal).toBe("");
  }).pipe(Effect.scoped),
});
