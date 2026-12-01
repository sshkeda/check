import { Cache, Context, Effect, FileSystem, Layer, Option, Path, Result } from "effect";

import { directoryHolding } from "../../../shared/match-file-names-and-path-prefixes.ts";
import { ModuleRequestUnresolvable } from "../../../shared/project-input-errors.ts";
import { moduleResolverFor } from "./create-the-module-resolver.ts";
import { withoutQuery } from "./find-module-requests.ts";
import {
  directoriesAFailedResolutionReads,
  enclosingPackageManifestsOf,
  resolutionNamesNoFile,
} from "./find-named-package-manifests.ts";
import { packageManifestAt, packageScopeManifestAt } from "./read-named-package-manifests.ts";

const HASH_AFTER_THE_FIRST_CHARACTER = /(?<!^)#/gu;
const HASH_THE_RESOLVER_READS_AS_A_CHARACTER = "\0#";

const UNNAMED_PACKAGE = { name: null, hasExports: false, realPath: null } as const;

const FILE_SYSTEM_ROOT = "/";
const GIT_DIRECTORY_NAME = ".git";

const makeModuleResolutions = Effect.gen(function* () {
  const manifests = yield* Cache.make({
    capacity: Infinity,
    lookup: packageManifestAt,
    requireServicesAt: "lookup",
  });
  const manifestAt = (file: string) => Cache.get(manifests, file);
  const scopes = yield* Cache.make({
    capacity: Infinity,
    lookup: (file: string) =>
      packageScopeManifestAt(file, manifestAt).pipe(
        Effect.map(
          Option.match({
            onNone: () => Result.failVoid,
            onSome: (manifest) => Result.succeed({ file, manifest }),
          }),
        ),
      ),
    requireServicesAt: "lookup",
  });
  const indexPackages = yield* Cache.make({
    capacity: Infinity,
    requireServicesAt: "lookup",
    lookup: (directory: string) =>
      Effect.gen(function* () {
        const fileSystem = yield* FileSystem.FileSystem;
        const enclosing = enclosingPackageManifestsOf(directory, FILE_SYSTEM_ROOT);
        const gitRoot = yield* Effect.findFirst(enclosing, (file) =>
          fileSystem.exists(`${directoryHolding(file)}/${GIT_DIRECTORY_NAME}`),
        );
        const candidates = Option.match(gitRoot, {
          onNone: () => enclosing,
          onSome: (file) => enclosing.slice(0, enclosing.indexOf(file) + 1),
        });
        return yield* Effect.findFirst(candidates, (file) =>
          manifestAt(file).pipe(Effect.map(Option.exists(({ name }) => name !== undefined))),
        );
      }),
  });
  const fileResolutions = yield* Cache.make({
    capacity: Infinity,
    requireServicesAt: "lookup",
    lookup: ([importingFile, request, conditions]: readonly [string, string, readonly string[]]) =>
      moduleResolverFor(conditions).pipe(
        Effect.flatMap((resolver) =>
          Effect.tryPromise({
            try: () => resolver.resolveFileAsync(importingFile, request),
            catch: String,
          }),
        ),
      ),
  });
  const realPaths = yield* Cache.make({
    capacity: Infinity,
    lookup: (file: string) => FileSystem.FileSystem.use((fileSystem) => fileSystem.realPath(file)),
    requireServicesAt: "lookup",
  });
  const packages = yield* Cache.make({
    capacity: Infinity,
    requireServicesAt: "lookup",
    lookup: ([directory, projectDirectory]: readonly [string, string]) =>
      Effect.gen(function* () {
        const path = yield* Path.Path;
        const enclosing = yield* Effect.findFirstFilter(
          enclosingPackageManifestsOf(directory, projectDirectory),
          (file) => Cache.get(scopes, file),
        );
        return Option.isNone(enclosing)
          ? UNNAMED_PACKAGE
          : {
              name: enclosing.value.manifest.name ?? null,
              hasExports: enclosing.value.manifest.hasExports,
              realPath: yield* Cache.get(realPaths, path.dirname(enclosing.value.file)),
            };
      }),
  });

  const resolveUncachedModuleRequest = ({
    request,
    importingFile,
    customConditions,
    projectDirectory,
  }: {
    readonly request: string;
    readonly importingFile: string;
    readonly customConditions: readonly string[];
    readonly projectDirectory: string;
  }) =>
    Effect.gen(function* () {
      const path = yield* Path.Path;
      const unresolvable = (reason: string) =>
        new ModuleRequestUnresolvable({ request, importingFile, reason });
      const packageEnclosing = (directory: string) =>
        Cache.get(packages, [directory, projectDirectory]).pipe(
          Effect.catchTags({
            PackageManifestUnreadable: (error) =>
              Effect.fail(
                unresolvable(`${path.relative(projectDirectory, error.location)} ${error.message}`),
              ),
            PlatformError: (error) => Effect.fail(unresolvable(error.message)),
          }),
        );
      const fileRequest = withoutQuery(request);
      const resolverRequest = fileRequest.replaceAll(
        HASH_AFTER_THE_FIRST_CHARACTER,
        HASH_THE_RESOLVER_READS_AS_A_CHARACTER,
      );
      const resolved = yield* Cache.get(fileResolutions, [
        importingFile,
        resolverRequest,
        customConditions,
      ]).pipe(Effect.mapError(unresolvable));
      const resolvedFile = resolved.path;
      if (resolvedFile === undefined) {
        yield* Effect.forEach(
          directoriesAFailedResolutionReads({ importingFile, request: fileRequest }),
          packageEnclosing,
          { discard: true },
        );
        const reason = resolved.error ?? "the resolver returned no file and no error";
        const namesNoFile = resolutionNamesNoFile(resolved, reason);
        if (namesNoFile) {
          return;
        }
        return yield* unresolvable(reason);
      }
      const identity = yield* packageEnclosing(path.dirname(resolvedFile));
      return {
        file: yield* Cache.get(realPaths, resolvedFile).pipe(
          Effect.mapError((error) => unresolvable(error.message)),
        ),
        packageName: identity.name,
        packageHasExports: identity.hasExports,
        packageRoot: identity.realPath,
      };
    });

  const resolutions = yield* Cache.make({
    capacity: Infinity,
    lookup: resolveUncachedModuleRequest,
    requireServicesAt: "lookup",
  });
  return {
    resolveModuleRequest: (request: Parameters<typeof resolveUncachedModuleRequest>[0]) =>
      Cache.get(resolutions, request),
    resolveIndexRequest: (importingFile: string, request: string) =>
      Cache.get(fileResolutions, [importingFile, request, []]).pipe(
        Effect.mapError(
          (reason) => new ModuleRequestUnresolvable({ request, importingFile, reason }),
        ),
      ),
    namedPackageForIndex: (directory: string) =>
      Cache.get(indexPackages, directory).pipe(
        Effect.map((named) => Result.succeed<Option.Option<string>>(named)),
        Effect.catchTag("PackageManifestUnreadable", (failure) =>
          Effect.succeed(Result.fail(failure)),
        ),
      ),
  };
});

export class ModuleResolutions extends Context.Service<
  ModuleResolutions,
  Effect.Success<typeof makeModuleResolutions>
>()("@sshkeda/check/ModuleResolutions") {}

export const ModuleResolutionsLive = Layer.effect(ModuleResolutions, makeModuleResolutions);
