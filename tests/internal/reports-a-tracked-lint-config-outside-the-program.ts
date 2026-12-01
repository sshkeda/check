import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  makeProject,
} from "../shared/checked-project.ts";

export const reportsATrackedLintConfigOutsideTheProgram = Task.make({
  name: "a tracked oxlint.config.ts that the tsconfig leaves out is linted and reported as outside the TypeScript program",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      { target: "ES2024", ...STRICT_COMPILER_OPTIONS },
      {
        ...CHECK_PACKAGE_TYPE_FILES,
        ".gitignore": "node_modules\n",
        "oxlint.config.ts": lintConfigSource("{}"),
        "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
        "src/index.ts": "export const VALUE = 1;\n",
      },
      "lintConfig({})",
      { include: ["src/**/*.ts", "oxfmt.config.ts"] },
    );
    yield* Task.exec("git", ["add", "--all"], { cwd: project.directory });
    const output = yield* checkOutput({
      ...project,
      selectors: ["oxlint", "linted-files-type-checked"],
      groupDiagnosticsByTask: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "lint-config": "passed",
        "linted-files-type-checked": "failed",
        oxlint: "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [linted-files-type-checked] oxlint.config.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
      ],
    });
  }).pipe(Effect.scoped),
});
