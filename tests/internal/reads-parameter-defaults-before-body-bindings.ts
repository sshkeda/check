import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const readsSeedFrom = (module: string) =>
  `import { seed } from "${module}";\nexport function read(value = seed) { var seed = 0; return value + seed; }\n`;

export const parameterDefaultsReadTheOuterBinding = Task.make({
  name: "check resolves a parameter default to the binding outside the function, not to a body var of the same name, when it lists exact function copies",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        "src/internal/one.ts": "export const seed = 1;\n",
        "src/internal/two.ts": "export const seed = 2;\n",
        "src/internal/different/first.ts": readsSeedFrom("../one.ts"),
        "src/internal/different/second.ts": readsSeedFrom("../two.ts"),
        "src/internal/three.ts": "export const seed = 3;\n",
        "src/internal/same/first.ts": readsSeedFrom("../three.ts"),
        "src/internal/same/second.ts": readsSeedFrom("../three.ts"),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [duplicate-functions] src/internal/same/first.ts:2: DuplicateFunction: read has an exact copy in src/internal/same/second.ts:2",
      ],
    });
  }),
});
