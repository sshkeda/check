import { expect } from "bun:test";
import { fileURLToPath } from "node:url";

import { Effect, FileSystem, Path } from "effect";

import { lintConfig } from "../../src/index.ts";
import { runTool } from "../../src/lib/tasks/shared/run-tools-and-decode-their-reports.ts";
import { TYPED_LINT_EVIDENCE_PATH } from "../../src/shared/typed-lint-evidence-file.ts";
import { encodeFixtureJson } from "./checked-project.ts";

export const oxlintBinary = Effect.gen(function* () {
  const path = yield* Path.Path;
  const manifest = fileURLToPath(import.meta.resolve("oxlint/package.json"));
  return path.join(path.dirname(manifest), "bin", "oxlint");
});

export const fixtureTypedLintEvidence = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const file = yield* fileSystem.makeTempFileScoped();
  yield* fileSystem.writeFileString(
    file,
    yield* encodeFixtureJson({ typed: {}, nonPromiseCatches: {}, sourceHashes: {} }),
  );
  return file;
});

export const directOxlint = (
  directory: string,
  argumentsToLint: readonly string[],
  evidence?: string,
) =>
  Effect.gen(function* () {
    return yield* runTool(
      "oxlint",
      "bun",
      [yield* oxlintBinary, ...argumentsToLint],
      directory,
      evidence === undefined ? undefined : { [TYPED_LINT_EVIDENCE_PATH]: evidence },
    ).pipe(
      Effect.map((output) => ({ ...output, code: 0 })),
      Effect.catchTag("ToolExited", ({ code, standardOutput, standardError }) =>
        Effect.succeed({ code, standardOutput, standardError }),
      ),
    );
  });

export const expectOxlintNeedsCheck = (
  directory: string,
  argumentsToLint: readonly string[],
  plugin = lintConfig({}).jsPlugins[0].specifier,
) =>
  Effect.gen(function* () {
    const found = yield* directOxlint(directory, argumentsToLint);
    expect(found).toEqual({
      code: 1,
      standardOutput: [
        "Failed to parse oxlint configuration file.",
        "",
        `  x Failed to load JS plugin: ${plugin}`,
        "  |   Error: Check did not supply a lint evidence file. Run `bunx @sshkeda/check`.",
        "",
        "",
      ].join("\n"),
      standardError: "",
    });
  });
