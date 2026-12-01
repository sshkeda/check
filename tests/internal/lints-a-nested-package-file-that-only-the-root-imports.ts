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

const CONFIG_FILES = ["oxlint.config.ts", "oxfmt.config.ts"] as const;

const packageFiles = (directory: string, name: string, grants: string, include: string) => ({
  [`${directory}package.json`]: { name, type: "module" },
  [`${directory}tsconfig.json`]: {
    compilerOptions: PACKAGE_COMPILER_OPTIONS,
    include: [include, ...CONFIG_FILES],
  },
  [`${directory}oxlint.config.ts`]: lintConfigSource(grants),
  [`${directory}oxfmt.config.ts`]: FORMAT_CONFIG_TEXT,
});

const workspaceWhoseRootImportsAnIgnoredChildFile = (fixture: {
  readonly childGrants: string;
  readonly childCompiles: string;
  readonly linkedFromTheRoot: boolean;
}) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* linkNodeModulesWithCheck(root);
    yield* writtenFiles(root, {
      ...CHECK_PACKAGE_TYPE_FILES,
      ...packageFiles("", path.basename(root), "{}", "src/**/*.ts"),
      ".gitignore": "node_modules\nchild/src/private.ts\n",
      "src/root.ts": [
        'import { stop } from "../child/src/private.ts";',
        "",
        "export const start = () => stop();",
        "",
      ].join("\n"),
      ...packageFiles("child/", "child", fixture.childGrants, fixture.childCompiles),
      "child/src/own.ts": 'export const OWN = "own";\n',
      "child/src/private.ts": "export const stop = () => process.exit(1);\n",
    });
    if (fixture.linkedFromTheRoot) {
      yield* fileSystem.symlink("../child/src/private.ts", path.join(root, "src/link.ts"));
      yield* fileSystem.writeFileString(
        path.join(root, "src/linked.ts"),
        'import { stop } from "./link.ts";\n\nexport const startLinked = () => stop();\n',
      );
    }
    yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
    return yield* checkOutput({
      directory: root,
      taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped(),
      selectors: ["oxlint", "linted-files-type-checked"],
      groupDiagnosticsByTask: true,
    });
  }).pipe(Effect.scoped);

const ONLY_THE_CHILD_COMPILES_ITS_OWN_FILE = {
  childGrants: "{}",
  childCompiles: "src/own.ts",
  linkedFromTheRoot: false,
} as const;

const TASKS = {
  "check.ts": "failed",
  "lint-config": "passed",
  "linted-files-type-checked": "failed",
  oxlint: "failed",
  "start-directory": "passed",
  "typescript-config": "passed",
} as const;

const OUTSIDE_THE_CHILD_PROGRAM =
  "error: [linted-files-type-checked] child/src/private.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of child/tsconfig.json compiles it";

const PROCESS_EXIT =
  "error: [oxlint] child/src/private.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly";

const OXLINT_EXITED_IN_THE_CHILD = "error: [oxlint] child: ToolExited: oxlint exited with code 1";

const UNTYPED_PROCESS = [
  "error: [oxlint] child/src/private.ts:1:27: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
  "error: [oxlint] child/src/private.ts:1:27: typescript(no-unsafe-return): Unsafe return of a value of type error.",
  "error: [oxlint] child/src/private.ts:1:35: typescript(no-unsafe-member-access): Unsafe member access .exit on an `error` typed value.",
] as const;

const OUTSIDE_EVERY_PROGRAM_ONCE = [
  OUTSIDE_THE_CHILD_PROGRAM,
  OXLINT_EXITED_IN_THE_CHILD,
  PROCESS_EXIT,
  ...UNTYPED_PROCESS,
] as const;

export const lintsAnIgnoredChildFileThatOnlyTheRootImports = Task.make({
  name: "an ignored file of a nested package that only the root imports, and the nested package does not compile, is linted and reported outside every program once, in that package's run, where 4.5.2 linted it in the root's run, the one decided difference from 4.5.2 in which paths are linted",
  run: Effect.gen(function* () {
    const output = yield* workspaceWhoseRootImportsAnIgnoredChildFile(
      ONLY_THE_CHILD_COMPILES_ITS_OWN_FILE,
    );
    expect(output).toEqual({ status: 1, tasks: TASKS, diagnostics: OUTSIDE_EVERY_PROGRAM_ONCE });
  }),
});

export const lintsAnIgnoredChildFileUnderTheChildGrants = Task.make({
  name: "an ignored file of a nested package that only the root imports is linted under that package's grants, and is still reported outside every program",
  run: Effect.gen(function* () {
    const output = yield* workspaceWhoseRootImportsAnIgnoredChildFile({
      ...ONLY_THE_CHILD_COMPILES_ITS_OWN_FILE,
      childGrants: '{ "src/private.ts": { permissions: ["exitsTheProcess"] } }',
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OUTSIDE_THE_CHILD_PROGRAM, OXLINT_EXITED_IN_THE_CHILD, ...UNTYPED_PROCESS],
    });
  }),
});

export const lintsAnIgnoredChildFileAndTheRootLinkToIt = Task.make({
  name: "an ignored file of a nested package that the root imports both directly and through a symbolic link is linted and reported outside every program once, in that package's run, and the root lints its link under the link's own path, as 4.5.2 does",
  run: Effect.gen(function* () {
    const output = yield* workspaceWhoseRootImportsAnIgnoredChildFile({
      ...ONLY_THE_CHILD_COMPILES_ITS_OWN_FILE,
      linkedFromTheRoot: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OUTSIDE_THE_CHILD_PROGRAM,
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/link.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
        OXLINT_EXITED_IN_THE_CHILD,
        PROCESS_EXIT,
        ...UNTYPED_PROCESS,
      ],
    });
  }),
});

export const lintsAChildFileTheChildCompilesOnce = Task.make({
  name: "an ignored file of a nested package that the root imports and the nested package compiles is linted once, in that package's run, and is inside a program",
  run: Effect.gen(function* () {
    const output = yield* workspaceWhoseRootImportsAnIgnoredChildFile({
      ...ONLY_THE_CHILD_COMPILES_ITS_OWN_FILE,
      childCompiles: "src/**/*.ts",
    });
    expect(output).toEqual({
      status: 1,
      tasks: { ...TASKS, "linted-files-type-checked": "passed" },
      diagnostics: [OXLINT_EXITED_IN_THE_CHILD, PROCESS_EXIT],
    });
  }),
});
