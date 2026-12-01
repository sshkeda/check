import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Result } from "effect";

import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { moduleResolverFor } from "../../src/lib/tasks/shared/create-the-module-resolver.ts";
import {
  NO_PERMISSIONS,
  OWNER_WRITES_EVERYONE_READS,
  writtenFiles,
} from "../shared/checked-project.ts";
import { outcomeOf } from "../shared/failure-as-value.ts";

const UNREADABLE_MANIFEST = "cannot be read as a package.json whose name, if any, is a string";

const resolutionOf = (request: string, importingFile: string, projectDirectory: string) =>
  outcomeOf(
    ProjectModel.use((project) =>
      project.resolveModuleRequest({
        request,
        importingFile,
        customConditions: [],
        projectDirectory,
      }),
    ),
  ).pipe(
    Effect.map(
      Result.match({
        onFailure: (error) => [error._tag, error.message],
        onSuccess: (resolved) => [resolved?.packageName, resolved?.packageRoot],
      }),
    ),
  );

export const unreadableManifestsFailResolution = Task.make({
  name: "resolving a module whose package.json does not decode, a symlink to itself included, fails with ModuleRequestUnresolvable naming that package.json once, relative to the project, and why on one line, instead of treating the package as unnamed, and a package's root is its manifest's directory",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const importer = path.join(directory, "a.ts");
    yield* fileSystem.writeFileString(importer, "");
    for (const [name, manifest] of [
      ["named", '{ "name": "named", "main": "index.js" }'],
      ["misnamed", '{ "name": 5, "main": "index.js" }'],
      ["nulled", '{ "name": null, "main": "index.js" }'],
      ["locked", '{ "name": "locked", "main": "index.js" }'],
    ] as const) {
      yield* writtenFiles(path.join(directory, "node_modules", name), {
        "package.json": manifest,
        "index.js": "",
      });
    }
    const locked = path.join(directory, "node_modules", "locked", "package.json");
    yield* fileSystem.chmod(locked, NO_PERMISSIONS);
    yield* writtenFiles(path.join(directory, "node_modules", "looped"), {
      "package.json": '{ "name": "looped", "main": "inner/index.js" }',
      "inner/index.js": "",
    });
    yield* fileSystem.symlink(
      "package.json",
      path.join(directory, "node_modules", "looped", "inner", "package.json"),
    );
    const project = yield* ProjectModel;
    const named = yield* project.resolveModuleRequest({
      request: "named",
      importingFile: importer,
      customConditions: [],
      projectDirectory: directory,
    });
    expect(named?.packageName).toBe("named");
    expect(named?.packageRoot).toBe(path.join(directory, "node_modules", "named"));
    const failures = yield* Effect.forEach(["misnamed", "nulled", "locked", "looped"], (name) =>
      resolutionOf(name, importer, directory),
    );
    yield* fileSystem.chmod(locked, OWNER_WRITES_EVERYONE_READS);
    expect(failures).toEqual([
      [
        "ModuleRequestUnresolvable",
        `could not resolve misnamed: node_modules/misnamed/package.json ${UNREADABLE_MANIFEST}: Expected string at ["name"]`,
      ],
      [
        "ModuleRequestUnresolvable",
        `could not resolve nulled: node_modules/nulled/package.json ${UNREADABLE_MANIFEST}: Expected string at ["name"]`,
      ],
      [
        "ModuleRequestUnresolvable",
        `could not resolve locked: node_modules/locked/package.json ${UNREADABLE_MANIFEST}: reading it failed with EACCES`,
      ],
      [
        "ModuleRequestUnresolvable",
        `could not resolve looped: node_modules/looped/inner/package.json ${UNREADABLE_MANIFEST}: reading it failed with ELOOP`,
      ],
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const aResolutionErrorIsExplainedByThePackageJsonsAround = Task.make({
  name: "when the resolver finds no file but fails, resolution reads the package.json files around the importer and, for a relative path, around its target, so a package.json that is no JSON fails it by its path even when the project's path holds a \", while a resolver failure that no package.json explains, such as an empty path or a package whose package.json is no JSON, fails it with the resolver's words, and a missing file, a missing package or a built-in module is still no file",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const project = path.join(directory, 'quo"te');
    yield* writtenFiles(project, {
      "package.json": '{ "name": "p" }',
      "src/m/index.ts": "",
      "src/m/internal/package.json": "{ name: bad }",
      "src/m/internal/a.ts": "",
      "node_modules/broken/package.json": "{ broken",
      "node_modules/broken/index.ts": "",
    });
    const importer = path.join(project, "src/m/index.ts");
    const resolverFailure = (request: string) =>
      moduleResolverFor([]).pipe(
        Effect.flatMap((resolver) =>
          Effect.promise(() => resolver.resolveFileAsync(importer, request)),
        ),
        Effect.map((resolved) => resolved.error ?? "no error"),
      );
    const resolutions = yield* Effect.forEach(
      ["./internal/a.ts", "", "broken", "./missing.ts", "missing", "node:fs", "node:nope"],
      (request) => resolutionOf(request, importer, project),
    );
    expect(resolutions).toEqual([
      [
        "ModuleRequestUnresolvable",
        `could not resolve ./internal/a.ts: src/m/internal/package.json ${UNREADABLE_MANIFEST}: Expected a valid JSON string`,
      ],
      ["ModuleRequestUnresolvable", `could not resolve : ${yield* resolverFailure("")}`],
      [
        "ModuleRequestUnresolvable",
        `could not resolve broken: ${yield* resolverFailure("broken")}`,
      ],
      ...Array.from({ length: 4 }, () => [undefined, undefined]),
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const onlyNamedManifestsMakePackages = Task.make({
  name: "module resolution takes a package only from a package.json with a string name, even when an unnamed one has a Bun lockfile beside it, and accepts a UTF-8 byte order mark",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const importer = path.join(directory, "a.ts");
    yield* fileSystem.writeFileString(importer, "");
    yield* fileSystem.writeFileString(path.join(directory, "package.json"), '{ "name": "outer" }');
    for (const [name, manifest] of [
      ["named", '{ "name": "named", "main": "index.js" }'],
      ["module", '{ "type": "module" }'],
      ["side-effect-free", '{ "sideEffects": false }'],
      ["marked", '\uFEFF{"name":"marked"}\n'],
      ["marked-empty", "\uFEFF{}\n"],
      ["locked", '{ "type": "module" }'],
      ["directory", undefined],
    ] as const) {
      const packageDirectory = path.join(directory, "src", name);
      yield* fileSystem.makeDirectory(packageDirectory, { recursive: true });
      const manifestFile = path.join(packageDirectory, "package.json");
      yield* manifest === undefined
        ? fileSystem.makeDirectory(manifestFile)
        : fileSystem.writeFileString(manifestFile, manifest);
      yield* fileSystem.writeFileString(path.join(packageDirectory, "index.js"), "");
    }
    yield* fileSystem.writeFileString(path.join(directory, "src", "locked", "bun.lock"), "{}\n");
    const project = yield* ProjectModel;
    const packageOf = (name: string) =>
      project
        .resolveModuleRequest({
          request: `./src/${name}/index.js`,
          importingFile: importer,
          customConditions: [],
          projectDirectory: directory,
        })
        .pipe(Effect.map((resolved) => [resolved?.packageName, resolved?.packageRoot]));
    expect(yield* packageOf("named")).toEqual(["named", path.join(directory, "src", "named")]);
    expect(yield* packageOf("marked")).toEqual(["marked", path.join(directory, "src", "marked")]);
    for (const name of ["module", "side-effect-free", "marked-empty", "locked", "directory"]) {
      expect(yield* packageOf(name)).toEqual(["outer", directory]);
    }
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const aPackageJsonAboveTheProjectIsNeverRead = Task.make({
  name: "resolution stops looking for the nearest package.json with a string name at the project's root, so a package.json above a project whose own package.json has no name is never read, even when it is no JSON, and the project's files belong to no named package",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const project = path.join(directory, "project");
    yield* writtenFiles(directory, {
      "package.json": "{ broken\n",
      "project/package.json": '{ "private": true }\n',
      "project/a.ts": "",
      "project/src/b.ts": "",
    });
    expect(yield* resolutionOf("./src/b.ts", path.join(project, "a.ts"), project)).toEqual([
      null,
      null,
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});
