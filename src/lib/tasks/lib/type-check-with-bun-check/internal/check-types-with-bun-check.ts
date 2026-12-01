import { Effect, FileSystem, Path, Ref } from "effect";

import {
  FORMAT_CONFIG_FILE,
  PACKAGE_MANIFEST_FILE,
} from "../../../../../shared/config-file-names.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { inEachPackage, packageDirectoriesIn } from "../../../shared/check-each-nested-package.ts";
import { TYPESCRIPT_PROJECT_FILE } from "../../../shared/load-typescript-project.ts";
import {
  quietToolFailure,
  quietViolations,
} from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import { absolutePathOf } from "../../../shared/resolve-absolute-paths.ts";
import { runTool } from "../../../shared/run-tools-and-decode-their-reports.ts";
import { formatting } from "../../format-with-bun-fmt/index.ts";
import { bunCheckLinesWithoutRecap, typeCheckReport } from "./read-bun-check-output.ts";

const { check: TYPE_CHECK, argumentsFor: bunCheckArguments } = RULE_REGISTRY.bunTypeCheck;

const BUN = "bun";
const EMPTY_PACKAGE_MANIFEST = "{}\n";

const typeCheckRun = (
  directory: string,
  refusedFormatConfigs: readonly string[],
  leaveToTheFormatCheck: Effect.Effect<void>,
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directoryWithoutPackageScripts = yield* fileSystem.makeTempDirectoryScoped();
    yield* fileSystem.writeFileString(
      path.join(directoryWithoutPackageScripts, PACKAGE_MANIFEST_FILE),
      EMPTY_PACKAGE_MANIFEST,
    );
    yield* runTool(
      BUN,
      BUN,
      bunCheckArguments(TYPESCRIPT_PROJECT_FILE, yield* absolutePathOf(directory)),
      directoryWithoutPackageScripts,
    ).pipe(
      Effect.catchTag("ToolExited", (exited) => {
        const report = typeCheckReport(exited.standardOutput, refusedFormatConfigs);
        const leftToTheFormatCheck = report.leavesToTheFormatCheck
          ? leaveToTheFormatCheck
          : Effect.void;
        return report.reportsOnlyWhatTheFormatCheckReports
          ? leftToTheFormatCheck
          : leftToTheFormatCheck.pipe(Effect.andThen(Effect.fail(exited)));
      }),
    );
  }).pipe(
    Effect.scoped,
    quietToolFailure(
      TYPE_CHECK,
      (exited) => Effect.succeed(typeCheckReport(exited.standardOutput, refusedFormatConfigs)),
      (exited) => bunCheckLinesWithoutRecap(exited.standardError).join("\n"),
    ),
  );

const refusedFormatConfigsIn = (directory: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    return yield* Effect.filter(
      (yield* packageDirectoriesIn(directory)).map((packageDirectory) =>
        path.join(packageDirectory, FORMAT_CONFIG_FILE),
      ),
      (formatConfig) =>
        Effect.flatMap(
          project.formatConfigIn(path.join(directory, path.dirname(formatConfig))),
          ({ refused }) => refused,
        ),
      { concurrency: "unbounded" },
    );
  }).pipe(quietViolations(TYPE_CHECK));

const checkTypesWithBunCheckIn = (directory: string, leaveToTheFormatCheck: Effect.Effect<void>) =>
  Effect.flatMap(refusedFormatConfigsIn(directory), (refusedFormatConfigs) =>
    typeCheckRun(directory, refusedFormatConfigs, leaveToTheFormatCheck),
  );

export const typesCheckedInEachPackage = Effect.gen(function* () {
  const isLeftToTheFormatCheck = yield* Ref.make(false);
  const typeChecked = yield* inEachPackage(TYPE_CHECK, (packageDirectory) =>
    checkTypesWithBunCheckIn(packageDirectory, Ref.set(isLeftToTheFormatCheck, true)),
  ).pipe(
    Effect.as(Effect.void),
    Effect.catchTag("ReportedErrors", (reported) => Effect.succeed(Effect.fail(reported))),
  );
  const formatChecked = (yield* Ref.get(isLeftToTheFormatCheck))
    ? yield* formatting.pipe(
        Effect.as(Effect.void),
        Effect.catchTag("AwaitedTaskFailed", (failed) => Effect.succeed(Effect.fail(failed))),
      )
    : Effect.void;
  yield* typeChecked;
  yield* formatChecked;
});
