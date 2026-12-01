import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  linkNodeModulesWithCheck,
  NO_PERMISSIONS,
  writtenFiles,
} from "../shared/checked-project.ts";

const PACKAGE_COMPILER_OPTIONS = {
  strict: true,
  module: "Preserve",
  moduleResolution: "Bundler",
  target: "ES2024",
  noEmit: true,
  skipLibCheck: true,
  types: ["bun"],
  ...STRICT_COMPILER_OPTIONS,
} as const;

const packageFiles = (directory: string, name: string) => ({
  [`${directory}package.json`]: { name, type: "module" },
  [`${directory}tsconfig.json`]: {
    compilerOptions: PACKAGE_COMPILER_OPTIONS,
    include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"],
  },
  [`${directory}oxlint.config.ts`]: lintConfigSource("{}"),
  [`${directory}oxfmt.config.ts`]: FORMAT_CONFIG_TEXT,
});

const workspaceWithAnEnclosingPackage = (rootFiles: Readonly<Record<string, string>>) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* linkNodeModulesWithCheck(root);
    yield* writtenFiles(root, {
      ...CHECK_PACKAGE_TYPE_FILES,
      ...packageFiles("", path.basename(root)),
      ".gitignore": "node_modules\n",
      "src/root.ts": 'export const ROOT = "root";\n',
      ...packageFiles("child/", "child"),
      "child/src/child.ts": 'export const CHILD = "child";\n',
      ...rootFiles,
    });
    yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
    yield* Task.exec("git", ["add", "--all"], { cwd: root });
    return { directory: root, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() };
  });

export const anUnexpectedEnclosingFailureFailsTheNestedRun = Task.make({
  name: "a failure other than a broken project config, met while reading what an enclosing package hands down, fails the nested package's lint run too instead of being dropped",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const workspace = yield* workspaceWithAnEnclosingPackage({
      "src/locked.ts": 'export const LOCKED = "locked";\n',
    });
    yield* fileSystem.chmod(path.join(workspace.directory, "src/locked.ts"), NO_PERMISSIONS);
    const output = yield* checkOutput({
      ...workspace,
      selectors: ["oxlint"],
      groupDiagnosticsByTask: true,
    });
    expect(output.status).toBe(1);
    expect(
      output.diagnostics
        .filter((line) => line.startsWith("error: [oxlint] child: "))
        .map((line) => /PlatformError: PermissionDenied: .*<project>\/src\/locked\.ts/u.test(line)),
    ).toEqual([true]);
  }).pipe(Effect.scoped),
});
