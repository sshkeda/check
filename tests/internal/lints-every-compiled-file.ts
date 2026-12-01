import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  lintConfigSource,
  makeProject as makeProjectWith,
} from "../shared/checked-project.ts";
import { referencedCoverageFiles } from "../shared/referenced-coverage-files.ts";

const makeProject = makeProjectWith.bind(undefined, STRICT_COMPILER_OPTIONS);

const SPAWNING_SOURCE = 'export const spawned = () => Bun.spawn(["git"]);\n';

const COVERAGE = ["linted-files-type-checked"] as const;

const PROJECT_OPTIONS = {
  strict: true,
  module: "Preserve",
  moduleResolution: "Bundler",
  noEmit: true,
  types: [],
  ...STRICT_COMPILER_OPTIONS,
} as const;

const COVERAGE_FILES = [
  "main.ts",
  "script.js",
  "checked.js",
  "globals.d.ts",
  "styles.d.css.ts",
  "oxlint.config.ts",
] as const;

const coverageCase = (options: Readonly<Record<string, boolean>>) => ({
  "main.ts": "export const MAIN = 1;\n",
  "outside.ts": "export const OUTSIDE = 1;\n",
  "script.js": "export const SCRIPT = 1;\n",
  "checked.js": "// @ts-check\nexport const CHECKED = 1;\n",
  "globals.d.ts": "export declare const GLOBAL: number;\n",
  "styles.d.css.ts": "export declare const STYLES: string;\n",
  "tsconfig.json": {
    compilerOptions: { ...PROJECT_OPTIONS, allowJs: true, ...options },
    files: COVERAGE_FILES,
  },
});

const referenceWith = (skipLibraryCheck: boolean) => ({
  compilerOptions: {
    composite: true,
    emitDeclarationOnly: true,
    skipLibCheck: skipLibraryCheck,
    types: [],
    ...STRICT_COMPILER_OPTIONS,
  },
  files: ["main.ts", "../shared/shapes.d.ts"],
});

const COVERAGE_CASES = {
  "ignored-javascript": {
    "src/main.ts": 'import { start } from "./engine.js";\n\nexport const main = () => start();\n',
    "src/engine.js": 'export const start = () => Bun.spawn(["git"]);\n',
    "src/engine.d.ts": "export declare const start: () => void;\n",
    "scripts/internal/report.cjs":
      'const fileSystem = require("node:fs");\nmodule.exports = fileSystem.readFileSync("report.json");\n',
    ".gitignore": "src/engine.js\n",
    "tsconfig.json": {
      compilerOptions: PROJECT_OPTIONS,
      include: ["src/**/*.ts", "oxlint.config.ts"],
    },
  },
  "unchecked-files": coverageCase({ skipLibCheck: true }),
  "generated-files": {
    ...coverageCase({ skipLibCheck: true }),
    "oxlint.config.ts": lintConfigSource(
      '{ "outside.ts": { permissions: ["isGeneratedByATool"] }, "script.js": { permissions: ["isGeneratedByATool"] }, "globals.d.ts": { permissions: ["isGeneratedByATool"] }, "styles.d.css.ts": { permissions: ["isGeneratedByATool"] } }',
    ),
  },
  "checked-files": coverageCase({ skipLibCheck: false, checkJs: true }),
  "unchecked-references": {
    "tsconfig.json": {
      compilerOptions: PROJECT_OPTIONS,
      files: ["oxlint.config.ts"],
      references: [{ path: "./referenced" }],
    },
    "referenced/tsconfig.json": {
      extends: "../tsconfig.json",
      compilerOptions: {
        composite: true,
        noEmit: false,
        emitDeclarationOnly: true,
        outDir: "../.referenced-declarations",
        allowJs: true,
        checkJs: false,
        skipLibCheck: true,
      },
      files: ["script.js", "globals.d.ts"],
    },
    "referenced/script.js": "export const SCRIPT = 1;\n",
    "referenced/globals.d.ts": "export declare const GLOBAL: number;\n",
  },
  "one-reference-checks-declarations": {
    "tsconfig.json": {
      compilerOptions: PROJECT_OPTIONS,
      files: ["oxlint.config.ts"],
      references: [{ path: "./server" }, { path: "./web" }],
    },
    "server/tsconfig.json": referenceWith(true),
    "server/main.ts": "export const MAIN = 1;\n",
    "web/tsconfig.json": referenceWith(false),
    "web/main.ts": "export const MAIN = 1;\n",
    "shared/shapes.d.ts": "export declare const SHAPE: number;\n",
    "stray.ts": "export const STRAY = 1;\n",
  },
  "uncompiled-config": {
    "src/index.ts": "export const MAIN = 1;\n",
    "tsconfig.json": {
      compilerOptions: PROJECT_OPTIONS,
      include: ["src/**/*.ts"],
    },
  },
  "javascript-with-jsx": {
    "view.js": "export const VIEW = <div />;\n",
    "tsconfig.json": {
      compilerOptions: { ...PROJECT_OPTIONS, allowJs: true, jsx: "preserve" },
      files: ["view.js", "oxlint.config.ts"],
    },
  },
  "file-link": {
    "lib/real.ts": "export const REAL = 1;\n",
    "stray.ts": "export const STRAY = 1;\n",
    "tsconfig.json": {
      compilerOptions: PROJECT_OPTIONS,
      include: ["src/**/*.ts", "oxlint.config.ts"],
    },
  },
} as const;

