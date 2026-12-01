import { ReportedErrors } from "@sshkeda/task/errors";
import { Array as Arrays, Effect, FileSystem, Path, Result, Schema } from "effect";

import { FORMAT_CONFIG_FILE, LINT_CONFIG_FILE } from "../../../../../shared/config-file-names.ts";
import { printableError } from "../../../../../shared/format-reported-failures.ts";
import { TYPED_LINT_EVIDENCE_PATH } from "../../../../../shared/typed-lint-evidence-file.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { encodeJson } from "../../../shared/encode-compact-json.ts";
import { installedBinary } from "../../../shared/find-installed-package-binaries.ts";
import { TYPESCRIPT_PROJECT_FILE } from "../../../shared/load-typescript-project.ts";
import {
  failQuietly,
  quietToolFailure,
  quietViolations,
} from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import { ToolExited } from "../../../shared/project-config-and-tool-errors.ts";
import { openTypeScriptProjectFiles } from "../../../shared/query-the-typescript-project.ts";
import {
  argumentsInRunsOfBoundedSize,
  mergedExit,
  runTool,
} from "../../../shared/run-tools-and-decode-their-reports.ts";
import { checkUnsafeEnumAssignmentsIn } from "./check-unsafe-enum-assignments.ts";
import { collectTypedLintEvidence } from "./collect-typed-lint-evidence.ts";
import {
  hasNoCorrectFix,
  literalComparisonReportsIn,
  literalComparisonsWithNoCorrectFix,
} from "./find-native-reports-with-no-correct-fix.ts";
import { findNonPromiseCatches } from "./find-non-promise-catches.ts";
import { findShebangsOutsideBin } from "./find-shebangs-outside-bin.ts";
import { tsgolintExecutable } from "./find-tsgolint-executable.ts";
import {
  OXLINT_TASK,
  oxlintReportOfEachRun,
  lintReportDiagnostics,
  lintReportWithOriginalFileNames,
  lintReportWithout,
} from "./read-oxlint-json-report.ts";

const OXLINT = "oxlint";
const MAX_OXLINT_THREADS = 4;

const isToolExited = Schema.is(ToolExited);

const reportedErrorsOf = <Requirements>(check: Effect.Effect<void, ReportedErrors, Requirements>) =>
  check.pipe(
    Effect.as([]),
    Effect.catchTag("ReportedErrors", (reported) => Effect.succeed(reported.reportedErrors)),
  );

const oxlintBinary = Effect.gen(function* () {
  const path = yield* Path.Path;
  const packageDirectory = yield* path.fromFileUrl(new URL(".", import.meta.url));
  return yield* installedBinary(packageDirectory, "oxlint", "oxlint");
});

const OXLINT_ARGUMENTS = [
  "--config",
  LINT_CONFIG_FILE,
  "--disable-nested-config",
  "--no-ignore",
  `--threads=${Math.min(MAX_OXLINT_THREADS, navigator.hardwareConcurrency)}`,
  "--tsconfig",
  TYPESCRIPT_PROJECT_FILE,
  "--format",
  "json",
  "--",
] as const;

export const exitsOfOxlintOn =
  (
    directory: string,
    nonPromiseCatches: ReadonlyMap<string, readonly number[]>,
    typedEvidence: Effect.Success<ReturnType<typeof collectTypedLintEvidence>>,
    projects: Parameters<typeof literalComparisonsWithNoCorrectFix>[0],
  ) =>
  (files: readonly string[]) =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const binary = yield* oxlintBinary;
      const backend = yield* tsgolintExecutable;
      const catches = Object.fromEntries(
        files.flatMap((file) => {
          const positions = nonPromiseCatches.get(file);
          return positions === undefined ? [] : [[path.join(directory, file), positions] as const];
        }),
      );
      const evidence = Object.fromEntries(
        files.flatMap((file) => {
          const facts = typedEvidence.evidence.get(file);
          return facts === undefined ? [] : [[path.join(directory, file), facts] as const];
        }),
      );
      const sourceHashes = Object.fromEntries(
        files.flatMap((file) => {
          const sourceHash = typedEvidence.sourceHashes.get(file);
          return sourceHash === undefined
            ? []
            : [[path.join(directory, file), sourceHash] as const];
        }),
      );
      const evidenceFile = yield* fileSystem.makeTempFileScoped();
      yield* fileSystem.writeFileString(
        evidenceFile,
        yield* encodeJson({ typed: evidence, nonPromiseCatches: catches, sourceHashes }),
      );
      return yield* runTool(
        OXLINT,
        process.execPath,
        [binary, ...OXLINT_ARGUMENTS, ...files],
        directory,
        {
          OXLINT_TSGOLINT_PATH: backend,
          [TYPED_LINT_EVIDENCE_PATH]: evidenceFile,
        },
      );
    }).pipe(
      Effect.scoped,
      Effect.as([]),
      Effect.catchTags({
        ToolStoppedBySignal: (stopped) => Effect.succeed([stopped]),
        ToolExited: (exited) =>
          lintReportWithOriginalFileNames(OXLINT, exited.standardOutput, files).pipe(
            Effect.flatMap((standardOutput) =>
              Effect.gen(function* () {
                const literalComparisons = literalComparisonReportsIn(
                  yield* lintReportDiagnostics(OXLINT, standardOutput),
                );
                const comparisonsWithNoCorrectFix =
                  literalComparisons.length === 0
                    ? []
                    : yield* literalComparisonsWithNoCorrectFix(projects, literalComparisons);
                return yield* lintReportWithout(OXLINT, standardOutput, (reported) =>
                  hasNoCorrectFix(
                    [
                      ...(typedEvidence.reportsWithNoCorrectFix.get(reported.filename) ?? []),
                      ...comparisonsWithNoCorrectFix.filter(
                        ({ filename }) => filename === reported.filename,
                      ),
                    ],
                    reported,
                  ),
                );
              }),
            ),
            Effect.map(({ standardOutput, isEmptied }) =>
              isEmptied
                ? []
                : [
                    new ToolExited({
                      program: exited.program,
                      command: exited.command,
                      code: exited.code,
                      standardError: exited.standardError,
                      standardOutput,
                    }),
                  ],
            ),
          ),
      }),
    );

