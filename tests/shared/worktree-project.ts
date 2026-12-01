import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { STRICT_COMPILER_OPTIONS } from "./check-output.ts";
import { FORMAT_CONFIG_TEXT, linkNodeModulesWithCheck, writtenFiles } from "./checked-project.ts";
import { encodeIndentedJson } from "./indented-json.ts";

const COMMIT_ARGUMENTS = [
  "-c",
  "user.name=check",
  "-c",
  "user.email=check@example.com",
  "commit",
  "--quiet",
  "--message",
  "initial",
] as const;

const WORKTREE_DIRECTORY = ".worktrees/one";

const TOOL_FILES = {
  "oxlint.config.ts":
    'import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({ "src/images.bin": { permissions: ["hasAnUnlistedFileType"] } });\n',
  "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
};

export const committedWorktreeProject = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
  yield* linkNodeModulesWithCheck(root);
  yield* writtenFiles(root, {
    ...TOOL_FILES,
    "package.json": `${yield* encodeIndentedJson({ name: "checked", type: "module", main: "./src/index.ts" })}\n`,
    "tsconfig.json": `${yield* encodeIndentedJson({
      compilerOptions: {
        strict: true,
        module: "Preserve",
        moduleResolution: "Bundler",
        noEmit: true,
        skipLibCheck: true,
        types: ["bun"],
        ...STRICT_COMPILER_OPTIONS,
      },
      include: ["src/**/*.ts"],
    })}\n`,
    ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
    "src/index.ts": "export const ROOT = 1;\n",
  });
  yield* fileSystem.makeDirectory(path.join(root, "empty"));
  yield* fileSystem.symlink("../empty", path.join(root, "src/images.bin"));
  yield* fileSystem.symlink("../missing", path.join(root, "src/dangling.bin"));
  yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
  yield* Task.exec("bun", ["fmt", "."], { cwd: root });
  yield* Task.exec("git", ["add", "--all"], { cwd: root });
  yield* Task.exec("git", [...COMMIT_ARGUMENTS], { cwd: root });
  const worktree = path.join(root, WORKTREE_DIRECTORY);
  yield* Task.exec("git", ["worktree", "add", "--quiet", WORKTREE_DIRECTORY, "-b", "one"], {
    cwd: root,
  });
  yield* linkNodeModulesWithCheck(worktree);
  yield* writtenFiles(worktree, {
    ...TOOL_FILES,
    "src/Bad_Name.ts": "export const BAD = 1;\n",
  });
  return { root, worktree, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() };
});
