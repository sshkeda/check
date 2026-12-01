import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, References, Schema, Stream } from "effect";

import { isFileSpecifier } from "../../../shared/match-file-names-and-path-prefixes.ts";
import type { readProjectSource } from "./build-the-project-model.ts";
import { isScript, packagePathOf } from "./classify-files-by-role.ts";
import { CUSTOM_CONDITIONS, effectiveCompilerOptions } from "./query-the-typescript-project.ts";
import type { ModuleResolutions } from "./resolve-module-requests.ts";

const CHECK_IGNORE_EXIT_CODE_WHEN_NO_PATH_IS_IGNORED = 1;
const CONCURRENT_SOURCE_FILE_SCANS = 32;

export const ignoredPackagePathsAmong = (
  packagePaths: readonly string[],
  packageDirectory: string,
) =>
  Effect.gen(function* () {
    const insidePackage = [...new Set(packagePaths)].filter(
      (packagePath) => packagePath !== "" && !packagePath.startsWith(".."),
    );
    if (insidePackage.length === 0) {
      return [];
    }
    const listed = yield* Task.exec("git", ["check-ignore", "--stdin", "-z"], {
      cwd: packageDirectory,
      stdin: Stream.encodeText(
        Stream.make(insidePackage.map((packagePath) => `${packagePath}\0`).join("")),
      ),
    }).pipe(
      Effect.provideService(References.MinimumLogLevel, "Warn"),
      Effect.catchTag("CommandFailed", (failure) =>
        failure.code === CHECK_IGNORE_EXIT_CODE_WHEN_NO_PATH_IS_IGNORED
          ? Effect.succeed("")
          : Effect.fail(failure),
      ),
    );
    return listed.split("\0").filter((ignoredPath) => ignoredPath !== "");
  });

export const findIgnoredImportedFiles = <Failure, Requirements>(
  projectFile: string,
  files: readonly string[],
  sourceAt: typeof readProjectSource,
  resolveModuleRequest: ModuleResolutions["Service"]["resolveModuleRequest"],
  writeDestinationsIn: (
    packageDirectory: string,
  ) => Effect.Effect<ReadonlyMap<string, ReadonlySet<number>>, Failure, Requirements>,
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const packageDirectory = yield* fileSystem.realPath(path.dirname(projectFile));
    const { customConditions = [] } = yield* Schema.decodeEffect(CUSTOM_CONDITIONS)(
      yield* effectiveCompilerOptions(projectFile),
    );
    const importedPathsOf = (displayName: string) =>
      Effect.gen(function* () {
        const importingFile = path.join(packageDirectory, displayName);
        const { moduleRequests } = yield* sourceAt(importingFile);
        const { requests } = yield* moduleRequests;
        const importedPaths: {
          readonly path: string;
          readonly displayName: string;
          readonly start: number;
          readonly isModuleUrl: boolean;
        }[] = [];
        for (const { specifier, start, kind } of requests) {
          if (isFileSpecifier(specifier)) {
            const importedFile =
              (yield* resolveModuleRequest({
                request: specifier,
                importingFile,
                customConditions,
                projectDirectory: packageDirectory,
              }))?.file ?? path.resolve(path.dirname(importingFile), specifier);
            importedPaths.push({
              path: packagePathOf(path, packageDirectory, importedFile),
              displayName,
              start,
              isModuleUrl: kind === "url",
            });
          }
        }
        return importedPaths;
      });
    const importedPaths = (yield* Effect.forEach(files, importedPathsOf, {
      concurrency: CONCURRENT_SOURCE_FILE_SCANS,
    })).flat();
    const ignored = new Set(
      yield* ignoredPackagePathsAmong(
        importedPaths.map((imported) => imported.path),
        packageDirectory,
      ),
    );
    const ignoredModuleUrls = importedPaths.filter(
      (imported) => imported.isModuleUrl && isScript(imported.path) && ignored.has(imported.path),
    );
    const writeDestinations =
      ignoredModuleUrls.length === 0
        ? new Map<string, ReadonlySet<number>>()
        : yield* writeDestinationsIn(packageDirectory);
    const isImport = ({ displayName, start, isModuleUrl }: (typeof importedPaths)[number]) =>
      !isModuleUrl || !(writeDestinations.get(displayName)?.has(start) ?? false);
    const ignoredImportedPaths = new Set(
      importedPaths
        .filter((imported) => ignored.has(imported.path) && isImport(imported))
        .map((imported) => imported.path),
    );
    const ignoredFiles: string[] = [];
    for (const ignoredPath of ignoredImportedPaths) {
      const absolutePath = path.join(packageDirectory, ignoredPath);
      const ignoredDirectoryIsNoImportedFile = yield* fileSystem.stat(absolutePath).pipe(
        Effect.map((information) => information.type === "Directory"),
        Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(false)),
      );
      if (!ignoredDirectoryIsNoImportedFile) {
        ignoredFiles.push(ignoredPath);
      }
    }
    return ignoredFiles.toSorted();
  });
