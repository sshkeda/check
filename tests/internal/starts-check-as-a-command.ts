import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const MISNAMED_FILE = "error: [layout] Bad_Name.ts: NotKebabCase: Bad_Name.ts is not kebab-case";

const misnamedProject = makeProject(STRICT_COMPILER_OPTIONS, {
  ".gitignore": "node_modules\n",
  "index.ts": "export const COUNT = 1;\n",
  "Bad_Name.ts": "export const BAD = 1;\n",
});

export const checksTheDirectoryItIsStartedIn = Task.make({
  name: "the Check command reports paths from its working directory with or without an inherited project directory",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const { directory, taskStateDirectory } = yield* misnamedProject;
    const elsewhere = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    for (const environment of [{}, { SSHKEDA_CHECK_PROJECT_DIRECTORY: elsewhere }]) {
      const { printed, ...output } = yield* checkOutputWithTranscript({
        directory,
        taskStateDirectory,
        environment,
        groupDiagnosticsByTask: true,
      });
      expect(output).toEqual({
        status: 1,
        tasks: {
          ...FULL_CHECK_PASSED.tasks,
          "bun-fmt": "failed",
          check: "failed",
          "checker-queries": "failed",
          formatting: "failed",
          layout: "failed",
          oxlint: "failed",
          "type-check": "failed",
          "typed-checks": "failed",
        },
        diagnostics: [
          "error: [bun-fmt] oxfmt.config.ts: ConfigFileMissing: does not exist",
          "error: [checker-queries] Bad_Name.ts:1: export-placement UnusedExport: export BAD is used by nothing",
          "error: [checker-queries] index.ts:1: export-placement UnusedExport: export COUNT is used by nothing",
          "error: [layout] Bad_Name.ts: NotKebabCase: Bad_Name.ts is not kebab-case",
          "error: [layout] Bad_Name.ts: MisplacedAtPackageRoot: is code at the package root",
          "error: [layout] index.ts: MisplacedAtPackageRoot: is code at the package root",
          "error: [oxlint] ToolExited: oxlint exited with code 1",
          "error: [oxlint] oxlint.config.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
          "error: [oxlint] oxlint.config.ts:2:16: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
          "error: [type-check] ToolExited: bun exited with code 1",
          "error: [type-check] oxlint.config.ts:1:28: TS7016: Could not find a declaration file for module '@sshkeda/check'. '<project>/node_modules/@sshkeda/check/index.js' implicitly has an 'any' type.",
        ],
      });
      expect(printed).not.toMatch(/^(?:error: )?\[[\w-]+\] \//mu);
    }
  }).pipe(Effect.scoped),
});

export const keepsPathsThatOnlyContainTheProjectPath = Task.make({
  name: "the Check command names two different outside files, including one whose path contains the project directory",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const parent = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const { directory, taskStateDirectory } = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      { ".gitignore": "node_modules\n" },
      undefined,
      {},
      parent,
    );
    const containingTheProjectPath = `${parent}/backup${directory}/dep.ts`;
    const besideIt = `${parent}/backupdep.ts`;
    for (const outside of [containingTheProjectPath, besideIt]) {
      yield* fileSystem.makeDirectory(path.dirname(outside), { recursive: true });
      yield* fileSystem.writeFileString(outside, "export const DEPENDENCY = 1;\n");
    }
    yield* fileSystem.writeFileString(
      path.join(directory, "index.ts"),
      `import { DEPENDENCY as FIRST } from "${containingTheProjectPath}";\nimport { DEPENDENCY as SECOND } from "${besideIt}";\n\nexport const COUNT = [FIRST, SECOND];\n`,
    );
    const output = yield* checkOutput({
      directory,
      taskStateDirectory,
      selectors: ["checker-queries"],
      paths: [
        [containingTheProjectPath, "<containing>"],
        [besideIt, "<beside>"],
      ],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] index.ts:1: import-boundaries ImportOutsidePackage: imports <containing>, which resolves to <containing> outside the package",
        "error: [checker-queries] index.ts:2: import-boundaries ImportOutsidePackage: imports <beside>, which resolves to <beside> outside the package",
        "error: [checker-queries] index.ts:4: export-placement UnusedExport: export COUNT is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const refusesAnUnknownFlag = Task.make({
  name: "the Check command rejects an unread flag before any task starts",
  run: Effect.gen(function* () {
    const { directory, taskStateDirectory } = yield* misnamedProject;
    const { printed, ...output } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
      selectors: ["--fix"],
    });
    expect(output).toEqual({
      status: 2,
      tasks: {},
      diagnostics: ["error: FlagNotRead: the flag --fix is not read by any task"],
    });
    expect(printed).not.toContain("[check]");
  }).pipe(Effect.scoped),
});

export const refusesToRunWithoutAProjectToCheck = Task.make({
  name: "the full Check command and named checks stop when a package manifest or repository is missing",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const bare = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const unversioned = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* fileSystem.writeFileString(path.join(unversioned, "package.json"), "{}\n");
    for (const [directory, refusal] of [
      [bare, "PackageManifestMissing: <project> has no package.json"],
      [unversioned, "RepositoryNotFound: <project> is not inside a git repository"],
    ] as const) {
      for (const [selectors, tasks, summary] of [
        [
          [],
          { check: "failed", "start-directory": "failed" },
          "failed: [start-directory] (1 of 2 tasks)",
        ],
        [
          ["layout"],
          { layout: "failed", "start-directory": "failed" },
          "failed: [start-directory] (1 of 2 tasks)",
        ],
        [
          ["typed-checks"],
          { "start-directory": "failed", "typed-checks": "failed", "typescript-config": "failed" },
          "failed: [start-directory] (1 of 3 tasks)",
        ],
      ] as const) {
        const { printed, ...output } = yield* checkOutputWithTranscript({
          directory,
          taskStateDirectory,
          selectors,
        });
        expect(output).toEqual({
          status: 1,
          tasks,
          diagnostics: [`error: [start-directory] ${refusal}`],
        });
        expect(printed).toContain(summary);
      }
    }
  }).pipe(Effect.scoped),
});

export const startsOneCheckByName = Task.make({
  name: "the Check command runs only layout and its prerequisite when asked for layout, and prints no guide link",
  run: Effect.gen(function* () {
    const { directory, taskStateDirectory } = yield* misnamedProject;
    const { printed, ...output } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
      selectors: ["layout"],
    });
    expect(output).toEqual({
      status: 1,
      tasks: { "start-directory": "passed", layout: "failed" },
      diagnostics: [
        MISNAMED_FILE,
        "error: [layout] Bad_Name.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] index.ts: MisplacedAtPackageRoot: is code at the package root",
      ],
    });
    expect(printed).toContain("failed: [layout] (1 of 2 tasks)");
    expect(printed).not.toContain("how-to-make-check-pass.md");
  }).pipe(Effect.scoped),
});

export const reportsGitRefusalInARepository = Task.make({
  name: "the Check command reports the Git error when a repository has invalid config",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const { directory, taskStateDirectory } = yield* misnamedProject;
    yield* fileSystem.writeFileString(path.join(directory, ".git/config"), "[core\n");
    const output = yield* checkOutput({ directory, taskStateDirectory, selectors: ["layout"] });
    expect(output).toEqual({
      status: 1,
      tasks: { "start-directory": "failed", layout: "failed" },
      diagnostics: [
        "error: [start-directory] RepositoryLookupFailed: fatal: bad config line 1 in file .git/config",
      ],
    });
  }).pipe(Effect.scoped),
});
