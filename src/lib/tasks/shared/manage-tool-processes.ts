import { spawn } from "node:child_process";

import type { Subprocess } from "bun";
import { Deferred, Effect } from "effect";

import { ToolNotStarted, ToolNotStopped } from "./project-config-and-tool-errors.ts";

const WINDOWS = "win32";
const FORCE_STOP = "SIGKILL";
const PIPED_TOOL_SHUTDOWN_LIMIT = "5 seconds";

const traceToolStart = (program: string, processId: number) =>
  Effect.withSpan(Effect.void, "start-tool-process", {
    attributes: { "process.executable.name": program, "process.pid": processId },
  });

const signalTheProcessGroup = (processId: number, signalChild: () => void) =>
  Effect.gen(function* () {
    if (process.platform === WINDOWS) {
      yield* Effect.try({
        try: () =>
          Bun.spawn(["taskkill", "/pid", `${processId}`, "/T", "/F"], {
            stdin: "ignore",
            stdout: "ignore",
            stderr: "ignore",
          }),
        catch: (cause) => new ToolNotStopped({ command: "taskkill", reason: String(cause) }),
      }).pipe(
        Effect.tap(({ pid }) => traceToolStart("taskkill", pid)),
        Effect.flatMap((taskkill) => Effect.promise(() => taskkill.exited)),
        Effect.catchTag("ToolNotStopped", () => Effect.void),
      );
      signalChild();
    } else {
      yield* Effect.try({
        try: () => process.kill(-processId, FORCE_STOP),
        catch: (cause) => new ToolNotStopped({ command: "kill", reason: String(cause) }),
      }).pipe(Effect.catchTag("ToolNotStopped", () => Effect.void));
    }
  });

const childrenWhoseGroupWasSignalled = new WeakSet<Subprocess>();

const signalTheProcessGroupOfOnce = (child: Subprocess) =>
  Effect.suspend(() => {
    if (childrenWhoseGroupWasSignalled.has(child)) {
      return Effect.void;
    }
    childrenWhoseGroupWasSignalled.add(child);
    return signalTheProcessGroup(child.pid, () => {
      child.kill();
    });
  }).pipe(Effect.uninterruptible);

const stopTheProcessGroupOf = (child: Subprocess) =>
  signalTheProcessGroupOfOnce(child).pipe(Effect.andThen(Effect.promise(() => child.exited)));

export const exitCodeAfterStoppingDescendants = (child: Subprocess) =>
  Effect.promise(() => child.exited).pipe(
    Effect.tap(() =>
      process.platform === WINDOWS ? Effect.void : signalTheProcessGroupOfOnce(child),
    ),
  );

export const spawnedTool = (
  program: string,
  command: string,
  binary: string,
  toolArguments: readonly string[],
  standardOutput: number,
  workingDirectory?: string,
  environment?: Record<string, string>,
  standardInput?: Uint8Array,
) =>
  Effect.acquireRelease(
    Effect.try({
      try: () =>
        Bun.spawn([binary, ...toolArguments], {
          ...(workingDirectory === undefined ? {} : { cwd: workingDirectory }),
          env: { ...process.env, ...environment },
          detached: process.platform !== WINDOWS,
          stdin: standardInput ?? "ignore",
          stdout: standardOutput,
          stderr: "pipe",
        }),
      catch: (cause) =>
        new ToolNotStarted({
          command,
          reason:
            cause instanceof Error ? cause.message : "the spawn threw a value that is not an Error",
        }),
    }).pipe(Effect.tap(({ pid }) => traceToolStart(program, pid))),
    stopTheProcessGroupOf,
  );

const toolLaunchFailure = (command: string, reason: string) =>
  new ToolNotStarted({ command, reason });

export const spawnedPipedTool = (
  command: string,
  binary: string,
  toolArguments: readonly string[],
) =>
  Effect.gen(function* () {
    const started = yield* Deferred.make<void, ToolNotStarted>();
    const exited = yield* Deferred.make<void>();
    const child = yield* Effect.acquireRelease(
      Effect.try({
        try: () => {
          const launched = spawn(binary, toolArguments, {
            detached: process.platform !== WINDOWS,
            stdio: ["pipe", "pipe", "inherit"],
          });
          launched.once("spawn", () => {
            Deferred.doneUnsafe(started, Effect.void);
          });
          launched.on("error", (cause) => {
            Deferred.doneUnsafe(started, Effect.fail(toolLaunchFailure(command, String(cause))));
          });
          launched.once("close", () => {
            Deferred.doneUnsafe(exited, Effect.void);
          });
          return launched;
        },
        catch: (cause) => toolLaunchFailure(command, String(cause)),
      }),
      (launched) =>
        Effect.gen(function* () {
          if (launched.pid !== undefined) {
            yield* signalTheProcessGroup(launched.pid, () => {
              launched.kill(FORCE_STOP);
            });
          }
          yield* Deferred.await(exited);
        }).pipe(Effect.timeoutOption(PIPED_TOOL_SHUTDOWN_LIMIT)),
    );
    yield* Deferred.await(started);
    return {
      child,
      stop: () => child.kill(FORCE_STOP),
    };
  });
