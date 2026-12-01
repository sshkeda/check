import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import {
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import { FORMAT_CONFIG_TEXT, makeProject } from "../shared/checked-project.ts";
import { traceFileOf } from "../shared/run-task-files.ts";

const keepsTaskStateOutOfHome = (printed: string, home: string) =>
  Task.make({
    name: "the trace file exists and HOME has no .sshkeda-task directory",
    run: Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      expect(yield* fileSystem.exists(traceFileOf(printed))).toBe(true);
      expect(yield* fileSystem.exists(path.join(home, ".sshkeda-task"))).toBe(false);
    }),
  });

export const checksWithAnExplicitTaskStateDirectory = Task.make({
  name: "the Check command passes and reports a run inside the supplied task state directory",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const home = yield* fileSystem.makeTempDirectoryScoped();
    const { directory, taskStateDirectory } = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
        "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
        "package.json": '{ "name": "checked", "type": "module", "main": "./src/index.ts" }\n',
        "src/index.ts": "export const COUNT = 1;\n",
      },
      undefined,
      { files: ["src/index.ts"], include: [] },
    );
    yield* Task.exec("bun", ["fmt", "."], { cwd: directory });
    const { printed, ...output } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
      environment: { HOME: home },
    });
    expect(output).toEqual(FULL_CHECK_PASSED);
    expect(printed).toContain(`run: ${path.join(taskStateDirectory, "runs")}/`);
    yield* keepsTaskStateOutOfHome(printed, home);
  }).pipe(Effect.scoped),
});
