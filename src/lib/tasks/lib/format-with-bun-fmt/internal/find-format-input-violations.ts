import { Effect, FileSystem, Path, Result } from "effect";

import {
  PACKAGE_MANIFEST_FILE,
  FORMAT_CONFIG_FILE,
} from "../../../../../shared/config-file-names.ts";
import { fileNameOf } from "../../../../../shared/match-file-names-and-path-prefixes.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { packageManifestObject } from "../../../shared/read-package-manifest-object.ts";

const {
  competingConfigNames: COMPETING_FORMATTER_CONFIG_NAMES,
  prettierIgnoreFile: PRETTIER_IGNORE_FILE,
  CompetingFormatterConfig,
  FormatInputsRefused,
} = RULE_REGISTRY.formatInputs;

const COMPETING_FORMATTER_CONFIG_GLOBS = COMPETING_FORMATTER_CONFIG_NAMES.map(
  (nameGlob) => new Bun.Glob(nameGlob),
);

const isCompetingFormatterConfig = (file: string) =>
  file !== FORMAT_CONFIG_FILE &&
  COMPETING_FORMATTER_CONFIG_GLOBS.some((nameGlob) => nameGlob.match(fileNameOf(file)));

const manifestViolationsIn = (directory: string, manifests: readonly string[]) =>
  Effect.forEach(manifests, (manifest) =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const parsed = packageManifestObject(
        manifest,
        yield* fileSystem.readFileString(path.join(directory, manifest)),
      );
      return Result.isFailure(parsed) ? [parsed.failure] : [];
    }),
  ).pipe(Effect.map((violations) => violations.flat()));

export const checkedFormatInputsIn = (directory: string, packageFiles: readonly string[]) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const competingConfigs = new Set([
      ...packageFiles.filter((file) => isCompetingFormatterConfig(file)),
      ...(yield* fileSystem.glob(`{${COMPETING_FORMATTER_CONFIG_NAMES.join(",")}}`, {
        root: directory,
      })).filter((file) => file !== FORMAT_CONFIG_FILE),
      ...((yield* fileSystem.exists(path.join(directory, PRETTIER_IGNORE_FILE)))
        ? [PRETTIER_IGNORE_FILE]
        : []),
    ]);
    const violations = [
      ...[...competingConfigs]
        .toSorted()
        .map((location) => new CompetingFormatterConfig({ location })),
      ...(yield* manifestViolationsIn(
        directory,
        packageFiles.filter((file) => fileNameOf(file) === PACKAGE_MANIFEST_FILE),
      )),
    ];
    if (violations.length > 0) {
      return yield* new FormatInputsRefused({ violations });
    }
  });
