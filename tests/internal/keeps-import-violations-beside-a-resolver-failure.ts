import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const BROKEN_PACKAGE = {
  "node_modules/broken/package.json": "{ broken",
  "node_modules/broken/index.js": "export const VALUE = 1;\n",
} as const;

const UNRESOLVABLE =
  'ModuleRequestUnresolvable: could not resolve broken: JSONError { path: "<project>/node_modules/broken/package.json", message: "key must be a string at line 1 column 3", line: 1, column: 3 }';

const DIRECTORY_READ =
  "ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task";

export const importViolationsSurviveAResolverFailure = Task.make({
  name: "check reports the import boundary violations of every file beside a resolver failure in one of them, and still reports the resolver failure",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...BROKEN_PACKAGE,
        "src/index.ts": [
          'import { other } from "./other.ts";',
          "",
          "export const directory = () => [import.meta.dir, other()];",
          'export const resolved = () => import.meta.resolve("broken");',
          "",
        ].join("\n"),
        "src/other.ts": "export const other = () => import.meta.dir;\n",
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        `error: [checker-queries] src/index.ts:3: import-boundaries ${DIRECTORY_READ}`,
        `error: [checker-queries] src/index.ts: import-boundaries ${UNRESOLVABLE}`,
        `error: [checker-queries] src/other.ts:1: import-boundaries ${DIRECTORY_READ}`,
        `error: [checker-queries] src/index.ts: export-placement ${UNRESOLVABLE}`,
      ],
    });
  }),
});
