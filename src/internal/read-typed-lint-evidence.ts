import { BunFileSystem } from "@effect/platform-bun";
import type { Context, ESTree, SourceCode } from "@oxlint/plugins";
import { Effect, FileSystem, Schema } from "effect";

import {
  sourceTextHash,
  TYPED_LINT_EVIDENCE,
  TYPED_LINT_EVIDENCE_PATH,
} from "../shared/typed-lint-evidence-file.ts";

class TypedLintEvidenceRejected extends Schema.TaggedError<TypedLintEvidenceRejected>()(
  "TypedLintEvidenceRejected",
  { message: Schema.String },
) {}

const readEvidence = (file: string) =>
  FileSystem.FileSystem.use((fileSystem) => fileSystem.readFileString(file)).pipe(
    Effect.mapError(
      () =>
        new TypedLintEvidenceRejected({
          message: `Check could not read typed lint evidence from ${file}.`,
        }),
    ),
    Effect.flatMap((text) =>
      Schema.decodeEffect(TYPED_LINT_EVIDENCE)(text).pipe(
        Effect.mapError(
          () =>
            new TypedLintEvidenceRejected({
              message: `Check could not decode typed lint evidence from ${file}.`,
            }),
        ),
      ),
    ),
  );

const file = process.env[TYPED_LINT_EVIDENCE_PATH];
const hasEvidencePath = file !== undefined && file !== "";
const evidence = hasEvidencePath
  ? await Effect.runPromise(Effect.provide(readEvidence(file), BunFileSystem.layer))
  : undefined;

export const requireTypedLintEvidence = () => {
  if (evidence === undefined) {
    const failure = new TypedLintEvidenceRejected({
      message: "Check did not supply a lint evidence file. Run `bunx @sshkeda/check`.",
    });
    failure.stack = `Error: ${failure.message}`;
    throw failure;
  }
};

export const isEditedAfterTypeScriptReadIt = ({
  physicalFilename,
  sourceCode,
}: Pick<Context, "physicalFilename" | "sourceCode">) => {
  const readHash = evidence?.sourceHashes[physicalFilename];
  return readHash !== undefined && readHash !== sourceTextHash(sourceCode.text);
};

export const typedLintEvidenceFor = (
  lintedFile: Parameters<typeof isEditedAfterTypeScriptReadIt>[0],
) =>
  isEditedAfterTypeScriptReadIt(lintedFile)
    ? undefined
    : evidence?.typed[lintedFile.physicalFilename];

export const nonPromiseCatchesFor = (
  lintedFile: Parameters<typeof isEditedAfterTypeScriptReadIt>[0],
) =>
  isEditedAfterTypeScriptReadIt(lintedFile)
    ? undefined
    : evidence?.nonPromiseCatches[lintedFile.physicalFilename];

const FOREIGN_PIPE_CALLS = new WeakMap<SourceCode, ReadonlySet<string>>();

export const rememberForeignPipeCalls = (
  lintedFile: Parameters<typeof isEditedAfterTypeScriptReadIt>[0],
) => {
  const ranges = typedLintEvidenceFor(lintedFile)?.foreignPipeCalls ?? [];
  FOREIGN_PIPE_CALLS.set(lintedFile.sourceCode, new Set(ranges.map((range) => range.join(":"))));
};

export const isForeignPipeCall = (call: ESTree.Node, sourceCode: SourceCode) =>
  FOREIGN_PIPE_CALLS.get(sourceCode)?.has(call.range.join(":")) === true;