const packageFiles = (name: string, files: Readonly<Record<string, Schema.Json>>) =>
  Object.entries({
    "package.json": { name, type: "module" },
    "oxlint.config.ts": lintConfigSource("{}"),
    ...files,
  }).map(([file, text]) => [`cases/${name}/${file}`, text] as const);

export const checksCompiledFilesAndReferences = Task.make({
  name: "check lints gitignored and referenced inputs and declarations, follows imports, and reports static cycles",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      {
        ...referencedCoverageFiles,
        ...CHECK_PACKAGE_TYPE_FILES,
        "oxlint.config.ts": lintConfigSource("{}"),
        "outside/helper.ts": `export const HELPER = 1;\n${SPAWNING_SOURCE}`,
        ...Object.fromEntries(
          packageFiles("ignored-javascript", COVERAGE_CASES["ignored-javascript"]),
        ),
        ".eslintignore": "src/listed.ts\n",
        "src/listed.ts": SPAWNING_SOURCE,
        "cycle/first.ts":
          'import { SECOND } from "./second.ts";\nexport const FIRST = () => SECOND;\n',
        "cycle/second.ts":
          'import { FIRST } from "./first.ts";\nexport const SECOND = () => FIRST;\n',
      },
      "lintConfig({})",
      {
        include: [
          "main.ts",
          "ignored.ts",
          "ignored-globals.d.ts",
          "oxlint.config.ts",
          "src/*.ts",
          "cycle/*.ts",
        ],
        references: [{ path: "./referenced" }],
      },
    );
    const output = yield* checkOutput({
      ...project,
      selectors: ["oxlint", "type-check"],
      groupDiagnosticsByTask: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] cycle/first.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] cycle/first.ts:1:24: import(no-cycle): Dependency cycle detected",
        "error: [oxlint] cycle/second.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] cycle/second.ts:1:23: import(no-cycle): Dependency cycle detected",
        "error: [oxlint] ignored-globals.d.ts:1:1: sshkeda(no-type-declarations): declare global is declared",
        "error: [oxlint] ignored-globals.d.ts:2:3: sshkeda(no-declared-values): spawned is declared without an implementation",
        "error: [oxlint] ignored.ts:1:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] main.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] main.ts:2:14: sshkeda(no-re-exports): export MAIN is initialized to HELPER, imported from ./outside/helper.ts",
        "error: [oxlint] outside/helper.ts:2:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] outside/helper.ts:2:30: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] outside/helper.ts:2:30: typescript(no-unsafe-return): Unsafe return of a value of type error.",
        "error: [oxlint] outside/helper.ts:2:34: typescript(no-unsafe-member-access): Unsafe member access .spawn on an `error` typed value.",
        "error: [oxlint] referenced/referenced.ts:1:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] src/listed.ts:1:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] cases/ignored-javascript: ToolExited: oxlint exited with code 1",
        "error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:1:1: import(newline-after-import): Expected 1 empty line after require statement not followed by another require.",
        "error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.",
        'error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:1:20: typescript(no-require-imports): Expected "import" statement instead of "require" call',
        "error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:1:20: typescript(no-unsafe-call): Unsafe call of a(n) `any` typed value.",
        "error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:2:1: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.",
        "error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:2:18: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] cases/ignored-javascript/scripts/internal/report.cjs:2:29: typescript(no-unsafe-member-access): Unsafe member access .readFileSync on an `error` typed value.",
        "error: [oxlint] cases/ignored-javascript/src/engine.d.ts:1:8: sshkeda(no-declared-values): start is declared without an implementation",
        "error: [oxlint] cases/ignored-javascript/src/engine.js:1:28: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] cases/ignored-javascript/src/engine.js:1:28: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] cases/ignored-javascript/src/engine.js:1:28: typescript(no-unsafe-return): Unsafe return of a value of type error.",
        "error: [oxlint] cases/ignored-javascript/src/engine.js:1:32: typescript(no-unsafe-member-access): Unsafe member access .spawn on an `error` typed value.",
        "error: [oxlint] cases/ignored-javascript/src/main.ts:3:27: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] referenced/referenced.ts:2:14: TS2322: Type 'string' is not assignable to type 'number'.",
      ],
    });
  }).pipe(Effect.scoped),
});

