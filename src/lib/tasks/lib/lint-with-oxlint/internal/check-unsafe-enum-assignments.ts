import { Array as Arrays, Effect, FileSystem, Path, Schema } from "effect";

import {
  printableError,
  printableErrorWith,
} from "../../../../../shared/format-reported-failures.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { encodeJson } from "../../../shared/encode-compact-json.ts";
import {
  couldNotRun,
  failQuietly,
  quietToolFailure,
  quietViolations,
} from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import {
  ToolExited,
  ToolReportedViolations,
  ToolStoppedBySignal,
} from "../../../shared/project-config-and-tool-errors.ts";
import { runToolForItsOutputBytes } from "../../../shared/run-tools-and-decode-their-reports.ts";
import { tsgolintExecutable } from "./find-tsgolint-executable.ts";
import { tsgolintRuleMessages } from "./read-tsgolint-rule-messages.ts";

const { name: RULE_NAME, outputTag, EnumLintFailed } = RULE_REGISTRY.enumAssignments;

const TSGOLINT = "tsgolint";
const HEADLESS_ARGUMENTS = ["headless"] as const;
const PAYLOAD_VERSION = 2;

const signalFailureWithoutTheProtocolOutput = (stopped: ToolStoppedBySignal) =>
  failQuietly(TSGOLINT, stopped, [
    printableErrorWith(printableError(stopped), {
      message: new ToolStoppedBySignal({
        program: stopped.program,
        command: stopped.command,
        signal: stopped.signal,
        standardOutput: "",
        standardError: stopped.standardError,
      }).message,
    }),
  ]);

const decodedRuleMessages = (output: Buffer) =>
  Effect.try({
    try: () => tsgolintRuleMessages(output),
    catch: (cause) =>
      Schema.is(EnumLintFailed)(cause) ? cause : new EnumLintFailed({ reason: String(cause) }),
  });

const errorsTsgolintReportedOnExit = (output: Buffer) =>
  decodedRuleMessages(output).pipe(
    Effect.as({ violations: [], notes: [] }),
    Effect.catchTag("EnumLintFailed", (failed) =>
      Effect.succeed({ violations: [printableError(failed)], notes: [] }),
    ),
  );

const unsafeEnumViolationsIn = (
  directory: string,
  reports: ReturnType<typeof tsgolintRuleMessages>,
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const fileSystem = yield* FileSystem.FileSystem;
    return yield* Effect.forEach(
      reports.filter((report) => report.rule === RULE_NAME && report.file_path !== null),
      (report) =>
        Effect.gen(function* () {
          const filename = report.file_path ?? "";
          const source = yield* fileSystem.readFile(filename);
          const preceding = Buffer.from(source)
            .subarray(0, report.range?.pos ?? 0)
            .toString("utf8");
          const lines = preceding.split("\n");
          const column = (lines.at(-1)?.length ?? 0) + 1;
          return {
            tag: outputTag,
            location: `${path.relative(directory, filename)}:${lines.length}:${column}`,
            message: report.message.description,
          };
        }),
    );
  });

const ranTsgolint = (binary: string, directory: string, files: readonly string[]) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const input = yield* encodeJson({
      version: PAYLOAD_VERSION,
      configs: [
        {
          file_paths: files.map((file) => path.resolve(directory, file)),
          rules: [{ name: RULE_NAME }],
        },
      ],
    });
    const ran = yield* runToolForItsOutputBytes(TSGOLINT, binary, HEADLESS_ARGUMENTS, {
      standardInput: Buffer.from(input),
    });
    return {
      command: ran.command,
      code: ran.code,
      output: ran.standardOutput,
      standardError: ran.standardError.trim(),
    };
  });

export const checkUnsafeEnumAssignmentsWith = (
  binary: string,
  directory: string,
  files: readonly string[],
) =>
  Effect.gen(function* () {
    const { command, code, output, standardError } = yield* ranTsgolint(
      binary,
      directory,
      files,
    ).pipe(
      Effect.catchTags({
        ToolStoppedBySignal: signalFailureWithoutTheProtocolOutput,
        ToolNotStarted: (notStarted) => couldNotRun(TSGOLINT, notStarted),
        PlatformError: (platformFailure) => couldNotRun(TSGOLINT, platformFailure),
        SchemaError: (schemaFailure) => couldNotRun(TSGOLINT, schemaFailure),
      }),
    );
    if (code !== 0) {
      return yield* Effect.fail(
        new ToolExited({
          program: TSGOLINT,
          command,
          code,
          standardOutput: output.toString("utf8"),
          standardError,
        }),
      ).pipe(quietToolFailure(TSGOLINT, () => errorsTsgolintReportedOnExit(output)));
    }
    const violations = yield* Effect.flatMap(decodedRuleMessages(output), (reports) =>
      unsafeEnumViolationsIn(directory, reports),
    ).pipe(quietViolations(TSGOLINT));
    if (Arrays.isReadonlyArrayNonEmpty(violations)) {
      const reported = new ToolReportedViolations({
        program: TSGOLINT,
        command,
        code,
        count: violations.length,
      });
      return yield* failQuietly(
        TSGOLINT,
        reported,
        Arrays.append(violations, printableError(reported)),
      );
    }
  });

export const checkUnsafeEnumAssignmentsIn = (directory: string, files: readonly string[]) =>
  Effect.flatMap(tsgolintExecutable.pipe(quietViolations(TSGOLINT)), (binary) =>
    checkUnsafeEnumAssignmentsWith(binary, directory, files),
  );
