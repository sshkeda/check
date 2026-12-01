import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import {
  makeProject,
  stagedCheckModule,
  theCheckCommand,
  writtenFiles,
} from "../shared/checked-project.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const PROGRAM_MODE = 0o755;

export const printsLayoutAndMalformedGrantTags = Task.make({
  name: "Check prints a misnamed file and malformed grant paths with their locations, tags and exact messages",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["layout", "lint-config"],
      groupDiagnosticsByTask: true,
      files: {
        "BadName.ts": "export const VALUE = 1;\n",
        "oxlint.config.ts": String.raw`import { lintConfig } from "@sshkeda/check";

export default lintConfig({
  "src\\main.ts": { permissions: ["readsConfig"] },
  "./main.ts": { permissions: ["readsConfig"] },
  "src/../main.ts": { permissions: ["readsConfig"] },
});
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        layout: "failed",
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] BadName.ts: NotKebabCase: BadName.ts is not kebab-case",
        "error: [layout] BadName.ts: MisplacedAtPackageRoot: is code at the package root",
        String.raw`error: [lint-config] oxlint.config.ts: MalformedGrant: "src\main.ts": uses backslashes`,
        'error: [lint-config] oxlint.config.ts: MalformedGrant: "./main.ts": is not a normalized path',
        'error: [lint-config] oxlint.config.ts: MalformedGrant: "src/../main.ts": has a .. segment',
      ],
    });
  }),
});

export const printsLintViolationsInFileLineAndColumnOrder = Task.make({
  name: "Check prints lint findings in file, line and column order with one message per finding and no upstream help",
  run: Effect.gen(function* () {
    const { printed, ...output } = yield* checkOutputWithTranscript({
      selectors: ["oxlint", "directives", "checker-queries"],
      groupDiagnosticsByTask: true,
      files: {
        "package.json":
          '{ "name": "checked", "type": "module", "exports": { "./a": "./a.ts", "./b": "./b.ts", "./cli": "./cli.ts" } }\n',
        "a.ts": `export const inspect = (value: any) => value == 1;

export const log = () => console.log("hello");
export const load = () => import("./b.ts");
`,
        "b.ts": "export const VALUE = 1;\n",
        "cli.ts":
          "export const MAIN = 1;\n\n\n// @ts-expect-error\nexport const BROKEN: number = 'wrong';\n",
        "unused.ts": "export const UNUSED = 1;\n",
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "checker-queries": "failed",
        directives: "failed",
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] unused.ts:1: export-placement UnusedExport: export UNUSED is used by nothing",
        "error: [directives] cli.ts:4: DisableDirective: has disable directive @ts-expect-error",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] a.ts:1:32: typescript(no-explicit-any): Unexpected `any`. Specify a different type.",
        "error: [oxlint] a.ts:1:46: eslint(eqeqeq): Expected === and instead saw ==",
        "error: [oxlint] a.ts:3:26: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] a.ts:3:26: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.",
        "error: [oxlint] a.ts:4:27: sshkeda(no-dynamic-import): dynamic import() is banned",
      ],
    });
    expect(printed).not.toContain("Delete this console statement");
    expect(printed).not.toContain("Prefer === operator");
  }),
});

export const printsBunCheckProtocolDiagnostics = Task.make({
  name: "Check prints Bun diagnostics with locations, location-less continuations and an unrecognized output line",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const { directory, taskStateDirectory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\n",
      "index.ts": "export const MAIN = 1;\n",
    });
    const tools = path.join(directory, "node_modules", "fixture-binaries");
    const fakeBun = path.join(tools, "bun");
    yield* fileSystem.makeDirectory(tools);
    const unknownLine = "  1  index.ts:2";
    const quotedBun = yield* encodeJson(process.execPath);
    const writeReport = (report: string) =>
      fileSystem.writeFileString(
        fakeBun,
        `#!/bin/sh
if [ "$1" = check ]; then
  cat <<'REPORT'
${report}
REPORT
  exit 1
fi
exec ${quotedBun} "$@"
`,
      );
    const command = `PATH=${yield* encodeJson(tools)}:"$PATH" ${yield* theCheckCommand}`;
    const run = () =>
      checkOutput({ directory, taskStateDirectory, command, selectors: ["type-check"] });
    const result = {
      status: 1,
      tasks: {
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
    } as const;
    const diagnostics = [
      "error: [type-check] index.ts:2:30: TS2591: Cannot find name 'node:fs'.",
      "error: [type-check] TS6053: File '/tmp/tcv/nope.ts' not found.",
      "error: [type-check] The file is in the program because:",
      "error: [type-check] Part of 'files' list in tsconfig.json",
      "error: [type-check] tsconfig.json:1:40: TS5023: Unknown compiler option 'bogus'.",
    ];
    const exit = "error: [type-check] ToolExited: bun exited with code 1";
    const validReport = `index.ts(2,30): error TS2591: Cannot find name 'node:fs'.
error TS6053: File '/tmp/tcv/nope.ts' not found.
  The file is in the program because:
    Part of 'files' list in tsconfig.json
tsconfig.json(1,40): error TS5023: Unknown compiler option 'bogus'.`;
    yield* writeReport(validReport);
    yield* fileSystem.chmod(fakeBun, PROGRAM_MODE);
    expect(yield* run()).toEqual({ ...result, diagnostics: [exit, ...diagnostics] });
    yield* writeReport(`${unknownLine}
${validReport}`);
    expect(yield* run()).toEqual({
      ...result,
      diagnostics: [
        exit,
        `error: [type-check] TypeCheckLineUnrecognized: type-check printed a line that is not a diagnostic or its continuation: ${unknownLine}`,
        ...diagnostics,
      ],
    });
  }).pipe(Effect.scoped),
});

const OXLINT_REPORT = `{ "diagnostics": [
{"message": "import() is banned","code": "sshkeda(no-dynamic-import)","severity": "error","filename": "src/load.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 3,"column": 7}}]},
{"message": "Unexpected any. Specify a different type.","code": "typescript(no-explicit-any)","severity": "error","help": "Use unknown instead.","filename": "src/a.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 1,"column": 1}}]},
{"message": "Unexpected console statement.","code": "eslint(no-console)","severity": "error","help": "Delete this console statement.","filename": "src/a.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 2,"column": 1}}]},
{"message": "Expected === and instead saw ==","code": "eslint(eqeqeq)","severity": "error","help": "Prefer === operator","filename": "src/a.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 3,"column": 1}}]},
{"message": "comment in code","code": "sshkeda(no-comments)","severity": "error","filename": "src/b.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 1,"column": 1}}]},
{"message": "Unexpected console statement.","code": "eslint(no-console)","severity": "error","filename": "src/a.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 10,"column": 1}}]},
{"message": "Unexpected any. Specify a different type.","code": "typescript(no-explicit-any)","severity": "error","filename": "src/a.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 2,"column": 9}}]},
{"message": "comment in code","code": "sshkeda(no-comments)","severity": "error","filename": "src/a.ts","labels": [{"span": {"offset": 0,"length": 1,"line": 2,"column": 3}}]},
{"message": "Unexpected token","severity": "error","filename": "bad.ts","labels": [{"span": {"offset": 17,"length": 1,"line": 1,"column": 18}}]},
{"message": "Unsafe assignment of an error typed value.","code": "typescript(no-unsafe-assignment)","severity": "error","filename": "bad.ts","labels": [{"label": "Assigned value has type \`error\`.","span": {"offset": 17,"length": 4294967295,"line": null,"column": null}},{"label": "Target is inferred as \`error\`.","span": {"offset": 13,"length": 1,"line": 1,"column": 14}}]},
{"message": "Unused oxlint-disable directive (no problems were reported).","severity": "warning","filename": "bad.ts","labels": [{"span": {"offset": 20,"length": 38,"line": 2,"column": 1}}]}
] }`;

export const printsOxlintAndEffectToolProtocolReports = Task.make({
  name: "Check prints ordered Oxlint reports, suppresses help and renders a plain-text error, and handles empty Effect output",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const { directory, taskStateDirectory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\n",
      "index.ts": "export const MAIN = 1;\n",
    });
    const installation = path.join(directory, "node_modules", "check-with-fixture-tools");
    const staged = yield* path.fromFileUrl(stagedCheckModule(new URL("../../", import.meta.url)));
    yield* fileSystem.copy(staged, installation);
    const tools = path.join(installation, "node_modules");
    const lintTool = path.join(tools, "oxlint", "cli.js");
    yield* writtenFiles(tools, {
      "oxlint/package.json": '{ "name": "oxlint", "type": "module", "bin": "cli.js" }',
      "oxlint/cli.js": `console.log(${yield* encodeJson(OXLINT_REPORT)}); process.exit(1);\n`,
      "@effect/tsgo/package.json":
        '{ "name": "@effect/tsgo", "type": "module", "bin": { "effect-tsgo": "cli.js" } }',
      "@effect/tsgo/cli.js": "process.exit(1);\n",
    });
    const command = `bun ${yield* encodeJson(path.join(installation, "scripts/check.ts"))}`;
    const { printed, ...reported } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
      command,
      selectors: ["oxlint", "effect-tsgo"],
      groupDiagnosticsByTask: true,
    });
    expect(reported).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "effect-tsgo": "failed",
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [effect-tsgo] ToolExited: effect-tsgo exited with code 1",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] oxlint also reported 1 warning, which this printer cannot show as warnings",
        "error: [oxlint] bad.ts:1:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.",
        "error: [oxlint] bad.ts:1:18: oxlint: Unexpected token",
        "error: [oxlint] src/a.ts:1:1: typescript(no-explicit-any): Unexpected any. Specify a different type.",
        "error: [oxlint] src/a.ts:2:1: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] src/a.ts:2:3: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/a.ts:2:9: typescript(no-explicit-any): Unexpected any. Specify a different type.",
        "error: [oxlint] src/a.ts:3:1: eslint(eqeqeq): Expected === and instead saw ==",
        "error: [oxlint] src/a.ts:10:1: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] src/b.ts:1:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/load.ts:3:7: sshkeda(no-dynamic-import): import() is banned",
      ],
    });
    expect(printed).not.toContain("Use unknown instead.");
    expect(printed).not.toContain("Delete this console statement.");
    expect(printed).not.toContain("Prefer === operator");
    const configurationError =
      "error: Cannot use the configuration file oxlint.config.ts:\nFailed to load JS plugin: nope";
    yield* fileSystem.writeFileString(
      lintTool,
      `console.log(${yield* encodeJson(configurationError)}); process.exit(1);\n`,
    );
    const unreadable = yield* checkOutput({
      directory,
      taskStateDirectory,
      command,
      selectors: ["oxlint"],
    });
    expect(unreadable).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolReportUndecodable: oxlint printed a report that does not decode: Expected a valid JSON string",
        "error: [oxlint] error: Cannot use the configuration file oxlint.config.ts:",
        "error: [oxlint] Failed to load JS plugin: nope",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
      ],
    });
  }).pipe(Effect.scoped),
});
