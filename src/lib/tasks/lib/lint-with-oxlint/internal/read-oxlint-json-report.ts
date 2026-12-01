import { Array as Arrays, Effect, Order, Result, Schema } from "effect";

import { encodeJson } from "../../../shared/encode-compact-json.ts";
import { decodedReport } from "../../../shared/run-tools-and-decode-their-reports.ts";

const OXLINT_WARNING = "warning";
export const OXLINT_TASK = "oxlint";

const OXLINT_REPORT = Schema.fromJsonString(
  Schema.Struct({
    diagnostics: Schema.Array(
      Schema.Struct({
        message: Schema.String,
        code: Schema.optionalKey(Schema.String),
        severity: Schema.String,
        filename: Schema.String,
        labels: Schema.Array(
          Schema.Struct({
            span: Schema.Struct({
              line: Schema.NullOr(Schema.Int),
              column: Schema.NullOr(Schema.Int),
            }),
          }),
        ),
      }),
    ),
  }),
);

const labelOf = (reported: (typeof OXLINT_REPORT.Type)["diagnostics"][number]) =>
  reported.labels.find(({ span }) => span.line !== null)?.span;

const DIAGNOSTIC_ORDER = Order.mapInput(
  Order.Tuple([Order.String, Order.Number, Order.Number, Order.String, Order.String]),
  (reported: (typeof OXLINT_REPORT.Type)["diagnostics"][number]) =>
    [
      reported.filename,
      labelOf(reported)?.line ?? 0,
      labelOf(reported)?.column ?? 0,
      reported.code ?? "",
      reported.message,
    ] as const,
);

const oxlintError = (reported: (typeof OXLINT_REPORT.Type)["diagnostics"][number]) => {
  const label = labelOf(reported);
  const location =
    label === undefined
      ? reported.filename
      : `${reported.filename}:${label.line}${label.column === null ? "" : `:${label.column}`}`;
  return { tag: reported.code ?? OXLINT_TASK, location, message: reported.message };
};

const reportOfDiagnostics = (
  program: string,
  diagnostics: readonly (typeof OXLINT_REPORT.Type)["diagnostics"][number][],
) => {
  const warnings = diagnostics.filter((reported) => reported.severity === OXLINT_WARNING);
  return {
    violations: diagnostics
      .filter((reported) => reported.severity !== OXLINT_WARNING)
      .toSorted(DIAGNOSTIC_ORDER)
      .map((reported) => oxlintError(reported)),
    notes:
      warnings.length === 0
        ? []
        : [
            `${program} also reported ${warnings.length} ${warnings.length === 1 ? "warning" : "warnings"}, which this printer cannot show as warnings`,
          ],
  };
};

const decodedOxlintReport = (program: string, standardOutput: string) =>
  decodedReport(program, Schema.decodeEffect(OXLINT_REPORT), standardOutput);

const printedReports = (standardOutputs: readonly string[]) =>
  standardOutputs.filter((standardOutput) => standardOutput.trim() !== "");

export const oxlintReport = (program: string, ...standardOutputs: readonly string[]) =>
  Effect.forEach(printedReports(standardOutputs), (standardOutput) =>
    decodedOxlintReport(program, standardOutput),
  ).pipe(
    Effect.map((reports) =>
      reportOfDiagnostics(
        program,
        reports.flatMap((report) => report.diagnostics),
      ),
    ),
  );

const reportOfEachReadableRun = (program: string, standardOutputs: readonly string[]) =>
  Effect.forEach(printedReports(standardOutputs), (standardOutput) =>
    decodedOxlintReport(program, standardOutput).pipe(
      Effect.map((report) => Result.succeed(report)),
      Effect.catchTag("ToolReportUndecodable", (unreadable) =>
        Effect.succeed(Result.fail(unreadable)),
      ),
    ),
  ).pipe(
    Effect.map((outcomes) => {
      const [reports, unreadable] = Arrays.separate(outcomes);
      return {
        ...reportOfDiagnostics(
          program,
          reports.flatMap((report) => report.diagnostics),
        ),
        unreadable,
      };
    }),
  );

export const oxlintReportOfEachRun = (program: string, standardOutputs: readonly string[]) =>
  oxlintReport(program, ...standardOutputs).pipe(
    Effect.catchTag("ToolReportUndecodable", () =>
      reportOfEachReadableRun(program, standardOutputs),
    ),
  );

export const lintReportWithOriginalFileNames = (
  program: string,
  standardOutput: string,
  files: readonly string[],
) => {
  const keepsReport = standardOutput.trim() === "" || !files.some((file) => file.includes("\\"));
  if (keepsReport) {
    return Effect.succeed(standardOutput);
  }
  return decodedOxlintReport(program, standardOutput).pipe(
    Effect.flatMap((report) =>
      encodeJson({
        diagnostics: report.diagnostics.map((diagnostic) => ({
          ...diagnostic,
          filename:
            files.find((file) => file.replaceAll("\\", "/") === diagnostic.filename) ??
            diagnostic.filename,
        })),
      }),
    ),
    Effect.catchTag("ToolReportUndecodable", () => Effect.succeed(standardOutput)),
  );
};

export const lintReportDiagnostics = (program: string, standardOutput: string) =>
  decodedOxlintReport(program, standardOutput).pipe(
    Effect.map((report) =>
      report.diagnostics.map((reported) => ({
        code: reported.code,
        message: reported.message,
        filename: reported.filename,
        line: labelOf(reported)?.line,
        column: labelOf(reported)?.column,
      })),
    ),
    Effect.catchTag("ToolReportUndecodable", () => Effect.succeed([])),
  );

export const lintReportWithout = (
  program: string,
  standardOutput: string,
  hasNoCorrectFix: (reported: {
    readonly code: string | undefined;
    readonly message: string;
    readonly filename: string;
    readonly line: number | null | undefined;
    readonly column: number | null | undefined;
  }) => boolean,
) =>
  decodedOxlintReport(program, standardOutput).pipe(
    Effect.flatMap((report) => {
      const kept = report.diagnostics.filter(
        (reported) =>
          !hasNoCorrectFix({
            code: reported.code,
            message: reported.message,
            filename: reported.filename,
            line: labelOf(reported)?.line,
            column: labelOf(reported)?.column,
          }),
      );
      return kept.length === report.diagnostics.length
        ? Effect.succeed({ standardOutput, isEmptied: false })
        : encodeJson({ ...report, diagnostics: kept }).pipe(
            Effect.map((filtered) => ({ standardOutput: filtered, isEmptied: kept.length === 0 })),
          );
    }),
    Effect.catchTag("ToolReportUndecodable", () =>
      Effect.succeed({ standardOutput, isEmptied: false }),
    ),
  );
