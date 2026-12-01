import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  encodeFixtureJson,
  makeProject,
  stagedCheckModule,
  writtenFiles,
} from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const UNSORTED_UNIONS = 400;
const TYPE_NAME_PREFIX_COLUMN = 22;

const TYPE_SORTING_CASES = [
  "type Choice = number | string;",
  "type Choice = A2 | A10;",
  "type Choice = A | a;",
  "type Choice = A | number | undefined;",
  "type Both = A & Z;",
  "type Choice = (string | number);",
  "type Choice = (Z) | A;",
  "type Choice = A10 | A2;",
  "type Choice = a | A;",
  "type Choice = undefined | number | A;",
  "type Both = Z & A;",
] as const;

const NUMBER_WIDTH = 2;

export const preservesEnumAssignmentsAndTypeSorting = Task.make({
  name: "Check reports unsafe enum assignments and unsorted types, including every finding in a report larger than a pipe buffer",
  run: Effect.gen(function* () {
    const { status, tasks, diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/unsafe.ts": `enum Mode { First }
export const MODE: Mode = 0;
export const choose = (value: string | number) => value;
`,
        "src/safe.ts": `enum Mode { First }
export const MODE: Mode = Mode.First;
export const choose = (value: number | string) => value;
`,
        ...Object.fromEntries(
          TYPE_SORTING_CASES.map((code, index) => [
            `src/sorting/case-${String(index + 1).padStart(NUMBER_WIDTH, "0")}.ts`,
            `export ${code}\n`,
          ]),
        ),
        "src/unsorted.ts": Array.from(
          { length: UNSORTED_UNIONS },
          (_entry, index) => `export type Choice${index} = string | number;`,
        ).join("\n"),
      },
    });
    expect({
      status,
      tasks,
      diagnostics: diagnostics.filter((line) =>
        /ToolExited: oxlint|ToolReportedViolations|ToolReportUndecodable|EnumLintFailed|(?:no-unsafe-enum-assignment|no-unsorted-type-constituents)\)/u.test(
          line,
        ),
      ),
    }).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/sorting/case-06.ts:1:23: sshkeda(no-unsorted-type-constituents): Union type Choice constituents must be sorted",
        "error: [oxlint] src/sorting/case-07.ts:1:22: sshkeda(no-unsorted-type-constituents): Union type Choice constituents must be sorted",
        "error: [oxlint] src/sorting/case-08.ts:1:22: sshkeda(no-unsorted-type-constituents): Union type Choice constituents must be sorted",
        "error: [oxlint] src/sorting/case-09.ts:1:22: sshkeda(no-unsorted-type-constituents): Union type Choice constituents must be sorted",
        "error: [oxlint] src/sorting/case-10.ts:1:22: sshkeda(no-unsorted-type-constituents): Union type Choice constituents must be sorted",
        "error: [oxlint] src/sorting/case-11.ts:1:20: sshkeda(no-unsorted-type-constituents): Intersection type Both constituents must be sorted",
        "error: [oxlint] src/unsafe.ts:3:31: sshkeda(no-unsorted-type-constituents): Union type constituents must be sorted",
        ...Array.from(
          { length: UNSORTED_UNIONS },
          (_entry, index) =>
            `error: [oxlint] src/unsorted.ts:${index + 1}:${TYPE_NAME_PREFIX_COLUMN + String(index).length}: sshkeda(no-unsorted-type-constituents): Union type Choice${index} constituents must be sorted`,
        ),
        "error: [oxlint] src/unsafe.ts:2:14: typescript(no-unsafe-enum-assignment): The value assigned here does not have a shared enum type with the expected enum 'Mode'.",
        "error: [oxlint] ToolReportedViolations: tsgolint reported 1 violation and exited with code 0",
      ],
    });
  }),
});

const OWNER_RUNS_EVERYONE_READS = 0o755;

const ENUM_BACKEND = `#!/bin/sh
input=$(cat)
case "$input" in
  */cases/nonzero/*) echo broken >&2; exit 3 ;;
  */cases/signal/*) kill -9 "$$" ;;
  */cases/signal-after-detail/*) echo "backend fatal detail" >&2; kill -9 "$$" ;;
  */cases/signal-after-report/*) printf '\\002\\000\\000\\000\\001{}'; kill -9 "$$" ;;
  */cases/truncated/*) printf '\\001\\000\\000\\000\\001' ;;
  */cases/malformed-error/*) printf '\\002\\000\\000\\000\\000{}' ;;
  */cases/malformed-diagnostic/*) printf '\\002\\000\\000\\000\\001{}' ;;
esac
`;

export const reportsEnumBackendFailures = Task.make({
  name: "Check prints an enum backend's exit code and stderr, signal with stderr, and malformed or truncated protocol reports",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const source = { "src/index.ts": "export const VALUE = 1;\n" };
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        "main.ts": "export const MAIN = 1;\n",
        ...nestedCheckFiles("nonzero", source),
        ...nestedCheckFiles("signal", source),
        ...nestedCheckFiles("signal-after-detail", source),
        ...nestedCheckFiles("signal-after-report", source),
        ...nestedCheckFiles("truncated", source),
        ...nestedCheckFiles("malformed-error", source),
        ...nestedCheckFiles("malformed-diagnostic", source),
      },
      undefined,
      { include: ["main.ts"] },
    );
    const installation = path.join(project.directory, "node_modules", "check-with-fixture-tools");
    const staged = yield* path.fromFileUrl(stagedCheckModule(new URL("../../", import.meta.url)));
    yield* fileSystem.copy(staged, installation);
    const tools = path.join(installation, "node_modules");
    const platform = `@oxlint-tsgolint/${process.platform}-${process.arch}`;
    const executable = process.platform === "win32" ? "tsgolint.exe" : "tsgolint";
    const backend = `${platform}/${executable}`;
    yield* writtenFiles(tools, {
      "oxlint/package.json": { name: "oxlint", type: "module", bin: "cli.js" },
      "oxlint/cli.js": "process.exit(0);\n",
      "oxlint-tsgolint/package.json": { name: "oxlint-tsgolint", bin: { tsgolint: "cli.js" } },
      [`${platform}/package.json`]: { name: platform },
      [backend]: ENUM_BACKEND,
    });
    yield* fileSystem.chmod(path.join(tools, backend), OWNER_RUNS_EVERYONE_READS);
    const command = `bun ${yield* encodeFixtureJson(path.join(installation, "scripts/check.ts"))}`;
    const output = yield* checkOutput({ ...project, command, selectors: ["oxlint"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] cases/malformed-diagnostic: EnumLintFailed: no-unsafe-enum-assignment failed: Missing key",
        'error: [oxlint]   at ["kind"]',
        "error: [oxlint] cases/malformed-error: EnumLintFailed: no-unsafe-enum-assignment failed: Missing key",
        'error: [oxlint]   at ["error"]',
        "error: [oxlint] cases/nonzero: ToolExited: tsgolint exited with code 3",
        "error: [oxlint] broken",
        "error: [oxlint] cases/signal: ToolStoppedBySignal: tsgolint was stopped by signal SIGKILL",
        "error: [oxlint] cases/signal-after-detail: ToolStoppedBySignal: tsgolint was stopped by signal SIGKILL",
        "error: [oxlint] backend fatal detail",
        "error: [oxlint] cases/signal-after-report: ToolStoppedBySignal: tsgolint was stopped by signal SIGKILL",
        "error: [oxlint] cases/truncated: EnumLintFailed: no-unsafe-enum-assignment failed: truncated message body",
      ],
    });
  }).pipe(Effect.scoped),
});
