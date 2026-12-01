import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { spawnedTool } from "../../src/lib/tasks/shared/manage-tool-processes.ts";
import { ToolStoppedBySignal } from "../../src/lib/tasks/shared/project-config-and-tool-errors.ts";
import { runTool } from "../../src/lib/tasks/shared/run-tools-and-decode-their-reports.ts";
import { encodeFixtureJson, linkNodeModulesWithCheck } from "../shared/checked-project.ts";
import { failureAsValue } from "../shared/failure-as-value.ts";

const CHILD_ARGUMENTS = ["-e", "await Bun.sleep(10000);"] as const;
const STANDARD_OUTPUT = 1;
const OWNER_RUNS = 0o700;
const ENUM_ADAPTER_MODULE = new URL(
  "../../src/lib/tasks/lib/lint-with-oxlint/internal/check-unsafe-enum-assignments.ts",
  import.meta.url,
).href;
const ENUM_BACKEND_STOPPED_WHILE_A_DESCENDANT_HOLDS_STANDARD_ERROR = `#!/bin/sh
cat >/dev/null
sleep 120 >/dev/null &
echo "backend fatal detail" >&2
kill -TERM $$
`;

export const toolProcessStopsWhenTheScopeCloses = Task.make({
  name: "the platform adapter stops a live tool and waits for its exit when the scope closes",
  run: Effect.gen(function* () {
    const child = yield* Effect.scoped(
      spawnedTool("bun", "bun -e", process.execPath, CHILD_ARGUMENTS, STANDARD_OUTPUT),
    );
    const code = yield* Effect.promise(() => child.exited);
    if (process.platform === "win32") {
      expect(code).not.toBe(0);
    } else {
      expect(child.signalCode).toBe("SIGKILL");
    }
  }),
});

export const signalExitsKeepTheToolOutput = Task.make({
  name: "a tool stopped by a signal fails with the output it wrote before the signal",
  run: Effect.gen(function* () {
    const failure = yield* failureAsValue(
      runTool("probe", "sh", [
        "-c",
        'echo "partial report"; echo "backend fatal detail" >&2; kill -TERM $$',
      ]),
    );
    expect(failure).toBeInstanceOf(ToolStoppedBySignal);
    expect(failure).toMatchObject({
      signal: "SIGTERM",
      standardOutput: "partial report\n",
      standardError: "backend fatal detail",
    });
    expect(failure.message).toBe("probe was stopped by signal SIGTERM\nbackend fatal detail");
  }),
});

export const signalExitsPrintTheStandardOutputWhenStandardErrorIsEmpty = Task.make({
  name: "a tool stopped by a signal that wrote its explanation only to standard output fails with that output",
  run: Effect.gen(function* () {
    const failure = yield* failureAsValue(
      runTool("probe", "sh", ["-c", 'echo "only explanation"; kill -TERM $$']),
    );
    expect(failure).toBeInstanceOf(ToolStoppedBySignal);
    expect(failure.message).toBe("probe was stopped by signal SIGTERM\nonly explanation");
  }),
});

export const aDescendantHoldingStandardErrorDoesNotKeepTheRunOpen = Task.make({
  name: "a tool run ends when the tool exits, even while a descendant still holds its standard error",
  timeout: "20 seconds",
  run: Effect.gen(function* () {
    const { standardOutput, standardError } = yield* runTool("probe", "sh", [
      "-c",
      'sleep 120 >/dev/null & echo "report"; echo "warning" >&2',
    ]);
    expect(standardOutput).toBe("report\n");
    expect(standardError).toBe("warning\n");
  }),
});

export const aSignalledEnumBackendFailsWhileADescendantHoldsStandardError = Task.make({
  name: "an enum backend stopped by a signal fails with its standard error at once, even while a descendant still holds its standard error",
  timeout: "20 seconds",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    yield* linkNodeModulesWithCheck(directory);
    const backend = path.join(directory, "tsgolint");
    yield* fileSystem.writeFileString(
      backend,
      ENUM_BACKEND_STOPPED_WHILE_A_DESCENDANT_HOLDS_STANDARD_ERROR,
    );
    yield* fileSystem.chmod(backend, OWNER_RUNS);
    yield* fileSystem.writeFileString(
      path.join(directory, "run.ts"),
      [
        'import { BunServices } from "@effect/platform-bun";',
        'import { Effect } from "effect";',
        `import { checkUnsafeEnumAssignmentsWith } from ${yield* encodeFixtureJson(ENUM_ADAPTER_MODULE)};`,
        `const program = checkUnsafeEnumAssignmentsWith(${yield* encodeFixtureJson(backend)}, ${yield* encodeFixtureJson(directory)}, ["index.ts"]).pipe(`,
        "  Effect.provide(BunServices.layer),",
        "  Effect.match({",
        String.raw`    onFailure: (failure) => failure.reportedErrors.map(({ tag, message }) => tag + ": " + message).join("\n"),`,
        '    onSuccess: () => "passed",',
        "  }),",
        ");",
        "console.log(await Effect.runPromise(program));",
        "",
      ].join("\n"),
    );
    const printed = yield* Task.exec("bun", ["run.ts"], { cwd: directory });
    expect(printed.trim()).toBe(
      "ToolStoppedBySignal: tsgolint was stopped by signal SIGTERM\nbackend fatal detail",
    );
  }).pipe(Effect.scoped),
});
