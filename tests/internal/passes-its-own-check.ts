import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem } from "effect";

import { checkOutput, FULL_CHECK_PASSED } from "../shared/check-output.ts";

export const passesItsOwnCheck = Task.make({
  name: "check",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const output = yield* checkOutput({
      command: "bun scripts/check.ts",
      directory: process.cwd(),
      taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped(),
    });
    expect(output).toEqual(FULL_CHECK_PASSED);
  }).pipe(Effect.scoped),
});
