import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import {
  openTypeScriptProjects,
  packageSourceFilesOfEachProject,
  programFiles,
} from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { TYPED_LINT_EVIDENCE_PATH } from "../../src/shared/typed-lint-evidence-file.ts";
import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  makeProject as makeProjectWith,
} from "../shared/checked-project.ts";
import {
  expectOxlintNeedsCheck,
  fixtureTypedLintEvidence,
  oxlintBinary,
} from "../shared/oxlint-binary.ts";
import { referencedCoverageFiles } from "../shared/referenced-coverage-files.ts";

const makeProject = makeProjectWith.bind(undefined, STRICT_COMPILER_OPTIONS);

const projectWithReferencedIgnoredFile = makeProject(referencedCoverageFiles, "lintConfig({})", {
  include: ["main.ts", "ignored.ts", "ignored-globals.d.ts", "oxlint.config.ts"],
  references: [{ path: "./referenced" }],
});

export const programFilesFollowEveryImport = Task.make({
  name: "the compiled file set includes imported files outside include, gitignored files, project declaration files and referenced projects",
  run: Effect.gen(function* () {
    const { directory, tsconfigFile } = yield* projectWithReferencedIgnoredFile;
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const listedOnly = "outside/listed-only.mts";
    yield* fileSystem.writeFileString(
      path.join(directory, listedOnly),
      "export const LISTED = 1;\n",
    );
    const compiled = [
      "ignored-globals.d.ts",
      "ignored.ts",
      "main.ts",
      "outside/helper.ts",
      "oxlint.config.ts",
      "referenced/referenced.ts",
    ];
    expect(yield* programFiles(tsconfigFile)).toEqual(compiled);
    const project = yield* ProjectModel;
    expect(yield* project.lintedFilesFor(tsconfigFile)).toEqual(
      [...compiled, listedOnly].toSorted(),
    );
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const typedChecksReadReferencedProjectFiles = Task.make({
  name: "typed checks share their programs and compiled sources, including files in referenced projects",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* projectWithReferencedIgnoredFile;
    const [projects, repeated, coverage] = yield* Effect.all(
      [
        openTypeScriptProjects(tsconfigFile),
        openTypeScriptProjects(tsconfigFile),
        packageSourceFilesOfEachProject(tsconfigFile),
      ],
      { concurrency: "unbounded" },
    );
    expect(repeated).toBe(projects);
    for (const [index, { allSourceFiles }] of projects.entries()) {
      for (const { sourceFile, displayName } of allSourceFiles) {
        expect(coverage[index]?.sourceFiles.get(displayName)).toBe(sourceFile);
      }
    }
    expect(
      projects
        .flatMap(({ sourceFiles }) => sourceFiles.map(({ displayName }) => displayName))
        .toSorted(),
    ).toEqual([
      "ignored.ts",
      "main.ts",
      "outside/helper.ts",
      "oxlint.config.ts",
      "referenced/referenced.ts",
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const libraryFilesNeitherListedNorOutsideTheProject = Task.make({
  name: "TypeScript library and @types files outside the project directory are not listed and do not make the project count as outside its directory",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject(
      { "main.ts": "export const MAIN = Bun.version;\n" },
      "lintConfig({})",
      {
        include: [],
        files: ["main.ts"],
      },
    );
    expect(yield* programFiles(tsconfigFile)).toEqual(["main.ts"]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const aProjectInsideANodeModulesDirectoryStillListsItsOwnFiles = Task.make({
  name: "a project that lives inside a node_modules directory lists its own files and still treats the node_modules directories inside it as libraries",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const installedParent = path.join(
      yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped()),
      "node_modules",
    );
    yield* fileSystem.makeDirectory(installedParent);
    const { tsconfigFile } = yield* makeProject(
      { "main.ts": "export const MAIN = Bun.version;\n" },
      "lintConfig({})",
      {},
      installedParent,
    );
    expect(yield* programFiles(tsconfigFile)).toEqual(["main.ts", "oxlint.config.ts"]);
    const projects = yield* openTypeScriptProjects(tsconfigFile);
    expect(
      projects
        .flatMap(({ sourceFiles }) => sourceFiles.map(({ displayName }) => displayName))
        .toSorted(),
    ).toEqual(["main.ts", "oxlint.config.ts"]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

const TYPE_AWARE_ERROR_COUNT = 1000;
const PADDING_BYTES_PER_ERROR = 1000;
const MOST_BYTES_OXLINT_MAY_HOLD = 536_870_912;
const PEAK_MEMORY_OF_OXLINT = `import { open } from "node:fs/promises";
const [reportFile, ...argumentsToLint] = process.argv.slice(1);
const runOxlint = async () => {
  const output = await open(reportFile, "w");
  try {
    return Bun.spawnSync([process.execPath, ...argumentsToLint], { stdout: output.fd, stderr: "inherit" });
  } finally {
    await output.close();
  }
};
const run = await runOxlint();
const report = JSON.parse(await Bun.file(reportFile).text());
if (run.exitCode !== 1 || report.diagnostics.length < ${TYPE_AWARE_ERROR_COUNT}) {
  throw new Error("Oxlint did not report the errors in the memory fixture.");
}
console.log(run.resourceUsage.maxRSS);`;

export const aLargeFileWithManyTypeAwareErrorsLintsInBoundedMemory = Task.make({
  name: "oxlint lints a 1 MB file with a thousand type-aware errors without holding a copy of the file for each error",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const padding = "x".repeat(PADDING_BYTES_PER_ERROR);
    const { directory } = yield* makeProject({
      "generated.ts": [
        "declare const value: any;",
        ...Array.from(
          { length: TYPE_AWARE_ERROR_COUNT },
          (_unused, index) => `export const item${index} = [value.item${index}, "${padding}"];`,
        ),
        "",
      ].join("\n"),
    });
    const argumentsToLint = ["--config", "oxlint.config.ts", "--format", "json", "generated.ts"];
    yield* expectOxlintNeedsCheck(directory, argumentsToLint);
    const evidence = yield* fixtureTypedLintEvidence;
    const reportFile = yield* fileSystem.makeTempFileScoped();
    const peakBytes = yield* Task.exec(
      "bun",
      ["--eval", PEAK_MEMORY_OF_OXLINT, reportFile, yield* oxlintBinary, ...argumentsToLint],
      { cwd: directory, env: { [TYPED_LINT_EVIDENCE_PATH]: evidence } },
    );
    expect(Number(peakBytes)).toBeLessThan(MOST_BYTES_OXLINT_MAY_HOLD);
  }).pipe(Effect.scoped),
});

const COMPOSITE_PROJECT = {
  compilerOptions: {
    composite: true,
    strict: true,
    emitDeclarationOnly: true,
    outDir: "dist",
    module: "NodeNext",
    ...STRICT_COMPILER_OPTIONS,
  },
  include: ["*.ts"],
} as const;

export const referencesThatImportEachOtherAreTypeCheckedFromSource = Task.make({
  name: "check type-checks referenced project source without leaving a declaration output directory",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      {
        ...CHECK_PACKAGE_TYPE_FILES,
        "first/tsconfig.json": COMPOSITE_PROJECT,
        "first/index.ts": "export const FIRST: number = 1;\n",
        "second/tsconfig.json": {
          ...COMPOSITE_PROJECT,
          references: [{ path: "../first" }],
        },
        "second/index.ts":
          'import { FIRST } from "../first/index.js";\nexport const SECOND: string = FIRST;\n',
        ".gitignore": "node_modules\ndist\n",
      },
      "lintConfig({})",
      {
        files: ["oxlint.config.ts"],
        include: [],
        references: [{ path: "./first" }, { path: "./second" }],
      },
    );
    const output = yield* checkOutput({ ...project, selectors: ["type-check"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] second/index.ts:2:14: TS2322: Type 'number' is not assignable to type 'string'.",
      ],
    });
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    expect(yield* fileSystem.exists(path.join(project.directory, "first/dist"))).toBe(false);
  }).pipe(Effect.scoped),
});
