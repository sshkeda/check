import { Effect, Path } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../../../shared/config-file-names.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { isScript, isTypeScriptSourceFile } from "../../../shared/classify-files-by-role.ts";
import type { projectManifestOf } from "../../../shared/read-project-manifest.ts";
import { sourcesOfTypedPackageBuildOutputs } from "./find-typed-package-build-outputs.ts";

const { packageEntries } = RULE_REGISTRY;

export const packageEntrySourcesAmong = (
  packageDirectory: string,
  paths: readonly string[],
  manifest: ReturnType<typeof projectManifestOf> | undefined,
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const manifestFile = path.join(packageDirectory, PACKAGE_MANIFEST_FILE);
    if (manifest === undefined) {
      return [];
    }
    yield* Effect.fromResult(manifest.entryFields);
    const manifestEntries = manifest.entryTargets
      .map(({ target }) => target)
      .filter((entry) => isScript(entry));
    const { mixesKeys, subpaths } = manifest.exports;
    if (mixesKeys) {
      return yield* new packageEntries.PackageExportsMixKeys({ path: manifestFile });
    }
    const declaresCompiledEntries = packageEntries.declaresCompiledEntries(
      manifestEntries,
      subpaths,
      isScript,
      isTypeScriptSourceFile,
    );
    const compiledEntries = declaresCompiledEntries
      ? yield* sourcesOfTypedPackageBuildOutputs(packageDirectory, paths)
      : [];
    return packageEntries.sourcesAmong(
      paths,
      compiledEntries,
      manifestEntries,
      subpaths,
      (entry) => path.normalize(entry).split(path.sep).join("/"),
      isScript,
      isTypeScriptSourceFile,
    );
  });
