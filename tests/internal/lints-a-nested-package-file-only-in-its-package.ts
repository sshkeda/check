import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  linkNodeModulesWithCheck,
  writtenFiles,
} from "../shared/checked-project.ts";

const PACKAGE_COMPILER_OPTIONS = {
  strict: true,
  module: "Preserve",
  moduleResolution: "Bundler",
  target: "ES2024",
  noEmit: true,
  skipLibCheck: false,
  types: ["bun"],
  ...STRICT_COMPILER_OPTIONS,
} as const;

const SELECTORS = ["oxlint", "linted-files-type-checked"] as const;

const EXITS_THE_PROCESS = '{ "src/spawn.ts": { permissions: ["exitsTheProcess"] } }';

const packageFiles = (directory: string, name: string, grants: string) => ({
  [`${directory}package.json`]: { name, type: "module", main: "./src/index.ts" },
  [`${directory}tsconfig.json`]: {
    compilerOptions: PACKAGE_COMPILER_OPTIONS,
    include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"],
  },
  [`${directory}oxlint.config.ts`]: lintConfigSource(grants),
  [`${directory}oxfmt.config.ts`]: FORMAT_CONFIG_TEXT,
});

const nestedPackage = (directory: string, name: string, grants: string, binding: string) => ({
  ...packageFiles(directory, name, grants),
  [`${directory}src/index.ts`]: `import { ${binding} } from "./spawn.ts";\n\nexport const STOPS = [${binding}];\n`,
  [`${directory}src/spawn.ts`]: `export const ${binding} = () => process.exit(1);\n`,
});

const workspaceWhoseRootImportsIgnoredFiles = (nestedGrants: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* linkNodeModulesWithCheck(root);
    yield* writtenFiles(root, {
      ...CHECK_PACKAGE_TYPE_FILES,
      ...packageFiles("", path.basename(root), "{}"),
      ".gitignore": "node_modules\nspawn.ts\nsrc/engine.js\n",
      "src/index.ts": [
        'import { STOP } from "../packages/child/src/spawn.ts";',
        'import { DEEP_STOP } from "../packages/child/packages/grandchild/src/spawn.ts";',
        'import { start } from "./engine.js";',
        "",
        "export const STOPS = [STOP, DEEP_STOP, start];",
        "",
      ].join("\n"),
      "src/engine.js": "export const start = () => process.exit(1);\n",
      "src/engine.d.ts": "export declare const start: () => void;\n",
      ...nestedPackage("packages/child/", "child", nestedGrants, "STOP"),
      ...nestedPackage(
        "packages/child/packages/grandchild/",
        "grandchild",
        nestedGrants,
        "DEEP_STOP",
      ),
    });
    yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
    return { root, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() };
  });

const outputIn = (
  workspace: Effect.Success<ReturnType<typeof workspaceWhoseRootImportsIgnoredFiles>>,
  packageDirectory: string,
) =>
  Path.Path.use((path) =>
    checkOutput({
      directory: path.join(workspace.root, packageDirectory),
      taskStateDirectory: workspace.taskStateDirectory,
      selectors: SELECTORS,
      groupDiagnosticsByTask: true,
    }),
  );

const LINT_TASKS_PASSED = {
  "check.ts": "passed",
  "lint-config": "passed",
  "linted-files-type-checked": "passed",
  oxlint: "passed",
  "start-directory": "passed",
  "typescript-config": "passed",
} as const;

const ROOT_ENGINE_DIAGNOSTICS = [
  "error: [linted-files-type-checked] src/engine.js: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
  "error: [oxlint] ToolExited: oxlint exited with code 1",
  "error: [oxlint] src/engine.d.ts:1:8: sshkeda(no-declared-values): start is declared without an implementation",
  "error: [oxlint] src/engine.js:1:28: sshkeda(no-process-exit): process.exit exits the process directly",
  "error: [oxlint] src/engine.js:1:28: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
  "error: [oxlint] src/engine.js:1:28: typescript(no-unsafe-return): Unsafe return of a value of type error.",
  "error: [oxlint] src/engine.js:1:36: typescript(no-unsafe-member-access): Unsafe member access .exit on an `error` typed value.",
] as const;

const processExitsIn = (diagnostics: readonly string[]) =>
  diagnostics.filter((line) => line.includes("no-process-exit"));

export const lintsANestedPackageFileOnlyUnderItsOwnGrants = Task.make({
  name: "a root run lints an ignored file of a nested package, two levels down too, only in that package's run under that package's grants, and still lints an ignored file of its own that it imports",
  run: Effect.gen(function* () {
    const granted = yield* workspaceWhoseRootImportsIgnoredFiles(EXITS_THE_PROCESS);
    expect(yield* outputIn(granted, ".")).toEqual({
      status: 1,
      tasks: {
        ...LINT_TASKS_PASSED,
        "check.ts": "failed",
        "linted-files-type-checked": "failed",
        oxlint: "failed",
      },
      diagnostics: ROOT_ENGINE_DIAGNOSTICS,
    });
    expect(yield* outputIn(granted, "packages/child")).toEqual({
      status: 0,
      tasks: LINT_TASKS_PASSED,
      diagnostics: [],
    });
    expect(yield* outputIn(granted, "packages/child/packages/grandchild")).toEqual({
      status: 0,
      tasks: LINT_TASKS_PASSED,
      diagnostics: [],
    });
  }).pipe(Effect.scoped),
});

export const lintsANestedPackageFileOnceWithoutAGrant = Task.make({
  name: "without a grant in its own package, an ignored file of a nested package that the root imports is reported once, from its own package's run",
  run: Effect.gen(function* () {
    const ungranted = yield* workspaceWhoseRootImportsIgnoredFiles("{}");
    const root = yield* outputIn(ungranted, ".");
    expect(root.status).toBe(1);
    expect(processExitsIn(root.diagnostics)).toEqual([
      "error: [oxlint] src/engine.js:1:28: sshkeda(no-process-exit): process.exit exits the process directly",
      "error: [oxlint] packages/child/src/spawn.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
      "error: [oxlint] packages/child/packages/grandchild/src/spawn.ts:1:32: sshkeda(no-process-exit): process.exit exits the process directly",
    ]);
    const child = yield* outputIn(ungranted, "packages/child");
    expect(child.status).toBe(1);
    expect(processExitsIn(child.diagnostics)).toEqual([
      "error: [oxlint] src/spawn.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
      "error: [oxlint] packages/grandchild/src/spawn.ts:1:32: sshkeda(no-process-exit): process.exit exits the process directly",
    ]);
  }).pipe(Effect.scoped),
});
