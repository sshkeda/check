import { Effect, Schema } from "effect";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { distinctPrintedErrors } from "../../../shared/check-each-nested-package.ts";
import { decodedReport } from "../../../shared/run-tools-and-decode-their-reports.ts";

const EFFECT_VIOLATIONS_REPORT = Schema.fromJsonString(
  Schema.Struct({
    diagnostics: Schema.Array(
      Schema.Struct({
        file: Schema.String,
        line: Schema.Int,
        column: Schema.Int,
        name: Schema.String,
        message: Schema.String,
      }),
    ),
  }),
);

export const effectViolationsReport = (program: string, standardOutput: string) =>
  standardOutput.trim() === ""
    ? Effect.succeed({ violations: [], notes: [] })
    : decodedReport(program, Schema.decodeEffect(EFFECT_VIOLATIONS_REPORT), standardOutput).pipe(
        Effect.map((report) => ({
          violations: distinctPrintedErrors(
            report.diagnostics.map(RULE_REGISTRY.effectDiagnostics.printedDiagnostic),
          ),
          notes: [],
        })),
      );
