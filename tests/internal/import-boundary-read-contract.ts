import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Ref } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { findImportBoundaryViolations } from "../../src/lib/tasks/lib/check-import-boundaries/internal/find-import-boundary-violations.ts";
import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { packagePathOf } from "../../src/lib/tasks/shared/classify-files-by-role.ts";
import { makeProject as makeProjectWith } from "../shared/checked-project.ts";

const { requiredOptions: REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT } =
  RULE_REGISTRY.typescriptConfig;

const makeProject = makeProjectWith.bind(undefined, REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT);

export const sourceFilesAreCheckedTogether = Task.make({
  name: "concurrent import-boundary reads share the package lookup and the real path of an imported file",
  run: Effect.gen(function* () {
    const importers = ["src/first.ts", "src/second.ts", "src/third.ts"];
    const { directory, tsconfigFile } = yield* makeProject({
      ...Object.fromEntries(
        importers.map((importer) => [
          importer,
          'import { SHARED } from "./shared.ts";\nexport const IMPORTED = SHARED;\n',
        ]),
      ),
      "src/shared.ts": "export const SHARED = 1;\n",
      "package.json": {
        name: "fixture",
        exports: "./src/shared.ts",
        bin: "./src/shared.ts",
        scripts: { start: "bun src/shared.ts" },
      },
    });
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const sharedFile = yield* fileSystem.realPath(path.join(directory, "src/shared.ts"));
    const packageDirectory = yield* fileSystem.realPath(directory);
    const manifestFile = path.join(packageDirectory, "package.json");
    const importerFile = path.join(packageDirectory, "src/first.ts");
    const importerReads = yield* Ref.make(0);
    const reads = yield* Ref.make({ reading: 0, mostReadingAtOnce: 0 });
    const manifestReads = yield* Ref.make(0);
    const packageLookupReads = yield* Ref.make(0);
    const inventoryProbes = yield* Ref.make(0);
    const realPathsOfTheSharedFile = yield* Ref.make(0);
    const readFileString: typeof fileSystem.readFileString = (file, encoding) => {
      const read = fileSystem
        .readFileString(file, encoding)
        .pipe(
          Effect.tap(() =>
            file === importerFile ? Ref.update(importerReads, (count) => count + 1) : Effect.void,
          ),
        );
      if (file === manifestFile) {
        return Effect.andThen(
          Ref.update(manifestReads, (count) => count + 1),
          read,
        );
      }
      return file.endsWith(".ts")
        ? Effect.acquireUseRelease(
            Ref.update(reads, ({ reading, mostReadingAtOnce }) => ({
              reading: reading + 1,
              mostReadingAtOnce: Math.max(mostReadingAtOnce, reading + 1),
            })),
            () => Effect.andThen(Effect.yieldNow, read),
            () => Ref.update(reads, (counts) => ({ ...counts, reading: counts.reading - 1 })),
          )
        : read;
    };
    const readLink: typeof fileSystem.readLink = (file) =>
      file === path.join(directory, "src/shared.ts")
        ? Effect.andThen(
            Ref.update(inventoryProbes, (count) => count + 1),
            fileSystem.readLink(file),
          )
        : fileSystem.readLink(file);
    const realPath: typeof fileSystem.realPath = (file) =>
      fileSystem
        .realPath(file)
        .pipe(
          Effect.tap((real) =>
            real === sharedFile
              ? Ref.update(realPathsOfTheSharedFile, (count) => count + 1)
              : Effect.void,
          ),
        );
    const readFile: typeof fileSystem.readFile = (file) =>
      file === manifestFile
        ? Effect.andThen(
            Ref.update(packageLookupReads, (count) => count + 1),
            fileSystem.readFile(file),
          )
        : fileSystem.readFile(file);
    const [, sources, files, manifest, importer] = yield* Effect.gen(function* () {
      const project = yield* ProjectModel;
      return yield* Effect.all(
        [
          findImportBoundaryViolations(tsconfigFile),
          project.checkedSourceFilesFor(tsconfigFile),
          project.listedFilesIn(directory),
          project.manifestAt(manifestFile),
          project.sourceAt(importerFile),
        ],
        { concurrency: "unbounded" },
      );
    }).pipe(
      Effect.provide(ProjectModelLive),
      Effect.provideService(FileSystem.FileSystem, {
        ...fileSystem,
        readFile,
        readFileString,
        readLink,
        realPath,
      }),
    );
    expect(yield* Ref.get(importerReads)).toBe(1);
    const { requests } = yield* importer.moduleRequests;
    expect(requests).toMatchObject([
      {
        specifier: "./shared.ts",
        kind: "static",
        names: ["SHARED"],
        base: "source",
        typeOnly: false,
      },
    ]);
    expect(sources).toContain("src/shared.ts");
    expect(files).toContain("package.json");
    expect(manifest.exports.subpaths).toEqual([
      {
        subpath: ".",
        field: "exports",
        targets: [{ field: "exports", target: "./src/shared.ts", isPairedDeclaration: false }],
      },
    ]);
    expect(yield* Effect.fromResult(manifest.binaryTargets)).toEqual([
      { field: "bin", target: "src/shared.ts" },
    ]);
    const scripts =
      manifest.scripts === undefined
        ? undefined
        : yield* Effect.fromResult(manifest.scripts.decoded);
    expect(scripts).toEqual({
      start: "bun src/shared.ts",
    });
    expect(yield* Ref.get(inventoryProbes)).toBe(1);
    expect(yield* Ref.get(manifestReads)).toBe(1);
    expect(yield* Ref.get(packageLookupReads)).toBe(1);
    expect((yield* Ref.get(reads)).mostReadingAtOnce).toBeGreaterThan(1);
    expect(yield* Ref.get(realPathsOfTheSharedFile)).toBeLessThan(importers.length);
  }).pipe(Effect.scoped),
});

