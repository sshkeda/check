import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, References, Result, Schema } from "effect";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { isTypeScriptSourceFile } from "../../../shared/classify-files-by-role.ts";
import type { projectManifestOf } from "../../../shared/read-project-manifest.ts";

const { manifestLayout } = RULE_REGISTRY.layout;
const { PackageManifestNotObject, PackageManifestUnparsable, PackageScriptsField } =
  manifestLayout.violations;

const isUnparsableManifest = Schema.is(PackageManifestUnparsable);

export const manifestViolations = (
  path: string,
  manifest: ReturnType<typeof projectManifestOf>,
  repository: Parameters<typeof manifestLayout.dependenciesOutsideRepository>[2],
) =>
  Effect.gen(function* () {
    const { object } = manifest;
    if (Result.isFailure(object)) {
      const { reason } = object.failure;
      return [
        isUnparsableManifest(object.failure)
          ? new PackageManifestUnparsable({ location: path, reason })
          : new PackageManifestNotObject({ location: path, reason }),
      ];
    }
    return [
      ...(manifest.scripts === undefined ? [] : [new PackageScriptsField({ location: path })]),
      ...manifestLayout.dependenciesOutsideRepository(
        path,
        object.success,
        repository,
        yield* Path.Path,
      ),
      ...manifestLayout.packageEntriesNotTypeScript(path, manifest, isTypeScriptSourceFile),
      ...manifestLayout.exportPathMismatches(path, manifest.exports, isTypeScriptSourceFile),
      ...manifestLayout.packageExportPatterns(path, manifest.exports),
    ];
  });

export const repositoryOf = (directory: string) =>
  Effect.gen(function* () {
    const repositoryRoot = yield* Task.exec("git", ["rev-parse", "--show-toplevel"], {
      cwd: directory,
    }).pipe(
      Effect.provideService(References.MinimumLogLevel, "Warn"),
      Effect.catchTag("CommandFailed", (failure) =>
        Effect.fail(
          new manifestLayout.RepositoryRootNotFound({ directory, reason: failure.message }),
        ),
      ),
    );
    const packageDirectory = yield* FileSystem.FileSystem.use((fileSystem) =>
      fileSystem.realPath(directory),
    );
    return { root: repositoryRoot.trim(), packageDirectory };
  });