const openProjectForLint = (directory: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const projectFile = path.join(directory, TYPESCRIPT_PROJECT_FILE);
    const { projects } = yield* openTypeScriptProjectFiles(projectFile);
    const project = yield* ProjectModel;
    const { textRefused: isFormatConfigRefused } = yield* project.formatConfigIn(directory);
    const linted = yield* project.lintedFilesFor(projectFile);
    const owned = yield* project.ownedFilesAmong(directory, linted);
    return {
      files: owned.filter((file) => !isFormatConfigRefused || file !== FORMAT_CONFIG_FILE),
      projects,
    };
  }).pipe(quietViolations(OXLINT_TASK));

const checkLintRulesWithOxlintOn = (
  directory: string,
  files: readonly string[],
  projects: Parameters<typeof findNonPromiseCatches>[0],
) =>
  Effect.gen(function* () {
    const selectedFiles = new Set(files);
    const [nonPromiseCatches, typedEvidence] = yield* Effect.all(
      [
        findNonPromiseCatches(projects, selectedFiles).pipe(
          Effect.withSpan("classify-catch-receivers"),
        ),
        collectTypedLintEvidence(directory, projects, selectedFiles).pipe(
          Effect.withSpan("collect-typed-lint-evidence"),
        ),
      ],
      { concurrency: "unbounded" },
    ).pipe(quietViolations(OXLINT_TASK));
    const exits = yield* Effect.forEach(
      [
        ...argumentsInRunsOfBoundedSize(files.filter((file) => !file.includes("\\"))),
        ...files.filter((file) => file.includes("\\")).map((file) => [file]),
      ],
      exitsOfOxlintOn(directory, nonPromiseCatches, typedEvidence, projects),
    ).pipe(Effect.withSpan("run-oxlint"), quietViolations(OXLINT_TASK));
    const [exitedBatches, stoppedBatches] = Arrays.partition(exits.flat(), (outcome) =>
      isToolExited(outcome) ? Result.succeed(outcome) : Result.fail(outcome),
    );
    const exitedReport = Arrays.isReadonlyArrayNonEmpty(exitedBatches)
      ? yield* reportedErrorsOf(
          Effect.fail(mergedExit(exitedBatches)).pipe(
            quietToolFailure(OXLINT_TASK, (exited) =>
              oxlintReportOfEachRun(
                exited.program,
                exitedBatches.map(({ standardOutput }) => standardOutput),
              ),
            ),
          ),
        )
      : [];
    if (Arrays.isReadonlyArrayNonEmpty(stoppedBatches)) {
      return yield* failQuietly(
        OXLINT_TASK,
        stoppedBatches[0],
        Arrays.appendAll(exitedReport, Arrays.map(stoppedBatches, printableError)),
      );
    }
    if (Arrays.isReadonlyArrayNonEmpty(exitedReport)) {
      return yield* new ReportedErrors({ reportedErrors: exitedReport });
    }
  });

export const checkLintRulesWithOxlintIn = (directory: string) =>
  Effect.gen(function* () {
    const { files, projects } = yield* openProjectForLint(directory);
    if (files.length === 0) {
      return;
    }
    const [enumErrors, lintErrors, shebangErrors] = yield* Effect.all(
      [
        reportedErrorsOf(
          checkUnsafeEnumAssignmentsIn(directory, files).pipe(
            Effect.withSpan("unsafe-enum-assignments"),
          ),
        ),
        reportedErrorsOf(
          checkLintRulesWithOxlintOn(directory, files, projects).pipe(
            Effect.withSpan("lint-rules"),
          ),
        ),
        reportedErrorsOf(
          findShebangsOutsideBin(directory, files).pipe(
            Effect.withSpan("shebangs-outside-bin"),
            quietViolations(OXLINT_TASK),
          ),
        ),
      ],
      { concurrency: "unbounded" },
    );
    const allReportedErrors = [...lintErrors, ...enumErrors, ...shebangErrors];
    if (Arrays.isReadonlyArrayNonEmpty(allReportedErrors)) {
      return yield* new ReportedErrors({ reportedErrors: allReportedErrors });
    }
  }).pipe(Effect.scoped);