export const importKindsFollowTheCheckedPackage = Task.make({
  name: "import policy uses package-relative directory names and preserves explicit path bans",
  run: Effect.gen(function* () {
    const project = yield* ProjectModel;
    const path = yield* Path.Path;
    const root = path.resolve("workspace");
    const nested = path.join(root, "packages", "example");
    const nestedTest = path.join(nested, "tests", "case.ts");
    const { policyByKind, restrictions } = RULE_REGISTRY.importBoundaries;
    const kinds = [
      "src/main.ts",
      "scripts/internal/serve.ts",
      "tests/case.ts",
      "tests-extra/case.ts",
      "src-extra/main.ts",
      packagePathOf(path, root, nestedTest),
      packagePathOf(path, nested, nestedTest),
    ].map((file) => project.fileKindOf(file));
    expect(kinds).toEqual(["source", "script", "test", "other", "other", "other", "test"]);
    expect(kinds.map((kind) => policyByKind[kind].mayImportTests)).toEqual([
      false,
      true,
      true,
      false,
      false,
      false,
      true,
    ]);
    expect(kinds.map((kind) => policyByKind[kind].mayImportDevDependencies)).toEqual([
      false,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);

    const boundaries = restrictions.boundariesFor([
      { path: "src", cannotImport: ["scripts/internal", "scripts-extra"] },
      { path: "src-extra", cannotImport: ["scripts"] },
    ]);
    expect(boundaries).toEqual([
      { path: "src", cannotImport: ["scripts-extra"] },
      { path: "src-extra", cannotImport: ["scripts"] },
    ]);
    const crossingsFrom = (importer: string, target: string) =>
      restrictions
        .crossedBans(
          restrictions.bansForImporter(boundaries, importer, project.fileKindOf(importer)),
          target,
          project.fileKindOf(target),
        )
        .map(({ isBuiltIn }) => isBuiltIn);
    expect(crossingsFrom("src/main.ts", "scripts/internal/serve.ts")).toEqual([true]);
    expect(crossingsFrom("src/main.ts", "scripts-extra/serve.ts")).toEqual([false]);
    expect(crossingsFrom("src-extra/main.ts", "scripts/serve.ts")).toEqual([false]);
    expect(crossingsFrom("src-extra/main.ts", "scripts-extra/serve.ts")).toEqual([]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});
