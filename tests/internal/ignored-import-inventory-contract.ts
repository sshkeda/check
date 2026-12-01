import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Ref } from "effect";

import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { ignoredPackagePathsAmong } from "../../src/lib/tasks/shared/list-ignored-files-imported-by-source.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject as makeProjectWith } from "../shared/checked-project.ts";

const makeProject = makeProjectWith.bind(undefined, STRICT_COMPILER_OPTIONS);

const ignoredFilesImportedIn = (projectFile: string) =>
  ProjectModel.use((project) => project.ignoredFilesImportedIn(projectFile));

const GIT_EXIT_CODE_OUTSIDE_A_REPOSITORY = 128;
const VALUE = "export const VALUE = 1;\n";
const READS_IGNORED_FILE =
  'import { VALUE as IMPORTED } from "../built.txt";\nexport const VALUE = IMPORTED;\n';

export const ignoredPathsAreListedVerbatim = Task.make({
  name: "ignored paths with a space, a newline or unicode are listed exactly as written, and unignored paths are left out",
  run: Effect.gen(function* () {
    const awkwardNames = ["with space.txt", "line\nbreak.txt", "caf\u00E9-\u65E5\u672C.txt"];
    const { directory } = yield* makeProject({
      "package.json": '{ "name": "visibility", "type": "module" }\n',
      ".gitignore": "node_modules\n*.txt\n",
      "kept.ts": "export const KEPT = 1;\n",
    });
    const ignored = yield* ignoredPackagePathsAmong([...awkwardNames, "kept.ts"], directory);
    expect(ignored.toSorted()).toEqual(awkwardNames.toSorted());
  }).pipe(Effect.scoped),
});

export const checkIgnoreFailuresOtherThanNothingIgnoredSurface = Task.make({
  name: "a git failure other than the nothing-ignored exit, such as running outside a repository, is a CommandFailed with its exit code",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const outsideRepository = yield* fileSystem.realPath(
      yield* fileSystem.makeTempDirectoryScoped(),
    );
    const exitCode = yield* ignoredPackagePathsAmong(["a.txt"], outsideRepository).pipe(
      Effect.as(0),
      Effect.catchTag("CommandFailed", (failure) => Effect.succeed(failure.code)),
    );
    expect(exitCode).toBe(GIT_EXIT_CODE_OUTSIDE_A_REPOSITORY);
  }).pipe(Effect.scoped),
});

export const ignoredDirectoriesNamedByUrlAreSkipped = Task.make({
  name: "an ignored directory named by new URL is no imported file and is skipped, while an ignored file imported next to it is still listed",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "package.json": '{ "name": "visibility", "type": "module" }\n',
      ".gitignore": "node_modules\ngenerated/\nbuilt.txt\n",
      "generated/data.txt": "data\n",
      "built.txt": "built\n",
      "src/page.ts":
        'import built from "../built.txt";\nexport const DIRECTORY = new URL("../generated", import.meta.url);\nexport const BUILT = built;\n',
    });
    expect(yield* ignoredFilesImportedIn(tsconfigFile)).toEqual(["built.txt"]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const theNewUrlOfThePackageRootDoesNotBreakListing = Task.make({
  name: "new URL('../') in src names the package root, which is no ignored path, and an ignored file imported next to it is still listed",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "package.json": '{ "name": "visibility", "type": "module" }\n',
      ".gitignore": "node_modules\nbuilt.txt\n",
      "built.txt": "built\n",
      "src/page.ts":
        'import built from "../built.txt";\nexport const ROOT = new URL("../", import.meta.url);\nexport const BUILT = built;\n',
    });
    expect(yield* ignoredFilesImportedIn(tsconfigFile)).toEqual(["built.txt"]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const noIgnoredImportedPathListsNothing = Task.make({
  name: "when no imported path is ignored, git check-ignore exits 1 and no file is listed",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "package.json": '{ "name": "visibility", "type": "module" }\n',
      ".gitignore": "node_modules\n",
      "kept.ts": "export const KEPT = 1;\n",
      "src/page.ts": 'import { KEPT } from "../kept.ts";\nexport const VALUE = KEPT;\n',
    });
    expect(yield* ignoredFilesImportedIn(tsconfigFile)).toEqual([]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const sourceFilesAreScannedForIgnoredImportsTogether = Task.make({
  name: "listing the ignored files a package imports reads its source files at the same time instead of one after another",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "package.json": '{ "name": "visibility", "type": "module" }\n',
      ".gitignore": "node_modules\nbuilt.txt\n",
      "built.txt": "built\n",
      "src/first.ts": READS_IGNORED_FILE,
      "src/second.ts": READS_IGNORED_FILE,
    });
    const fileSystem = yield* FileSystem.FileSystem;
    const sourceReads = yield* Ref.make({ reading: 0, mostReadingAtOnce: 0 });
    const readFileString: typeof fileSystem.readFileString = (file, encoding) =>
      file.endsWith(".ts")
        ? Effect.acquireUseRelease(
            Ref.update(sourceReads, ({ reading, mostReadingAtOnce }) => ({
              reading: reading + 1,
              mostReadingAtOnce: Math.max(mostReadingAtOnce, reading + 1),
            })),
            () => Effect.yieldNow.pipe(Effect.andThen(fileSystem.readFileString(file, encoding))),
            () => Ref.update(sourceReads, (reads) => ({ ...reads, reading: reads.reading - 1 })),
          )
        : fileSystem.readFileString(file, encoding);
    expect(
      yield* ignoredFilesImportedIn(tsconfigFile).pipe(
        Effect.provide(ProjectModelLive),
        Effect.provideService(FileSystem.FileSystem, { ...fileSystem, readFileString }),
      ),
    ).toEqual(["built.txt"]);
    expect((yield* Ref.get(sourceReads)).mostReadingAtOnce).toBeGreaterThan(1);
  }).pipe(Effect.scoped),
});

