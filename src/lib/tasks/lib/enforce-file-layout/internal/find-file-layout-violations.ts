import { Effect, Option, Path, Predicate, Ref, Result } from "effect";

import { fileNameOf, isWithin } from "../../../../../shared/match-file-names-and-path-prefixes.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { inEachPackage } from "../../../shared/check-each-nested-package.ts";
import {
  enclosingDirectoriesAmong,
  isPackageManifest,
  isScript,
} from "../../../shared/classify-files-by-role.ts";
import { lintConfigFile } from "../../../shared/declare-lint-config-task.ts";
import { isInsideAnyDirectory } from "../../../shared/list-package-files.ts";
import { quietViolations } from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import { manifestViolations, repositoryOf } from "./find-manifest-layout-violations.ts";
import {
  directoriesHoldingOnlyADirectory,
  directoriesOfPackage,
  directoryNameViolations,
  directoryShapeViolations,
  duplicateFileNameViolations,
} from "./find-module-layout-violations.ts";
import {
  packageRootViolations,
  pathViolations,
  sourceViolations,
} from "./find-path-and-script-violations.ts";

const GRANTS_OF_A_REFUSED_CONFIG_ARE_REPORTED_BY_THE_LINT_CONFIG_TASK = Effect.succeedNone;

export const findFileLayoutViolations = (
  directory: string,
  noteRefusedGrants: Effect.Effect<void> = Effect.void,
) =>
  Effect.gen(function* () {
    const pathModule = yield* Path.Path;
    const repository = yield* repositoryOf(directory);
    const project = yield* ProjectModel;
    const { packageFiles: paths, nestedPackageDirectories } = yield* project.inventoryIn(directory);
    const lintConfig = yield* project.lintConfigIn(directory).pipe(
      Effect.asSome,
      Effect.catchTag("LintConfigRefused", ({ violations }) =>
        Effect.andThen(
          violations.every((violation) => Predicate.isTagged(violation, "ConfigFileMissing"))
            ? Effect.void
            : noteRefusedGrants,
          GRANTS_OF_A_REFUSED_CONFIG_ARE_REPORTED_BY_THE_LINT_CONFIG_TASK,
        ),
      ),
    );
    const rootManifest = yield* project.rootManifestIn(directory);
    const binaryFiles =
      rootManifest === undefined ? undefined : yield* Effect.fromResult(rootManifest.binaryFiles);
    const ownedPaths = yield* project.ownedFilesIn(directory);
    const allPaths = Option.match(lintConfig, {
      onNone: () => paths,
      onSome: ({ generated }) => [...new Set([...paths, ...generated])],
    });
    const generated = Option.getOrUndefined(lintConfig)?.generated;
    const patches = rootManifest?.patches ?? Result.succeed([]);
    const listedPatches = Result.isSuccess(patches) ? patches.success : undefined;
    const isNamedByBunPatch = (path: string) =>
      listedPatches?.some(
        ({ dependency, patchPath }) =>
          patchPath === path &&
          fileNameOf(path) === RULE_REGISTRY.patchGrant.fileNameOf(dependency),
      ) === true &&
      Option.exists(lintConfig, ({ grants }) => RULE_REGISTRY.patchGrant.covers(path, grants));
    const ownedParents = enclosingDirectoriesAmong(ownedPaths);
    const ownedDirectories = new Set([
      ...ownedParents,
      ...enclosingDirectoriesAmong(nestedPackageDirectories),
    ]);
    const outermostPackages = nestedPackageDirectories.filter(
      (nested) => !isInsideAnyDirectory(nested, nestedPackageDirectories),
    );
    const packageDirectories = directoriesOfPackage(allPaths, outermostPackages);
    const shapeExemptDirectories = Option.match(lintConfig, {
      onNone: () => [],
      onSome: ({ grants }) =>
        RULE_REGISTRY.layoutGrants.directoriesExemptFromShapeRules(ownedDirectories, grants),
    });
    const isShapeChecked = ({ location }: { readonly location: string }) =>
      !shapeExemptDirectories.some((exempt) => isWithin(location, exempt));
    const grantViolations = Option.match(lintConfig, {
      onNone: () => [],
      onSome: (found) => [
        ...RULE_REGISTRY.layoutGrants.permissionGrantViolations(
          allPaths,
          packageDirectories,
          directoriesOfPackage(ownedPaths, outermostPackages),
          found,
          isScript,
        ),
        ...RULE_REGISTRY.layoutGrants.patchGrantViolations(patches, found.grants),
      ],
    });
    const fileViolations = yield* Effect.forEach(
      paths.filter((file) => generated?.has(file) !== true || isPackageManifest(file)),
      (path) =>
        Effect.gen(function* () {
          const found = pathViolations(
            path,
            isNamedByBunPatch(path),
            isShapeChecked({ location: path }),
          );
          const isScriptFile = isScript(path);
          const isNeitherScriptNorManifest = !isScriptFile && !isPackageManifest(path);
          if (isNeitherScriptNorManifest) {
            return found;
          }
          const file = pathModule.join(directory, path);
          return [
            ...found,
            ...(isScriptFile
              ? sourceViolations(path, yield* project.textAt(file), binaryFiles?.has(path))
              : yield* manifestViolations(path, yield* project.manifestAt(file), repository)),
          ];
        }),
      { concurrency: "unbounded" },
    );
    const violations = [
      ...fileViolations.flat(),
      ...directoryNameViolations(ownedParents),
      ...directoryShapeViolations(ownedPaths, ownedParents).filter((violation) =>
        isShapeChecked(violation),
      ),
      ...directoriesHoldingOnlyADirectory(allPaths, packageDirectories).filter(
        (violation) => ownedDirectories.has(violation.location) && isShapeChecked(violation),
      ),
      ...packageRootViolations(ownedPaths),
      ...duplicateFileNameViolations(ownedPaths),
      ...grantViolations,
    ];
    if (violations.length > 0) {
      return yield* new RULE_REGISTRY.layout.Failure({ violations });
    }
  });

const LAYOUT = RULE_REGISTRY.layout.task;

const fileLayoutViolationsOfEachPackage = (noteRefusedGrants: Effect.Effect<void>) =>
  inEachPackage(LAYOUT, (directory) =>
    findFileLayoutViolations(directory, noteRefusedGrants).pipe(quietViolations(LAYOUT)),
  );

const lintConfigTaskOnceRefused = (refusedGrants: Ref.Ref<boolean>) =>
  Effect.gen(function* () {
    if (yield* Ref.get(refusedGrants)) {
      yield* lintConfigFile;
    }
  });

export const fileLayoutViolationsThenRefusedGrants = Effect.gen(function* () {
  const refusedGrants = yield* Ref.make(false);
  const refusal = lintConfigTaskOnceRefused(refusedGrants);
  return yield* fileLayoutViolationsOfEachPackage(Ref.set(refusedGrants, true)).pipe(
    Effect.catchTag("ReportedErrors", (layoutFailure) =>
      refusal.pipe(
        Effect.andThen(Effect.fail(layoutFailure)),
        Effect.catchTag("AwaitedTaskFailed", () => Effect.fail(layoutFailure)),
      ),
    ),
    Effect.andThen(refusal),
  );
});
