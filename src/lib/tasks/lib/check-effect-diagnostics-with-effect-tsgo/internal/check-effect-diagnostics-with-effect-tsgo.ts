import { ReportedErrors } from "@sshkeda/task/errors";
import { Array as Arrays, Effect, Path } from "effect";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { distinctPrintedErrors } from "../../../shared/check-each-nested-package.ts";
import { encodeJson } from "../../../shared/encode-compact-json.ts";
import { installedBinary } from "../../../shared/find-installed-package-binaries.ts";
import { TYPESCRIPT_PROJECT_FILE } from "../../../shared/load-typescript-project.ts";
import {
  quietToolFailure,
  quietViolations,
} from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import { projectConfigFiles } from "../../../shared/query-the-typescript-project.ts";
import { runTool } from "../../../shared/run-tools-and-decode-their-reports.ts";
import { effectViolationsReport } from "./read-effect-tsgo-json-report.ts";
import { intentionalDuplicatePackagesIn } from "./read-project-effect-package-allowlist.ts";

const {
  check: EFFECT_TSGO,
  severities: EFFECT_DIAGNOSTIC_SEVERITY,
  generatedFileSeverities,
} = RULE_REGISTRY.effectDiagnostics;

export const checkEffectDiagnosticsOfProject = (
  project: string,
  generatedFiles: readonly string[] = [],
  directory = ".",
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const projectFile = path.resolve(directory, project);
    const checkDirectory = yield* path.fromFileUrl(new URL(".", import.meta.url));
    const configuration = yield* encodeJson({
      allowedDuplicatedPackages: yield* intentionalDuplicatePackagesIn(projectFile),
      diagnosticSeverity: EFFECT_DIAGNOSTIC_SEVERITY,
      overrides: generatedFiles.map((file) => ({
        include: [file],
        options: {
          diagnosticSeverity: generatedFileSeverities,
        },
      })),
    });
    const binary = yield* installedBinary(checkDirectory, "@effect/tsgo", EFFECT_TSGO);
    yield* runTool(
      EFFECT_TSGO,
      process.execPath,
      [
        binary,
        "diagnostics",
        "--project",
        projectFile,
        "--strict",
        "--format",
        "json",
        "--lspconfig",
        configuration,
      ],
      checkDirectory,
    );
  });

export const effectDiagnosticsIn = (directory: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const generated = [
      ...(yield* ProjectModel.use((project) => project.lintConfigIn(directory)).pipe(
        quietViolations(EFFECT_TSGO),
      )).generated,
    ].map((file) => path.resolve(directory, file));
    const configFiles = yield* projectConfigFiles(
      path.join(directory, TYPESCRIPT_PROJECT_FILE),
    ).pipe(quietViolations(EFFECT_TSGO));
    const reportedByConfig = yield* Effect.forEach(configFiles, (configFile) =>
      checkEffectDiagnosticsOfProject(
        path.relative(directory, configFile),
        generated,
        directory,
      ).pipe(
        quietToolFailure(EFFECT_TSGO, (exited) =>
          effectViolationsReport(EFFECT_TSGO, exited.standardOutput),
        ),
        Effect.as([]),
        Effect.catchTag("ReportedErrors", ({ reportedErrors }) => Effect.succeed(reportedErrors)),
      ),
    );
    const reportedErrors = distinctPrintedErrors(reportedByConfig.flat());
    if (Arrays.isArrayNonEmpty(reportedErrors)) {
      return yield* new ReportedErrors({ reportedErrors });
    }
  });
