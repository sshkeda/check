import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Layer, PlatformError } from "effect";

import {
  openedApi,
  TypeScriptApiLaunch,
} from "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts";
import { failureAsValue } from "../shared/failure-as-value.ts";
import { fakeTypeScriptApi } from "../shared/typescript-api-backend.ts";

const refusal = (description: string) =>
  PlatformError.systemError({
    _tag: "Unknown",
    module: "FileSystem",
    method: "makeTempDirectoryScoped",
    description,
  });

export const aFailedRelayStopsTheTypeScriptProcessAtOnce = Task.make({
  name: "when Check cannot set up the relay after the TypeScript API process started, the open fails and the process is stopped before the opening scope closes",
  timeout: "2 minutes",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fake = yield* fakeTypeScriptApi("stays-alive", "1");
      const fileSystem = yield* FileSystem.FileSystem;
      const launchServices = yield* Effect.context<Effect.Services<typeof fake.awaitLaunch>>();
      const relayDirectoryRefused = Layer.succeed(FileSystem.FileSystem, {
        ...fileSystem,
        makeTempDirectoryScoped: () =>
          fake.awaitLaunch.pipe(
            Effect.provideContext(launchServices),
            Effect.mapError((failure) => refusal(failure.message)),
            Effect.andThen(Effect.fail(refusal("no space left for another directory"))),
          ),
      });
      const living = yield* Effect.gen(function* () {
        const failure = yield* failureAsValue(openedApi(new Map()));
        return { failure: failure.message, living: yield* fake.living };
      }).pipe(
        Effect.scoped,
        Effect.provide(relayDirectoryRefused),
        Effect.provideService(TypeScriptApiLaunch, {
          tsserverPath: fake.tsserverPath,
          requestDeadline: "10 minutes",
        }),
      );
      expect(living).toEqual({
        failure:
          "the TypeScript API failed to start: Unknown: FileSystem.makeTempDirectoryScoped: no space left for another directory",
        living: "",
      });
    }),
  ),
});
