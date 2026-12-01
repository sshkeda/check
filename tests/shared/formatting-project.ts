import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput } from "./check-output.ts";
import { FORMAT_CONFIG_TEXT, linkNodeModulesWithCheck, writtenFiles } from "./checked-project.ts";

export const repositoryWith = (
  files: Readonly<Record<string, string>>,
  filesAboveRepository: Readonly<Record<string, string>> = {},
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const parent = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* writtenFiles(parent, filesAboveRepository);
    const directory = path.join(parent, "repository");
    yield* linkNodeModulesWithCheck(directory);
    yield* writtenFiles(directory, files);
    yield* Task.exec("git", ["init", "--quiet"], { cwd: directory });
    return { directory, taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped() };
  });

export const formattedRepository = (
  files: Readonly<Record<string, string>>,
  filesAboveRepository: Readonly<Record<string, string>> = {},
) =>
  repositoryWith(
    {
      ".gitignore": "node_modules\n",
      "package.json": '{\n  "name": "formatted"\n}\n',
      "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
      ...files,
    },
    filesAboveRepository,
  );

export const formattingAt = (project: {
  readonly directory: string;
  readonly taskStateDirectory: string;
}) => checkOutput({ ...project, selectors: ["formatting"], groupDiagnosticsByTask: true });

export const gitIn = (directory: string, argumentsForGit: readonly string[]) =>
  Task.exec("git", argumentsForGit, { cwd: directory });
