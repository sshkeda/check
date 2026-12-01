import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import {
  FORMAT_CONFIG_TEXT,
  linkNodeModulesWithCheck,
  makeProject,
  NO_PERMISSIONS,
  OWNER_WRITES_EVERYONE_READS,
  writtenFiles,
} from "../shared/checked-project.ts";
import { encodeIndentedJson } from "../shared/indented-json.ts";

const PACKAGE_COMPILER_OPTIONS = {
  strict: true,
  module: "Preserve",
  moduleResolution: "Bundler",
  noEmit: true,
  skipLibCheck: true,
  types: ["bun"],
  ...STRICT_COMPILER_OPTIONS,
} as const;

const workspacePackage = (directory: string, name: string, include: readonly string[]) =>
  Effect.gen(function* () {
    return {
      [`${directory}package.json`]: `${yield* encodeIndentedJson({ name, type: "module", main: "./src/index.ts" })}\n`,
      [`${directory}tsconfig.json`]: `${yield* encodeIndentedJson({ compilerOptions: PACKAGE_COMPILER_OPTIONS, include: [...include] })}\n`,
      [`${directory}oxlint.config.ts`]: `import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({});\n`,
      [`${directory}oxfmt.config.ts`]: FORMAT_CONFIG_TEXT,
    };
  });

const workspaceWithTwoPackages = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
  yield* linkNodeModulesWithCheck(root);
  const rootPackage = yield* workspacePackage("", path.basename(root), ["src/index.ts"]);
  yield* writtenFiles(root, {
    ...rootPackage,
    "package.json": `${yield* encodeIndentedJson({ name: path.basename(root), type: "module", main: "./src/index.ts", workspaces: ["packages/*"] })}\n`,
    "oxlint.config.ts":
      'import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({ packages: { permissions: ["isAnUnlistedDirectory"] } });\n',
    ".gitignore": "node_modules\nindex.ts\noxlint.config.ts\noxfmt.config.ts\n",
    "src/index.ts": "export const ROOT = 1;\n",
    ...(yield* workspacePackage("packages/app/", "app", ["src/**/*.ts"])),
    "packages/app/src/index.ts":
      'import { ANSWER } from "library/src/answer.js";\n\nexport const ROUNDED = ANSWER.toFixed(1);\n',
    "packages/library/package.json": `${yield* encodeIndentedJson({ name: "library", type: "module", exports: { "./src/*": "./src/*" } })}\n`,
    "packages/library/src/answer.js": "export const ANSWER = 42;\n",
    "packages/library/src/answer.d.ts": "export declare const ANSWER: number;\n",
    "packages/library/src/lowercase-constant.ts": "export const lowercaseConstant = 1;\n",
  });
  yield* fileSystem.symlink(
    path.join(root, "packages/library"),
    path.join(root, "node_modules/library"),
  );
  yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
  yield* Task.exec("bun", ["fmt", "."], {
    cwd: root,
  });
  return { root, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() };
});

const runCheckWithTranscript = (
  workspace: { readonly root: string; readonly taskStateDirectory: string },
  packageDirectory: string,
  selectors?: readonly string[],
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    return yield* checkOutputWithTranscript({
      directory: path.join(workspace.root, packageDirectory),
      taskStateDirectory: workspace.taskStateDirectory,
      groupDiagnosticsByTask: true,
      ...(selectors === undefined ? {} : { selectors }),
    });
  });

const runCheck = (...argumentsForCheck: Parameters<typeof runCheckWithTranscript>) =>
  runCheckWithTranscript(...argumentsForCheck).pipe(
    Effect.map(({ printed: _printed, ...output }) => output),
  );

const workspaceWithNestedPackages = (extraFiles: Readonly<Record<string, string>> = {}) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* linkNodeModulesWithCheck(root);
    yield* writtenFiles(root, {
      ...(yield* workspacePackage("", path.basename(root), ["src/index.ts"])),
      "package.json": `${yield* encodeIndentedJson({ name: path.basename(root), type: "module", main: "./src/index.ts", workspaces: ["packages/*"] })}\n`,
      "oxlint.config.ts":
        'import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({ packages: { permissions: ["isAnUnlistedDirectory"] } });\n',
      ".gitignore": "node_modules\nindex.ts\noxlint.config.ts\noxfmt.config.ts\n",
      "src/index.ts": "export const ROOT = 1;\n",
      ...(yield* workspacePackage("packages/app/", "app", ["src/**/*.ts"])),
      "packages/app/oxlint.config.ts":
        'import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({ inner: { permissions: ["isAnUnlistedDirectory"] } });\n',
      "packages/app/src/index.ts": "export const APP = 1;\n",
      ...(yield* workspacePackage("packages/app/inner/", "inner", ["src/**/*.ts"])),
      "packages/app/inner/oxlint.config.ts":
        'import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({ "notes.md": { permissions: ["hasAnUnlistedFileType"] } });\n',
      "packages/app/inner/notes.md": "# Notes\n",
      "packages/app/inner/src/index.ts": "export const INNER = 1;\n",
      "packages/app/inner/src/Bad_Name.ts": "export const BAD = 1;\n",
      "packages/app/inner/stray.ts": "export const STRAY = 1;\n",
      "packages/app/inner/src/native.cpp": "",
      ...(yield* workspacePackage("packages/library/", "library", ["src/**/*.ts"])),
      "packages/library/src/index.ts":
        'import { lowercaseConstant } from "./lowercase-constant.ts";\n\nexport const LIBRARY = lowercaseConstant;\n',
      "packages/library/src/lowercase-constant.ts": "export const lowercaseConstant = 1;\n",
      ...extraFiles,
    });
    yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
    yield* Task.exec("bun", ["fmt", "."], { cwd: root });
    return { root, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() };
  });

