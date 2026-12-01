const REPORTED_BY_4_5_2_ONLY = "4.5.2 only";

export const linesReportedByFive = (
  cases: readonly {
    readonly reports: readonly { readonly line: string; readonly reportedBy: string }[];
  }[],
) =>
  cases.flatMap(({ reports }) =>
    reports.flatMap(({ line, reportedBy }) =>
      reportedBy === REPORTED_BY_4_5_2_ONLY ? [] : [line],
    ),
  );