export const queriesAndFragmentsNameNoPartOfTheFile = Task.make({
  name: "an import's ?query and a new URL's ?query or #fragment name no part of the file, so an ignored file reached that way is listed",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "package.json": '{ "name": "visibility", "type": "module" }\n',
      ".gitignore": "node_modules\nbuilt.txt\ngenerated.txt\n",
      "built.txt": "built\n",
      "generated.txt": "generated\n",
      "src/logo.txt": "logo\n",
      "src/raw-imports.d.ts":
        'declare module "*?raw" {\n  const text: string;\n  export default text;\n}\n',
      "src/page.ts": [
        'import built from "../built.txt?raw";',
        'export const LOGO = new URL("./logo.txt?v=2", import.meta.url);',
        'export const GENERATED = new URL("../generated.txt#top", import.meta.url);',
        "export const BUILT = built;",
        "",
      ].join("\n"),
    });
    expect(yield* ignoredFilesImportedIn(tsconfigFile)).toEqual(["built.txt", "generated.txt"]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const queriedIgnoredImportsUseTheirFilePath = Task.make({
  name: "the ignored import inventory lists the missing query target exactly once",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const outsideDirectory = yield* fileSystem.realPath(
      yield* fileSystem.makeTempDirectoryScoped(),
    );
    yield* fileSystem.writeFileString(
      path.join(outsideDirectory, "package.json"),
      '{ "name": "@workspace/loose", "main": "./index.ts" }\n',
    );
    yield* fileSystem.writeFileString(path.join(outsideDirectory, "index.ts"), VALUE);
    const { directory, tsconfigFile } = yield* makeProject(
      {
        "package.json": '{ "name": "visibility", "type": "module" }\n',
        ".gitignore": "node_modules\nbuilt.txt\n",
        "src/ui/index.ts": VALUE,
        "src/ui/internal.ts": VALUE,
        "tools/helper.txt": "helper\n",
        "src/raw-imports.d.ts":
          'declare module "*?raw" {\n  const text: string;\n  export default text;\n}\n',
        "src/page.ts": [
          'import built from "../built.txt?raw";',
          'import helper from "../tools/Helper.txt?raw";',
          'import loose from "@workspace/loose?raw";',
          'export const RESOLVED = import.meta.resolve("./ui/internal.ts?raw");',
          "export const VALUE = [built, helper, loose];",
          "",
        ].join("\n"),
      },
      "lintConfig({})",
      { include: ["src/**/*.ts"] },
    );
    yield* fileSystem.makeDirectory(path.join(directory, "node_modules/@workspace"), {
      recursive: true,
    });
    yield* fileSystem.symlink(
      outsideDirectory,
      path.join(directory, "node_modules/@workspace/loose"),
    );
    expect(yield* ignoredFilesImportedIn(tsconfigFile)).toEqual(["built.txt"]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});