export const rootPackageChecksEachNestedPackageFromItsOwnRoot = Task.make({
  name: "Check reports findings from each nested package root",
  run: Effect.gen(function* () {
    const workspace = yield* workspaceWithNestedPackages();
    const { printed, ...output } = yield* runCheckWithTranscript(workspace, ".");
    for (const excluded of [
      "left out nested packages",
      "notes.md",
      "MisplacedToolFile",
      "UngrantedDirectory",
      "packages/app/src/",
      " src/index.ts",
    ]) {
      expect(printed).not.toContain(excluded);
    }
    expect(output).toEqual({
      status: 1,
      tasks: {
        ...FULL_CHECK_PASSED.tasks,
        check: "failed",
        "checker-queries": "failed",
        "file-types": "failed",
        layout: "failed",
        "linted-files-type-checked": "failed",
        oxlint: "failed",
        "typed-checks": "failed",
      },
      diagnostics: [
        "error: [checker-queries] packages/app/inner/src/Bad_Name.ts:1: export-placement UnusedExport: export BAD is used by nothing",
        "error: [checker-queries] packages/app/inner/stray.ts:1: export-placement UnusedExport: export STRAY is used by nothing",
        "error: [checker-queries] packages/library/src/lowercase-constant.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [file-types] packages/app/inner/src/native.cpp: FileTypeNotGranted: has file type .cpp, which is not allowed by default",
        "error: [layout] packages/app/inner/src/Bad_Name.ts: NotKebabCase: Bad_Name.ts is not kebab-case",
        "error: [layout] packages/app/inner/src/Bad_Name.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] packages/app/inner/stray.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] packages/library/src/lowercase-constant.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [linted-files-type-checked] packages/app/inner/stray.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of packages/app/inner/tsconfig.json compiles it",
        "error: [oxlint] packages/library: ToolExited: oxlint exited with code 1",
        "error: [oxlint] packages/library/src/index.ts:3:14: sshkeda(no-re-exports): export LIBRARY is initialized to lowercaseConstant, imported from ./lowercase-constant.ts",
        "error: [oxlint] packages/library/src/lowercase-constant.ts:1:14: sshkeda(no-loose-literal-constants): const lowercaseConstant is not in CAPITAL_SNAKE_CASE",
      ],
    });
  }).pipe(Effect.scoped),
});

export const nestedPackageNeedsItsOwnConfigFiles = Task.make({
  name: "Check reports each missing config at the nested package's own root",
  run: Effect.gen(function* () {
    const output = yield* runCheck(
      yield* workspaceWithNestedPackages({
        "packages/bare/package.json": '{ "name": "bare", "type": "module" }\n',
        "packages/bare/src/index.ts": "export const BARE = 1;\n",
      }),
      ".",
      ["lint-config", "bun-fmt", "typescript-config"],
    );
    expect(output).toEqual({
      status: 1,
      tasks: {
        "bun-fmt": "failed",
        "check.ts": "failed",
        "lint-config": "failed",
        "start-directory": "passed",
        "typescript-config": "failed",
      },
      diagnostics: [
        "error: [bun-fmt] packages/bare/oxfmt.config.ts: ConfigFileMissing: does not exist",
        "error: [lint-config] packages/bare/oxlint.config.ts: ConfigFileMissing: does not exist",
        "error: [typescript-config] packages/bare/tsconfig.json: TypeScriptProjectFileMissing: does not exist",
      ],
    });
  }).pipe(Effect.scoped),
});

