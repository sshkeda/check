import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { encodeFixtureJson, makeProject, PLUGIN } from "../shared/checked-project.ts";
import {
  directOxlint,
  expectOxlintNeedsCheck,
  fixtureTypedLintEvidence,
} from "../shared/oxlint-binary.ts";

export const standaloneOxlintStopsBeforeLintingAFileOutsideTheProject = Task.make({
  name: "Oxlint stops without Check evidence even for a JavaScript file outside the TypeScript project, and reports its require calls when a fixture supplies evidence",
  run: Effect.gen(function* () {
    const file = "src/global-outside-project.js";
    const { directory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      [file]: 'require("./missing.ts");\n',
    });
    const argumentsToLint = ["--config", "oxlint.config.ts", "--format", "unix", "--", file];
    yield* expectOxlintNeedsCheck(directory, argumentsToLint);
    const evidence = yield* fixtureTypedLintEvidence;
    const result = yield* directOxlint(directory, argumentsToLint, evidence);
    expect(result.code).toBe(1);
    expect(result.standardOutput.split("\n").filter((line) => line.startsWith("src/"))).toEqual([
      "src/global-outside-project.js:1:1: A `require()` style import is forbidden. [Error/import(no-unassigned-import)]",
      'src/global-outside-project.js:1:1: Expected "import" statement instead of "require" call [Error/typescript(no-require-imports)]',
      "src/global-outside-project.js:1:1: Unsafe call of a(n) `any` typed value. [Error/typescript(no-unsafe-call)]",
    ]);
  }).pipe(Effect.scoped),
});

export const standaloneOxlintRejectsUnreadableTypedLintEvidence = Task.make({
  name: "the Check plugin refuses a missing or invalid typed lint evidence file",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const config = "standalone-oxlint.json";
    const source = "src/example.ts";
    const { directory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      [config]: yield* encodeFixtureJson({
        jsPlugins: [{ name: "sshkeda", specifier: PLUGIN }],
        rules: { "sshkeda/no-vague-error-names": "error" },
      }),
      [source]: "export class Failure extends Error {}\n",
    });
    const evidence = path.join(directory, "typed-lint-evidence.json");
    const argumentsToLint = ["--config", config, "--format", "json", "--", source];
    yield* expectOxlintNeedsCheck(directory, argumentsToLint, PLUGIN);
    for (const { contents, action } of [
      { contents: undefined, action: "read" },
      { contents: "[", action: "decode" },
      { contents: "{}", action: "decode" },
    ]) {
      if (contents !== undefined) {
        yield* fileSystem.writeFileString(evidence, contents);
      }
      const result = yield* directOxlint(directory, argumentsToLint, evidence);
      expect(result.code).toBe(1);
      expect(result.standardError).toBe("");
      expect(result.standardOutput).toContain(
        `  |   Error: Check could not ${action} typed lint evidence from ${evidence}.\n`,
      );
    }
  }).pipe(Effect.scoped),
});
