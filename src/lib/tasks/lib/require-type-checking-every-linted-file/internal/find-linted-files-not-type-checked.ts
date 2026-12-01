import { Effect, Path, Schema } from "effect";
import { ScriptKind } from "typescript/unstable/ast";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { inEachPackage } from "../../../shared/check-each-nested-package.ts";
import { isDeclarationFile } from "../../../shared/classify-files-by-role.ts";
import { TYPESCRIPT_PROJECT_FILE } from "../../../shared/load-typescript-project.ts";
import { quietViolations } from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import {
  effectiveCompilerOptions,
  packageSourceFilesOfEachProject,
} from "../../../shared/query-the-typescript-project.ts";
import { realPathOf } from "../../../shared/resolve-absolute-paths.ts";

const {
  check: LINTED_FILES_TYPE_CHECKED,
  options: OPTIONS_THAT_SKIP_FILES,
  isTypeChecked,
  violationFor,
  LintedFilesNotTypeChecked,
} = RULE_REGISTRY.typeCoverage;

const JAVASCRIPT_SCRIPT_KINDS = new Set([ScriptKind.JS, ScriptKind.JSX]);

export const findLintedFilesNotTypeChecked = (projectFile: string, shownPackageDirectory = ".") =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const shownPathOf = (configFile: string) =>
      path.join(shownPackageDirectory, path.relative(path.dirname(projectFile), configFile));
    const project = yield* ProjectModel;
    const linted = yield* project.lintedFilesFor(projectFile);
    const owned = new Set(yield* project.ownedFilesAmong(path.dirname(projectFile), linted));
    const compilations = (yield* Effect.forEach(
      yield* packageSourceFilesOfEachProject(projectFile),
      ({ configFile, sourceFiles }) =>
        Effect.gen(function* () {
          const options = yield* effectiveCompilerOptions(projectFile, configFile).pipe(
            Effect.flatMap(Schema.decodeUnknownEffect(OPTIONS_THAT_SKIP_FILES)),
          );
          return yield* Effect.forEach(
            sourceFiles,
            ([file, sourceFile]) =>
              realPathOf(path.join(path.dirname(projectFile), file)).pipe(
                Effect.map((realFile) => ({
                  realFile,
                  configFile,
                  isDeclarationFile: sourceFile.isDeclarationFile,
                  typeChecked: isTypeChecked(
                    sourceFile.isDeclarationFile,
                    JAVASCRIPT_SCRIPT_KINDS.has(sourceFile.scriptKind),
                    options,
                  ),
                })),
              ),
            { concurrency: "unbounded" },
          );
        }),
    )).flat();
    const lintedRealFiles = yield* Effect.forEach(
      linted,
      (file) =>
        realPathOf(path.join(path.dirname(projectFile), file)).pipe(
          Effect.map((realFile) => ({ file, realFile })),
        ),
      { concurrency: "unbounded" },
    );
    const violations = lintedRealFiles.flatMap(({ file, realFile }) => {
      const compiling = compilations.filter((compilation) => compilation.realFile === realFile);
      const isGeneratedDeclarationFile =
        !owned.has(file) &&
        (isDeclarationFile(file) || compiling.some((compilation) => compilation.isDeclarationFile));
      const isTypeCheckedOrExempt =
        isGeneratedDeclarationFile || compiling.some(({ typeChecked }) => typeChecked);
      return isTypeCheckedOrExempt ? [] : [violationFor(file, shownPathOf, projectFile, compiling)];
    });
    if (violations.length > 0) {
      return yield* new LintedFilesNotTypeChecked({ violations });
    }
  });

export const lintedFilesNotTypeCheckedInEachPackage = inEachPackage(
  LINTED_FILES_TYPE_CHECKED,
  (packageDirectory, packageDirectoryFromTheProject) =>
    Path.Path.use((path) =>
      findLintedFilesNotTypeChecked(
        path.join(packageDirectory, TYPESCRIPT_PROJECT_FILE),
        packageDirectoryFromTheProject,
      ).pipe(quietViolations(LINTED_FILES_TYPE_CHECKED)),
    ),
);
