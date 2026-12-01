import type { PrintableError } from "@sshkeda/task/errors";

import {
  printableError,
  printableErrorWith,
} from "../../../../../shared/format-reported-failures.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { linesOf } from "../../../shared/run-tools-and-decode-their-reports.ts";

const {
  locatedViolation: LOCATED_TYPE_CHECK_VIOLATION,
  unlocatedViolation: UNLOCATED_TYPE_CHECK_VIOLATION,
  continuation: CONTINUATION,
  summary: SUMMARY,
  summaryRow: SUMMARY_ROW,
  isInARefusedFormatConfig,
  TypeCheckLineUnrecognized,
} = RULE_REGISTRY.bunTypeCheck;

const readLine = (
  read: { readonly violations: PrintableError[]; readonly continues: boolean },
  line: string,
) => {
  const [, file, lineNumber, columnNumber, locatedCode, locatedMessage] =
    LOCATED_TYPE_CHECK_VIOLATION.exec(line) ?? [];
  const [, unlocatedCode, unlocatedMessage] = UNLOCATED_TYPE_CHECK_VIOLATION.exec(line) ?? [];
  const previous = read.violations.at(-1);
  const isLocatedViolation =
    file !== undefined &&
    lineNumber !== undefined &&
    columnNumber !== undefined &&
    locatedCode !== undefined &&
    locatedMessage !== undefined;
  if (isLocatedViolation) {
    read.violations.push({
      tag: locatedCode,
      location: `${file}:${lineNumber}:${columnNumber}`,
      message: locatedMessage,
    });
    return { violations: read.violations, continues: true };
  }
  const isUnlocatedViolation = unlocatedCode !== undefined && unlocatedMessage !== undefined;
  if (isUnlocatedViolation) {
    read.violations.push({ tag: unlocatedCode, message: unlocatedMessage });
    return { violations: read.violations, continues: true };
  }
  const continuesPreviousViolation =
    read.continues && previous !== undefined && CONTINUATION.test(line);
  if (continuesPreviousViolation) {
    read.violations.splice(
      -1,
      1,
      printableErrorWith(previous, { message: `${previous.message}\n${line.trim()}` }),
    );
    return { violations: read.violations, continues: true };
  }
  read.violations.push(printableError(new TypeCheckLineUnrecognized({ line })));
  return { violations: read.violations, continues: false };
};

export const bunCheckLinesWithoutRecap = (output: string) => {
  const recap = { readingRows: false };
  return linesOf(output).filter((line) => {
    if (SUMMARY.test(line.trim())) {
      recap.readingRows = true;
      return false;
    }
    const isRecapRow = recap.readingRows && SUMMARY_ROW.test(line);
    if (isRecapRow) {
      return false;
    }
    recap.readingRows = false;
    return true;
  });
};

export const typeCheckReport = (
  standardOutput: string,
  refusedFormatConfigs: readonly string[],
) => {
  const read = { violations: new Array<PrintableError>(), continues: false };
  for (const line of bunCheckLinesWithoutRecap(standardOutput)) {
    read.continues = readLine(read, line).continues;
  }
  const isReportedByTheFormatCheck = (violation: PrintableError) =>
    isInARefusedFormatConfig(violation.location, refusedFormatConfigs);
  return {
    violations: read.violations.filter((violation) => !isReportedByTheFormatCheck(violation)),
    leavesToTheFormatCheck: read.violations.some(isReportedByTheFormatCheck),
    reportsOnlyWhatTheFormatCheckReports:
      read.violations.length > 0 && read.violations.every(isReportedByTheFormatCheck),
    notes: [],
  };
};
