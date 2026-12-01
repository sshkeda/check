import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject, stagedCheckModule, writtenFiles } from "../shared/checked-project.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const BATCH_REPORT = {
  diagnostics: [
    {
      message: "Unexpected console statement.",
      code: "eslint(no-console)",
      severity: "error",
      filename: "src/a.ts",
      labels: [{ span: { offset: 0, length: 1, line: 1, column: 1 } }],
    },
  ],
} as const;

const fixtureOxlint = (
  report: string,
) => `const files = process.argv.slice(process.argv.indexOf("--") + 1);
if (files.some((file) => file.includes("\\\\"))) {
  console.log("oxlint stopped before it wrote a report");
  console.error("oxlint cannot lint this batch");
  process.exit(2);
}
console.log(${report});
process.exit(1);
`;

export const keepsTheExitAndEarlierBatchesWhenABackslashBatchIsUnreadable = Task.make({
  name: "when oxlint exits with an unreadable report for a batch of a backslash path, check prints the exit code, standard error and the findings of the other batches",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const { directory, taskStateDirectory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\noxlint.config.ts\n",
      "src/a.ts": "export const A_VALUE = 1;\n",
      "src/back\\slash.ts": "export const BACKSLASH = 1;\n",
    });
    const installation = path.join(directory, "node_modules", "check-with-fixture-tools");
    const staged = yield* path.fromFileUrl(stagedCheckModule(new URL("../../", import.meta.url)));
    yield* fileSystem.copy(staged, installation);
    yield* writtenFiles(path.join(installation, "node_modules"), {
      "oxlint/package.json": '{ "name": "oxlint", "type": "module", "bin": "cli.js" }',
      "oxlint/cli.js": fixtureOxlint(yield* encodeJson(yield* encodeJson(BATCH_REPORT))),
    });
    const output = yield* checkOutput({
      directory,
      taskStateDirectory,
      command: `bun ${yield* encodeJson(path.join(installation, "scripts/check.ts"))}`,
      selectors: ["oxlint"],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolReportUndecodable: oxlint printed a report that does not decode: Expected a valid JSON string",
        "error: [oxlint] oxlint stopped before it wrote a report",
        "error: [oxlint] ToolExited: oxlint exited with code 2",
        "error: [oxlint] oxlint cannot lint this batch",
        "error: [oxlint] src/a.ts:1:1: eslint(no-console): Unexpected console statement.",
      ],
    });
  }).pipe(Effect.scoped),
});

const SIGNALLED_OXLINT = `import { writeSync } from "node:fs";
const files = process.argv.slice(process.argv.indexOf("--") + 1);
if (files.some((file) => file.includes("stop"))) {
  writeSync(2, "oxlint was told to stop\\n");
  process.kill(process.pid, "SIGTERM");
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60_000);
}
const reported = files.filter((file) => file.startsWith("src/") && !file.includes("clean"));
console.log(JSON.stringify({
  diagnostics: reported.map((file) => ({
    message: "Unexpected console statement.",
    code: "eslint(no-console)",
    severity: "error",
    filename: file.replaceAll("\\\\", "/"),
    labels: [{ span: { offset: 0, length: 1, line: 1, column: 1 } }],
  })),
}));
process.exit(reported.length === 0 ? 0 : 1);
`;

const oxlintOutputWithSignalledBatch = (sources: Readonly<Record<string, string>>) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const { directory, taskStateDirectory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\noxlint.config.ts\n",
      ...sources,
    });
    const installation = path.join(directory, "node_modules", "check-with-fixture-tools");
    const staged = yield* path.fromFileUrl(stagedCheckModule(new URL("../../", import.meta.url)));
    yield* fileSystem.copy(staged, installation);
    yield* writtenFiles(path.join(installation, "node_modules"), {
      "oxlint/package.json": '{ "name": "oxlint", "type": "module", "bin": "cli.js" }',
      "oxlint/cli.js": SIGNALLED_OXLINT,
    });
    return yield* checkOutput({
      directory,
      taskStateDirectory,
      command: `bun ${yield* encodeJson(path.join(installation, "scripts/check.ts"))}`,
      selectors: ["oxlint"],
    });
  }).pipe(Effect.scoped);

const OXLINT_FAILED_TASKS = {
  "lint-config": "passed",
  oxlint: "failed",
  "start-directory": "passed",
  "typescript-config": "passed",
} as const;

export const keepsEarlierBatchesWhenTheLastBatchIsStoppedBySignal = Task.make({
  name: "when a signal stops oxlint on the last batch, check prints the findings of the earlier batches, then the signal and oxlint's explanation, and fails",
  run: Effect.gen(function* () {
    const output = yield* oxlintOutputWithSignalledBatch({
      "src/a.ts": "export const A_VALUE = 1;\n",
      "src/back\\stop.ts": "export const STOPPED = 1;\n",
    });
    expect(output).toEqual({
      status: 1,
      tasks: OXLINT_FAILED_TASKS,
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/a.ts:1:1: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] ToolStoppedBySignal: oxlint was stopped by signal SIGTERM",
        "error: [oxlint] oxlint was told to stop",
      ],
    });
  }),
});

export const keepsEveryOtherBatchWhenAnEarlierBatchIsStoppedBySignal = Task.make({
  name: "when a signal stops oxlint on a batch before others, check still lints the later batches and prints the findings of every other batch, then the signal and oxlint's explanation",
  run: Effect.gen(function* () {
    const output = yield* oxlintOutputWithSignalledBatch({
      "src/a.ts": "export const A_VALUE = 1;\n",
      "src/early\\stop.ts": "export const STOPPED = 1;\n",
      "src/late\\slash.ts": "export const LATE = 1;\n",
    });
    expect(output).toEqual({
      status: 1,
      tasks: OXLINT_FAILED_TASKS,
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/a.ts:1:1: eslint(no-console): Unexpected console statement.",
        String.raw`error: [oxlint] src/late\slash.ts:1:1: eslint(no-console): Unexpected console statement.`,
        "error: [oxlint] ToolStoppedBySignal: oxlint was stopped by signal SIGTERM",
        "error: [oxlint] oxlint was told to stop",
      ],
    });
  }),
});

export const printsOnlyTheSignalWhenEveryOtherBatchIsClean = Task.make({
  name: "when a signal stops oxlint on one batch and every other batch is clean, check prints only the signal and oxlint's explanation, and fails",
  run: Effect.gen(function* () {
    const output = yield* oxlintOutputWithSignalledBatch({
      "src/clean.ts": "export const CLEAN = 1;\n",
      "src/clean\\stop.ts": "export const STOPPED = 1;\n",
    });
    expect(output).toEqual({
      status: 1,
      tasks: OXLINT_FAILED_TASKS,
      diagnostics: [
        "error: [oxlint] ToolStoppedBySignal: oxlint was stopped by signal SIGTERM",
        "error: [oxlint] oxlint was told to stop",
      ],
    });
  }),
});
