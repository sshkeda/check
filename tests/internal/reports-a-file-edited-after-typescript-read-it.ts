import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Schema } from "effect";

import { exitsOfOxlintOn } from "../../src/lib/tasks/lib/lint-with-oxlint/internal/check-lint-rules-with-oxlint.ts";
import { collectTypedLintEvidence } from "../../src/lib/tasks/lib/lint-with-oxlint/internal/collect-typed-lint-evidence.ts";
import { findNonPromiseCatches } from "../../src/lib/tasks/lib/lint-with-oxlint/internal/find-non-promise-catches.ts";
import { ProjectModelLive } from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { openTypeScriptProjectFiles } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject, writtenFiles } from "../shared/checked-project.ts";

const OXLINT_REPORT = Schema.fromJsonString(
  Schema.Struct({
    diagnostics: Schema.Array(
      Schema.Struct({
        code: Schema.String,
        filename: Schema.String,
        message: Schema.String,
        labels: Schema.Array(
          Schema.Struct({ span: Schema.Struct({ line: Schema.Int, column: Schema.Int }) }),
        ),
      }),
    ),
  }),
);

const lintedAfterTheSave = (
  sources: Readonly<Record<string, string>>,
  savedBetweenTypeScriptAndOxlint: Readonly<Record<string, string>>,
) =>
  Effect.gen(function* () {
    const { directory, tsconfigFile } = yield* makeProject(STRICT_COMPILER_OPTIONS, sources);
    const files = new Set(Object.keys(sources));
    const { projects } = yield* openTypeScriptProjectFiles(tsconfigFile);
    const [nonPromiseCatches, typedEvidence] = yield* Effect.all([
      findNonPromiseCatches(projects, files),
      collectTypedLintEvidence(directory, projects, files),
    ]);
    yield* writtenFiles(directory, savedBetweenTypeScriptAndOxlint);
    const exits = yield* exitsOfOxlintOn(
      directory,
      nonPromiseCatches,
      typedEvidence,
      projects,
    )([...files]);
    const reports = yield* Effect.forEach(exits, (exited) =>
      "standardOutput" in exited
        ? Schema.decodeEffect(OXLINT_REPORT)(exited.standardOutput)
        : Effect.succeed({ diagnostics: [] }),
    );
    return reports
      .flatMap(({ diagnostics }) => diagnostics)
      .map(({ code, filename, message, labels }) => {
        const [label] = labels;
        const location = label === undefined ? "" : `:${label.span.line}:${label.span.column}`;
        return `${filename}${location}: ${code}: ${message}`;
      })
      .toSorted();
  }).pipe(Effect.scoped);

const EDITED_AFTER_TYPESCRIPT_READ_IT =
  "sshkeda(no-edits-during-check): this file changed after TypeScript read it, so Check left out its typed lint findings";

const VAGUE_FAILURE = "export class Failure extends Error {}\n";

export const reportsAClassRenamedAfterTypeScriptReadIt = Task.make({
  name: "a file saved with a same-width rename after TypeScript read it gets one error that says Check left out its typed lint findings and none of the typed findings for its old text",
  run: Effect.gen(function* () {
    expect(
      yield* lintedAfterTheSave(
        { "src/a.ts": VAGUE_FAILURE },
        { "src/a.ts": "export class ReadBad extends Error {}\n" },
      ),
    ).toEqual([`src/a.ts:1:1: ${EDITED_AFTER_TYPESCRIPT_READ_IT}`]);
  }).pipe(Effect.provide(ProjectModelLive)),
});

const SYNCHRONOUS_CATCH = (fallback: number) =>
  [
    "const storage = { catch: (recover: () => number) => recover() };",
    "",
    `export const STORED = storage.catch(() => ${fallback});`,
    "",
  ].join("\n");

export const reportsOnlyTheEditWhenTypedFactsLetAFixedCatchPass = Task.make({
  name: "a file saved after TypeScript read it, whose typed facts let a synchronous catch with a fixed value pass, gets only the error that says Check left out its typed lint findings",
  run: Effect.gen(function* () {
    expect(
      yield* lintedAfterTheSave(
        { "src/stored.ts": SYNCHRONOUS_CATCH(1) },
        { "src/stored.ts": SYNCHRONOUS_CATCH(0) },
      ),
    ).toEqual([`src/stored.ts:1:1: ${EDITED_AFTER_TYPESCRIPT_READ_IT}`]);
  }).pipe(Effect.provide(ProjectModelLive)),
});

export const keepsTypedReportsForUnchangedFiles = Task.make({
  name: "a file nobody saves while Check runs keeps its typed findings, with a byte order mark, CRLF line ends, non-ASCII text or a shebang line, and a synchronous catch with a fixed value still passes",
  run: Effect.gen(function* () {
    const sources = {
      "src/plain.ts": VAGUE_FAILURE,
      "src/marked.ts": `﻿${VAGUE_FAILURE}`,
      "src/windows.ts": 'export const ACCENT = "é";\r\nexport class Failure extends Error {}\r\n',
      "src/shebang.ts": `#!/usr/bin/env bun\n${VAGUE_FAILURE}`,
      "src/stored.ts": SYNCHRONOUS_CATCH(1),
    };
    expect(yield* lintedAfterTheSave(sources, {})).toEqual([
      "src/marked.ts:1:11: sshkeda(no-vague-error-names): error class Failure has a vague name",
      "src/plain.ts:1:8: sshkeda(no-vague-error-names): error class Failure has a vague name",
      "src/shebang.ts:2:8: sshkeda(no-vague-error-names): error class Failure has a vague name",
      "src/windows.ts:2:8: sshkeda(no-vague-error-names): error class Failure has a vague name",
    ]);
  }).pipe(Effect.provide(ProjectModelLive)),
});
