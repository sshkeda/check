import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Array as Arrays, Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { checkRuleOutput } from "../shared/check-rule-output.ts";
import { encodeFixtureJson } from "../shared/checked-project.ts";

export const rejectsVagueErrorClassNames = Task.make({
  name: "no-vague-error-names rejects a class that extends another and is named only with Failure, Error, Invalid, Unknown and Refused",
  run: checkRuleOutput("rejectsVagueErrorClassNames", [
    {
      rule: "no-vague-error-names",
      valid: [
        {
          code: 'import { Schema } from "effect";\nexport class ReleaseRefused extends Schema.TaggedError<ReleaseRefused>()("ReleaseRefused", {}) {}',
          filename: "src/source.ts",
        },
        { code: "export class Unknown {}", filename: "src/source.ts" },
        { code: "export class TaskCrashed extends Error {}", filename: "src/source.ts" },
        { code: "export const Anonymous = class extends Error {};", filename: "src/source.ts" },
      ],
      invalid: [
        {
          code: 'import { Schema } from "effect";\nexport class Failure extends Schema.TaggedError<Failure>()("Failure", {}) {}',
          filename: "src/source.ts",
          errors: ["error class Failure has a vague name"],
        },
        {
          code: "export class InvalidError extends Error {}",
          filename: "src/source.ts",
          errors: ["error class InvalidError has a vague name"],
        },
        {
          code: "export const Named = class Refused extends Error {};",
          filename: "src/source.ts",
          errors: ["error class Refused has a vague name"],
        },
      ],
    },
  ]).pipe(
    Effect.andThen(
      Effect.gen(function* () {
        const output = yield* checkOutput({
          selectors: ["oxlint"],
          files: {
            "src/base.ts":
              "export class ConnectionFailure extends Error {}\nexport class ValueBase {}\n",
            "src/indirect.ts":
              'import { ConnectionFailure as Base } from "./base.ts";\n\nexport class Failure extends Base {}\n',
            "src/lookalike.ts":
              'import { ValueBase as Error } from "./base.ts";\n\nexport class Failure extends Error {}\n',
          },
        });
        expect(
          output.diagnostics.filter((line) => line.includes("sshkeda(no-vague-error-names)")),
        ).toEqual([
          "error: [oxlint] src/indirect.ts:3:8: sshkeda(no-vague-error-names): error class Failure has a vague name",
        ]);
      }),
    ),
  ),
});

const LINUX_ENVIRONMENT_STRING_LIMIT = 131_072;
const MEMBER_CALL_COUNT = 3300;
const FIRST_MEMBER_CALL_LINE = 4;

export const reportsErrorsFromLargeTypedLintEvidence = Task.make({
  name: "Check reports every typed lint finding when the evidence exceeds 128 KiB",
  run: Effect.gen(function* () {
    const smallestEvidenceEntry = yield* encodeFixtureJson([
      "no-sync-file-access",
      0,
      0,
      "readFileSync",
    ]);
    expect(Buffer.byteLength(smallestEvidenceEntry) * MEMBER_CALL_COUNT).toBeGreaterThan(
      LINUX_ENVIRONMENT_STRING_LIMIT,
    );
    const calls = Arrays.makeBy(MEMBER_CALL_COUNT, () => '  files.readFileSync("a");');
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/read-files.ts": [
          'import type * as FileSystem from "node:fs";',
          "",
          "export const readFiles = (files: typeof FileSystem) => {",
          ...calls,
          "};",
          "",
        ].join("\n"),
      },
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
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        ...Arrays.makeBy(
          MEMBER_CALL_COUNT,
          (index) =>
            `error: [oxlint] src/read-files.ts:${index + FIRST_MEMBER_CALL_LINE}:3: sshkeda(no-sync-file-access): readFileSync reaches the file system synchronously`,
        ),
      ],
    });
  }),
});
