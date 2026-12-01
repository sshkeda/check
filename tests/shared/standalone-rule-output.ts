import { expect } from "bun:test";

import { Effect, FileSystem, Schema } from "effect";

import { encodeFixtureJson, PLUGIN, writtenFiles } from "./checked-project.ts";
import { directOxlint, expectOxlintNeedsCheck, fixtureTypedLintEvidence } from "./oxlint-binary.ts";

const OXLINT_DIAGNOSTICS = Schema.fromJsonString(
  Schema.Struct({
    diagnostics: Schema.Array(
      Schema.Struct({
        filename: Schema.String,
        code: Schema.optionalKey(Schema.String),
        message: Schema.String,
        labels: Schema.Array(
          Schema.Struct({ span: Schema.Struct({ line: Schema.NullOr(Schema.Int) }) }),
        ),
      }),
    ),
  }),
);

export const standaloneRuleOutput = (
  rule: string,
  samples: readonly {
    readonly code: string;
    readonly filename?: string;
    readonly errors?: readonly string[];
  }[],
  options: readonly Schema.Json[] = [],
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const files = samples.map(({ filename, ...sample }, index) => ({
      ...sample,
      file: `case-${index}/${filename ?? "sample.ts"}`,
    }));
    const config = "oxlint.json";
    yield* writtenFiles(directory, {
      ...Object.fromEntries(files.map(({ file, code }) => [file, code])),
      [config]: yield* encodeFixtureJson({
        categories: { correctness: "off" },
        jsPlugins: [{ name: "sshkeda", specifier: PLUGIN }],
        rules: { [`sshkeda/${rule}`]: ["error", ...options] },
      }),
    });
    const argumentsToLint = [
      "--config",
      config,
      "--format",
      "json",
      "--",
      ...files.map(({ file }) => file),
    ];
    yield* expectOxlintNeedsCheck(directory, argumentsToLint, PLUGIN);
    const evidence = yield* fixtureTypedLintEvidence;
    const result = yield* directOxlint(directory, argumentsToLint, evidence);
    const { diagnostics } = yield* Schema.decodeEffect(OXLINT_DIAGNOSTICS)(result.standardOutput);
    const expected = files.flatMap(({ file, errors = [] }) =>
      errors.map((message) => ({ file, rule: `sshkeda(${rule})`, message, located: true })),
    );
    expect(result.code).toBe(expected.length > 0 ? 1 : 0);
    const reported = diagnostics.map(({ filename, code, message, labels }) => ({
      file: filename,
      rule: code,
      message,
      located: labels.some(({ span }) => span.line !== null && span.line > 0),
    }));
    expect(reported.toSorted((first, second) => first.file.localeCompare(second.file))).toEqual(
      expected.toSorted((first, second) => first.file.localeCompare(second.file)),
    );
  }).pipe(Effect.scoped);