export const reportsEachFileTheCompilerSkips = Task.make({
  name: "check reports uncovered source, JavaScript, declarations and config and accepts files checked through a reference or symlink",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      {
        ".gitignore": "node_modules\n",
        ...Object.fromEntries(
          Object.entries(COVERAGE_CASES).flatMap(([name, files]) => packageFiles(name, files)),
        ),
      },
      "lintConfig({})",
      { files: ["oxlint.config.ts"], include: [] },
    );
    const links = path.join(project.directory, "cases/file-link/src");
    yield* fileSystem.makeDirectory(links);
    yield* fileSystem.symlink("../lib/real.ts", path.join(links, "link.ts"));
    const output = yield* checkOutput({ ...project, selectors: COVERAGE });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        "linted-files-type-checked": "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [linted-files-type-checked] cases/checked-files/outside.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/checked-files/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/file-link/stray.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/file-link/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/generated-files/checked.js: LintedJavaScriptFileNotTypeChecked: must be type-checked, but cases/generated-files/tsconfig.json compiles it without checking JavaScript",
        "error: [linted-files-type-checked] cases/generated-files/outside.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/generated-files/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/generated-files/script.js: LintedJavaScriptFileNotTypeChecked: must be type-checked, but cases/generated-files/tsconfig.json compiles it without checking JavaScript",
        "error: [linted-files-type-checked] cases/ignored-javascript/scripts/internal/report.cjs: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/ignored-javascript/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/ignored-javascript/src/engine.js: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/ignored-javascript/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/javascript-with-jsx/view.js: LintedJavaScriptFileNotTypeChecked: must be type-checked, but cases/javascript-with-jsx/tsconfig.json compiles it without checking JavaScript",
        "error: [linted-files-type-checked] cases/one-reference-checks-declarations/stray.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/one-reference-checks-declarations/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/unchecked-files/checked.js: LintedJavaScriptFileNotTypeChecked: must be type-checked, but cases/unchecked-files/tsconfig.json compiles it without checking JavaScript",
        "error: [linted-files-type-checked] cases/unchecked-files/globals.d.ts: LintedDeclarationFileNotTypeChecked: must be type-checked, but cases/unchecked-files/tsconfig.json compiles it without checking declaration files",
        "error: [linted-files-type-checked] cases/unchecked-files/outside.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/unchecked-files/tsconfig.json compiles it",
        "error: [linted-files-type-checked] cases/unchecked-files/script.js: LintedJavaScriptFileNotTypeChecked: must be type-checked, but cases/unchecked-files/tsconfig.json compiles it without checking JavaScript",
        "error: [linted-files-type-checked] cases/unchecked-files/styles.d.css.ts: LintedDeclarationFileNotTypeChecked: must be type-checked, but cases/unchecked-files/tsconfig.json compiles it without checking declaration files",
        "error: [linted-files-type-checked] cases/unchecked-references/referenced/globals.d.ts: LintedDeclarationFileNotTypeChecked: must be type-checked, but cases/unchecked-references/referenced/tsconfig.json compiles it without checking declaration files",
        "error: [linted-files-type-checked] cases/unchecked-references/referenced/script.js: LintedJavaScriptFileNotTypeChecked: must be type-checked, but cases/unchecked-references/referenced/tsconfig.json compiles it without checking JavaScript",
        "error: [linted-files-type-checked] cases/uncompiled-config/oxlint.config.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/uncompiled-config/tsconfig.json compiles it",
      ],
    });
  }).pipe(Effect.scoped),
});

export const projectCompilingOnlyOutsideItsDirectoryFailsLoudly = Task.make({
  name: "check reports a referenced project that compiles only files outside its own directory",
  run: Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* makeProject({
      ".gitignore": "node_modules\n",
      "main.ts": "export const MAIN = 1;\n",
      "nested/package.json": '{"name":"outside-only","type":"module"}',
      "nested/oxlint.config.ts": lintConfigSource("{}"),
      "nested/tsconfig.json": {
        compilerOptions: PROJECT_OPTIONS,
        files: ["../main.ts"],
      },
    });
    const output = yield* checkOutput({
      ...project,
      directory: path.join(project.directory, "nested"),
      paths: [[project.directory, "<workspace>"]],
      selectors: ["oxlint"],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] tsconfig.json: ProgramFilesOutsideProject: compiles no file inside its directory, only files such as <workspace>/main.ts",
      ],
    });
  }).pipe(Effect.scoped),
});

