import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const RE_EXPORTING_PACKAGE = {
  "node_modules/fs-kit/package.json": { name: "fs-kit", type: "module", exports: "./index.d.ts" },
  "node_modules/fs-kit/index.d.ts": `export { readFileSync, statSync } from "node:fs";
`,
} as const;

const READS = {
  "src/direct.ts": `import * as Files from "fs-kit";

export const readDirectly = () => Files.readFileSync("direct.txt");
`,
  "src/literal-key.ts": `import * as Files from "fs-kit";

export const readThroughALiteralKey = () => Files["readFileSync"]("literal.txt");
`,
  "src/widened-key.ts": `import * as Files from "fs-kit";

const KEY = "readFileSync" as keyof typeof Files;

export const readThroughAWidenedKey = () => Files[KEY];
`,
  "src/type-only.ts": `import type { readFileSync } from "fs-kit";

export type Reader = typeof readFileSync;
`,
  "src/local-function.ts": `const readFileSync = (file: string) => file.length;

export const readLocally = () => readFileSync("local.txt");
`,
} as const;

export const matchesAReExportedMemberByItsDeclaration = Task.make({
  name: "a member a package re-exports from node:fs is reported when read directly, through a literal key or through a key whose type is wider than its constant string, and not when imported only as a type or when a local function has its name, with the same lint output and exit code as 4.5.2",
  run: Effect.gen(function* () {
    expect(
      yield* checkOutput({ files: { ...RE_EXPORTING_PACKAGE, ...READS }, selectors: ["oxlint"] }),
    ).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/direct.ts:3:35: sshkeda(no-sync-file-access): readFileSync from fs-kit reaches the file system synchronously",
        'error: [oxlint] src/literal-key.ts:3:45: import(namespace): Unable to validate computed reference to imported namespace "Files".',
        "error: [oxlint] src/literal-key.ts:3:45: sshkeda(no-sync-file-access): readFileSync from fs-kit reaches the file system synchronously",
        'error: [oxlint] src/literal-key.ts:3:51: typescript(dot-notation): ["readFileSync"] is better written in dot notation.',
        "error: [oxlint] src/type-only.ts:3:13: sshkeda(no-type-declarations): type Reader is declared",
        "error: [oxlint] src/widened-key.ts:3:13: typescript(consistent-type-assertions): Do not use any type assertions.",
        'error: [oxlint] src/widened-key.ts:5:45: import(namespace): Unable to validate computed reference to imported namespace "Files".',
        "error: [oxlint] src/widened-key.ts:5:45: sshkeda(no-sync-file-access): readFileSync reaches the file system synchronously",
      ],
    });
  }),
});
