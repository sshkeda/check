import { Schema } from "effect";

const TYPE_CHECK = "type-check";

const LOCATED_TYPE_CHECK_VIOLATION =
  /^(?<file>.+)\((?<line>\d+),(?<column>\d+)\): error (?<code>TS\d+): (?<message>.*)$/u;
const UNLOCATED_TYPE_CHECK_VIOLATION = /^error (?<code>TS\d+): (?<message>.*)$/u;
const CONTINUATION = /^\s+\S/u;
const SUMMARY =
  /^Found \d+ errors? in \d+ files?, checked \d+ files? across \d+ projects?(?: \[[^\]]+\])?$/u;
const SUMMARY_ROW = /^\s+\d+\s+\S.*:\d+$/u;

const bunCheckArguments = (projectFile: string, directory: string) => [
  "check",
  "--project",
  projectFile,
  "--no-pretty",
  "--all",
  "--build",
  `--cwd=${directory}`,
];

const isInARefusedFormatConfig = (
  location: string | undefined,
  refusedFormatConfigs: readonly string[],
) => refusedFormatConfigs.some((file) => location?.startsWith(`${file}:`) === true);

class TypeCheckLineUnrecognized extends Schema.TaggedError<TypeCheckLineUnrecognized>()(
  "TypeCheckLineUnrecognized",
  { line: Schema.String },
) {
  public override get message() {
    return `${TYPE_CHECK} printed a line that is not a diagnostic or its continuation: ${this.line}`;
  }
}

export const BUN_TYPE_CHECK_RULES = {
  check: TYPE_CHECK,
  argumentsFor: bunCheckArguments,
  locatedViolation: LOCATED_TYPE_CHECK_VIOLATION,
  unlocatedViolation: UNLOCATED_TYPE_CHECK_VIOLATION,
  continuation: CONTINUATION,
  summary: SUMMARY,
  summaryRow: SUMMARY_ROW,
  isInARefusedFormatConfig,
  TypeCheckLineUnrecognized,
} as const;
