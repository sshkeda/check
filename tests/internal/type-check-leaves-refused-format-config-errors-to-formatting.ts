import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  makeProject,
} from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const REFUSED_FORMAT_CONFIG = "export default missingName;\n";
const TYPE_ERROR = 'export const COUNT: number = "one";\n';

const typeCheckOutput = (files: Readonly<Record<string, string>>) =>
  Effect.gen(function* () {
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ...CHECK_PACKAGE_TYPE_FILES,
        ".gitignore": "node_modules\n",
        "package.json":
          '{\n  "name": "checked",\n  "type": "module",\n  "main": "./src/index.ts"\n}\n',
        "oxlint.config.ts":
          'import { lintConfig } from "@sshkeda/check";\n\nexport default lintConfig({});\n',
        ...files,
      },
      "lintConfig({})",
      { include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"] },
    );
    return yield* checkOutput({
      ...project,
      selectors: ["type-check"],
      groupDiagnosticsByTask: true,
    });
  }).pipe(Effect.scoped);

export const typeCheckLeavesARefusedFormatConfigToFormattingNextToATypeError = Task.make({
  name: "type-check run alone over a refused format config and another type error fails on the type error and still runs the format check, which says why it refused the config",
  run: Effect.gen(function* () {
    const output = yield* typeCheckOutput({
      "oxfmt.config.ts": REFUSED_FORMAT_CONFIG,
      "src/index.ts": TYPE_ERROR,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "type-check": "failed",
        "typescript-config": "passed",
        "start-directory": "passed",
        formatting: "failed",
        "format-inputs": "passed",
        "bun-fmt": "failed",
        "formatter-files": "passed",
      },
      diagnostics: [
        "error: [bun-fmt] oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] src/index.ts:1:14: TS2322: Type 'string' is not assignable to type 'number'.",
      ],
    });
  }),
});

export const typeCheckLeavesARefusedNestedFormatConfigToFormattingNextToATypeError = Task.make({
  name: "type-check run alone over a nested package whose refused format config holds the only type error, next to a root type error, fails on the root type error and still runs the format check, which says why it refused the nested config",
  run: Effect.gen(function* () {
    const output = yield* typeCheckOutput({
      "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
      "src/index.ts": TYPE_ERROR,
      ...nestedCheckFiles("refused", {
        "tsconfig.json": {
          extends: "../../tsconfig.json",
          include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"],
        },
        "oxfmt.config.ts": REFUSED_FORMAT_CONFIG,
        "src/index.ts": "export const COUNT = 1;\n",
      }),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "type-check": "failed",
        "typescript-config": "passed",
        "start-directory": "passed",
        formatting: "failed",
        "format-inputs": "passed",
        "bun-fmt": "failed",
        "formatter-files": "passed",
      },
      diagnostics: [
        "error: [bun-fmt] cases/refused/oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] src/index.ts:1:14: TS2322: Type 'string' is not assignable to type 'number'.",
      ],
    });
  }),
});
