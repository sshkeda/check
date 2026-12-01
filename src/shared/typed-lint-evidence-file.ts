import { Schema } from "effect";

export const TYPED_LINT_EVIDENCE_PATH = "SSHKEDA_CHECK_TYPED_LINT_EVIDENCE_PATH";

export const TYPED_LINT_FILE_EVIDENCE = Schema.Struct({
  vagueErrorClasses: Schema.Array(Schema.Int),
  effectCallbacks: Schema.Array(Schema.Tuple([Schema.Int, Schema.Int, Schema.String])),
  contextualUnknownParameters: Schema.Array(Schema.Int),
  wholeLibraryErrors: Schema.Array(
    Schema.Tuple([Schema.Int, Schema.Int, Schema.Array(Schema.String)]),
  ),
  bannedMembers: Schema.Array(Schema.Tuple([Schema.String, Schema.Int, Schema.Int, Schema.String])),
  dependencyMembers: Schema.Array(
    Schema.Tuple([
      Schema.Int,
      Schema.Int,
      Schema.String,
      Schema.Literals(["privateRead", "replacement", "terminalStreamReplacement"]),
    ]),
  ),
  rawProcessSignals: Schema.Array(
    Schema.Tuple([
      Schema.Int,
      Schema.Int,
      Schema.Literals(["rawSignal", "groupSignal", "selfSignal"]),
    ]),
  ),
  foreignPipeCalls: Schema.Array(Schema.Tuple([Schema.Int, Schema.Int])),
});

export const TYPED_LINT_EVIDENCE = Schema.fromJsonString(
  Schema.Struct({
    typed: Schema.Record(Schema.String, TYPED_LINT_FILE_EVIDENCE),
    nonPromiseCatches: Schema.Record(Schema.String, Schema.Array(Schema.Int)),
    sourceHashes: Schema.Record(Schema.String, Schema.String),
  }),
);

export const sourceTextHash = (text: string) => String(Bun.hash(text));