export const referencedProjectsAreNamedFromTheRootOnce = Task.make({
  name: "Check reports referenced project paths from the workspace root once, including paths repeated inside a package",
  run: Effect.gen(function* () {
    const compilerOptions = PACKAGE_COMPILER_OPTIONS;
    const looseOptions = { ...compilerOptions, strictNullChecks: false };
    const output = yield* runCheck(
      yield* workspaceWithNestedPackages({
        "tsconfig.json": `${yield* encodeIndentedJson({ compilerOptions, include: ["src/index.ts"], references: [{ path: "./packages/library" }] })}\n`,
        "packages/app/tsconfig.json": `${yield* encodeIndentedJson({ compilerOptions, include: ["src/**/*.ts"], references: [{ path: "../library" }] })}\n`,
        "packages/library/tsconfig.json": `${yield* encodeIndentedJson({ compilerOptions: looseOptions, include: ["src/**/*.ts"] })}\n`,
        ...(yield* workspacePackage("packages/repeated/", "repeated", ["src/index.ts"])),
        "packages/repeated/tsconfig.json": `${yield* encodeIndentedJson({ compilerOptions, include: ["src/index.ts"], references: [{ path: "./packages/repeated" }] })}\n`,
        "packages/repeated/src/index.ts": "export const REPEATED = 1;\n",
        "packages/repeated/packages/repeated/tsconfig.json": `${yield* encodeIndentedJson({ compilerOptions: looseOptions, include: ["src/**/*.ts"] })}\n`,
        "packages/repeated/packages/repeated/src/index.ts": "export const NESTED = 1;\n",
      }),
      ".",
      ["typescript-config"],
    );
    expect(output).toEqual({
      status: 1,
      tasks: {
        "start-directory": "passed",
        "typescript-config": "failed",
      },
      diagnostics: [
        "error: [typescript-config] packages/library/tsconfig.json: LooseCompilerOption: strictNullChecks resolves to false",
        "error: [typescript-config] packages/library/tsconfig.json: LooseCompilerOption: emitDeclarationOnly is unset",
        "error: [typescript-config] packages/repeated/packages/repeated/tsconfig.json: LooseCompilerOption: strictNullChecks resolves to false",
        "error: [typescript-config] packages/repeated/packages/repeated/tsconfig.json: LooseCompilerOption: emitDeclarationOnly is unset",
      ],
    });
  }).pipe(Effect.scoped),
});

export const packageCheckReportsPathsFromItsDirectory = Task.make({
  name: "the check command started in a workspace package's directory reports paths from that package and reruns when a declaration file of an imported sibling package changes",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const workspace = yield* workspaceWithTwoPackages;
    const initial = yield* runCheck(workspace, "packages/app");
    expect(initial).toEqual(FULL_CHECK_PASSED);
    yield* fileSystem.writeFileString(
      path.join(workspace.root, "packages/library/src/answer.d.ts"),
      "export declare const ANSWER: string;\n",
    );
    const changed = yield* runCheck(workspace, "packages/app", ["type-check", "oxlint"]);
    expect(changed).toEqual({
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
        "error: [oxlint] src/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.",
        "error: [oxlint] src/index.ts:3:24: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] src/index.ts:3:31: TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?",
      ],
    });
  }).pipe(Effect.scoped),
});

export const passesWithTrackedFilesMissingFromTheWorkingTree = Task.make({
  name: "a tracked symbolic link whose target is gone and a file that sparse checkout leaves out of the working tree are not listed, so every task passes",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* linkNodeModulesWithCheck(root);
    yield* writtenFiles(root, {
      ...(yield* workspacePackage("", path.basename(root), ["src/**/*.ts"])),
      ".gitignore": "node_modules\nindex.ts\noxlint.config.ts\noxfmt.config.ts\n",
      "src/index.ts": "export const MAIN = 1;\n",
      "src/sparse.ts": "export const SPARSE = 1;\n",
    });
    yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
    yield* Task.exec("bun", ["fmt", "."], {
      cwd: root,
    });
    yield* fileSystem.symlink("missing.ts", path.join(root, "src/gone.ts"));
    for (const gitArguments of [
      ["add", "--all"],
      ["update-index", "--skip-worktree", "src/sparse.ts"],
    ]) {
      yield* Task.exec("git", gitArguments, { cwd: root });
    }
    yield* fileSystem.remove(path.join(root, "src/sparse.ts"));
    const { printed, ...output } = yield* runCheckWithTranscript(
      { root, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() },
      ".",
    );
    expect(output).toEqual(FULL_CHECK_PASSED);
    expect(printed).not.toContain("NotFound");
  }).pipe(Effect.scoped),
});

export const reportsUnreadableNestedManifests = Task.make({
  name: "Check names malformed, non-JSON and unreadable nested manifests with the reason",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    for (const [manifest, reason] of [
      ['{ "name": 5 }\n', 'Expected string at ["name"]'],
      ["{ name: bad }\n", "Expected a valid JSON string"],
      ['{ "name": "locked" }\n', "reading it failed with EACCES"],
    ] as const) {
      const { directory, taskStateDirectory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
        ".gitignore": "node_modules\n",
        "index.ts": "export const MAIN = 1;\n",
        "bad/package.json": manifest,
        "bad/c.ts": "",
      });
      const manifestFile = path.join(directory, "bad/package.json");
      const isLocked = reason === "reading it failed with EACCES";
      if (isLocked) {
        yield* fileSystem.chmod(manifestFile, NO_PERMISSIONS);
      }
      const output = yield* checkOutput({
        directory,
        taskStateDirectory,
        selectors: ["layout"],
      });
      if (isLocked) {
        yield* fileSystem.chmod(manifestFile, OWNER_WRITES_EVERYONE_READS);
      }
      expect(output).toEqual({
        status: 1,
        tasks: { "start-directory": "passed", layout: "failed" },
        diagnostics: [
          `error: [layout] bad/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: ${reason}`,
        ],
      });
    }
  }).pipe(Effect.scoped),
});