export const aProjectInsideNodeModulesStillChecksItsOwnFiles = Task.make({
  name: "check finds local source in a package under node_modules and skips installed type and library files",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const installedParent = path.join(
      yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped()),
      "node_modules",
    );
    yield* fileSystem.makeDirectory(installedParent);
    const project = yield* makeProject(
      {
        ".gitignore": "node_modules\n",
        "main.ts": SPAWNING_SOURCE,
        "oxlint.config.ts": lintConfigSource("{}"),
        ...CHECK_PACKAGE_TYPE_FILES,
      },
      "lintConfig({})",
      { files: ["main.ts", "oxlint.config.ts"], include: [] },
      installedParent,
    );
    const output = yield* checkOutput({ ...project, selectors: ["oxlint"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] main.ts:1:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
      ],
    });
  }).pipe(Effect.scoped),
});

export const retargetingADirectoryLinkRerunsTheCheck = Task.make({
  name: "check reports the formerly covered file after a gitignored directory link is retargeted",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      {
        "lib/real.ts": "export const REAL = 1;\n",
        "other/real.ts": "export const REAL = 1;\n",
        ".gitignore": "node_modules\nsrc/gen\nother\n",
      },
      "lintConfig({})",
      { include: ["src/**/*.ts", "oxlint.config.ts"] },
    );
    const source = path.join(project.directory, "src");
    const link = path.join(source, "gen");
    yield* fileSystem.makeDirectory(source);
    yield* fileSystem.symlink("../lib", link);
    const fixture = { ...project, selectors: COVERAGE };
    {
      const output = yield* checkOutput(fixture);
      expect(output).toEqual({
        status: 0,
        tasks: {
          "lint-config": "passed",
          "linted-files-type-checked": "passed",
          "start-directory": "passed",
          "typescript-config": "passed",
        },
        diagnostics: [],
      });
    }
    yield* fileSystem.remove(link);
    yield* fileSystem.symlink("../other", link);
    {
      const output = yield* checkOutput(fixture);
      expect(output).toEqual({
        status: 1,
        tasks: {
          "lint-config": "passed",
          "linted-files-type-checked": "failed",
          "start-directory": "passed",
          "typescript-config": "passed",
        },
        diagnostics: [
          "error: [linted-files-type-checked] lib/real.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
        ],
      });
    }
  }).pipe(Effect.scoped),
});

const LINTED_FILE_COUNT = 1500;
const DIRECTORY_NAME_REPEATS = 4;
const DIRECTORY_DEPTH = 4;
const MORE_BYTES_THAN_ONE_COMMAND_TAKES = 1_100_000;
const LONG_DIRECTORY = [
  "src",
  ...Array.from(
    { length: DIRECTORY_DEPTH },
    () =>
      `${"a-directory-whose-name-makes-the-argument-list-long-".repeat(DIRECTORY_NAME_REPEATS)}end`,
  ),
].join("/");

export const aFileListLongerThanOneCommandTakesIsLintedInRuns = Task.make({
  name: "check reports the first and last lint violations across a file list longer than a single command can take",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const files = Array.from(
      { length: LINTED_FILE_COUNT },
      (_slot, index) => `${LONG_DIRECTORY}/file-${index}.ts`,
    );
    const spawningFiles = new Set([files[0], files.at(-1)]);
    const project = yield* makeProject({
      ".gitignore": "node_modules\n",
      "oxlint.config.ts": lintConfigSource("{}"),
      ...CHECK_PACKAGE_TYPE_FILES,
    });
    yield* fileSystem.makeDirectory(path.join(project.directory, LONG_DIRECTORY), {
      recursive: true,
    });
    yield* Effect.forEach(
      files,
      (file, index) =>
        fileSystem.writeFileString(
          path.join(project.directory, file),
          spawningFiles.has(file) ? SPAWNING_SOURCE : `export const VALUE_${index} = ${index};\n`,
        ),
      { concurrency: 64 },
    );
    expect(files.reduce((bytes, file) => bytes + file.length + 1, 0)).toBeGreaterThan(
      MORE_BYTES_THAN_ONE_COMMAND_TAKES,
    );
    const output = yield* checkOutput({
      ...project,
      paths: [[LONG_DIRECTORY, "<long-directory>"]],
      selectors: ["oxlint"],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] <long-directory>/file-0.ts:1:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] <long-directory>/file-1499.ts:1:30: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
      ],
    });
  }).pipe(Effect.scoped),
});
