import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const entryUsing = (file: string) =>
  `import { useSeed } from "./internal/${file}";\nexport const MAIN = useSeed();\n`;

export const anExportUsedByAnotherExportOfItsStatementIsUsed = Task.make({
  name: "Check counts an export as used when another export declared in the same statement reads it, as it does for separate statements, and still reports one nothing reads",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("one-statement", {
          "src/index.ts": entryUsing("seeds.ts"),
          "src/internal/seeds.ts": "export const seed = 1, useSeed = () => seed, spare = 2;\n",
        }),
        ...nestedCheckFiles("separate-statements", {
          "src/index.ts": entryUsing("seeds.ts"),
          "src/internal/seeds.ts":
            "export const seed = 1;\nexport const useSeed = () => seed;\nexport const spare = 2;\n",
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/one-statement/src/internal/seeds.ts:1: export-placement UnusedExport: export spare is used by nothing",
        "error: [checker-queries] cases/separate-statements/src/internal/seeds.ts:3: export-placement UnusedExport: export spare is used by nothing",
      ],
    });
  }),
});
