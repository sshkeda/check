import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { encodeFixtureJson, linkNodeModulesWithCheck } from "../shared/checked-project.ts";

const RUN_TOOLS_MODULE = new URL(
  "../../src/lib/tasks/shared/run-tools-and-decode-their-reports.ts",
  import.meta.url,
).href;

export const signalsAToolsProcessGroupOnce = Task.make({
  name: "a tool run that ends normally signals the tool's process group once, after the tool exits, and not again when its scope closes",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    yield* linkNodeModulesWithCheck(directory);
    yield* fileSystem.writeFileString(
      path.join(directory, "run.ts"),
      [
        'import { BunServices } from "@effect/platform-bun";',
        'import { Effect } from "effect";',
        `import { runTool } from ${yield* encodeFixtureJson(RUN_TOOLS_MODULE)};`,
        "const signalledGroups: number[] = [];",
        "const kill = process.kill.bind(process);",
        "process.kill = (processId: number, signal?: string | number) => {",
        "  if (processId < 0) {",
        "    signalledGroups.push(-processId);",
        "  }",
        "  return kill(processId, signal);",
        "};",
        'await Effect.runPromise(runTool("probe", "sh", ["-c", "exit 0"]).pipe(Effect.provide(BunServices.layer)));',
        "console.log(JSON.stringify(signalledGroups.map((group) => group === signalledGroups[0])));",
        "",
      ].join("\n"),
    );
    const printed = yield* Task.exec("bun", ["run.ts"], { cwd: directory });
    expect(printed.trim()).toBe("[true]");
  }).pipe(Effect.scoped),
});
