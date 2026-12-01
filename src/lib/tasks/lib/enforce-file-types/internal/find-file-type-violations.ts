import { Effect, Option } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../../../shared/config-file-names.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { inEachPackage } from "../../../shared/check-each-nested-package.ts";
import { quietViolations } from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";

const { toolFileOf } = RULE_REGISTRY.layout;

const { fileTypes } = RULE_REGISTRY;
const { PatchedDependenciesMalformed } = RULE_REGISTRY.layoutGrants;

export const findFileTypeViolations = (directory: string) =>
  Effect.gen(function* () {
    const project = yield* ProjectModel;
    const packageFiles = yield* project.listedFilesIn(directory);
    const grants = yield* project.lintConfigIn(directory).pipe(
      Effect.map((config) => config.grants),
      Effect.asSome,
      Effect.catchTag("LintConfigRefused", () => Effect.succeedNone),
    );
    if (Option.isNone(grants)) {
      return;
    }
    const manifest = yield* project.rootManifestIn(directory);
    const patches =
      manifest === undefined
        ? []
        : yield* Effect.fromResult(manifest.patches).pipe(
            Effect.mapError(
              (error) =>
                new PatchedDependenciesMalformed({
                  location: PACKAGE_MANIFEST_FILE,
                  reason: error.message,
                }),
            ),
          );
    const listedPatchPaths = new Set(patches.map(({ patchPath }) => patchPath));
    const violations = packageFiles
      .filter(
        (path) =>
          !fileTypes.isAllowed(
            path,
            grants.value,
            listedPatchPaths,
            toolFileOf(path)?.allowsFileType === true,
          ),
      )
      .map(
        (location) => new fileTypes.Finding({ location, fileType: fileTypes.fileTypeOf(location) }),
      );
    if (violations.length > 0) {
      return yield* new fileTypes.Failure({ violations });
    }
  });

export const fileTypeViolationsOfEachPackage = inEachPackage(fileTypes.task, (packageDirectory) =>
  findFileTypeViolations(packageDirectory).pipe(quietViolations(fileTypes.task)),
);
