import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

export const moduleEscapesAreRefused = Task.make({
  name: "check reports require and global self escapes with or without a dynamic import grant",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "oxlint.config.ts": `import { lintConfig } from "@sshkeda/check";

export default lintConfig({
  "src/granted.ts": { permissions: ["importsDynamically"] },
});
`,
        "src/require-forms.ts": `import childProcess = require("node:child_process");
const fileSystem = require("node:fs");
export const loaded = [childProcess, fileSystem, import.meta.require("bun")];
`,
        "src/granted.ts": `import.meta.require("node:fs");
import.meta["require"]("bun");
`,
        "src/ungranted.ts": `import.meta.require("node:fs");
import.meta["require"]("bun");
`,
        "src/self.ts": `export const spawned = () => self.Bun.spawn(["git"]);
export const home = self.process.env.HOME;
export const shorthand = { self };
`,
        "src/unused-metadata.ts": "import.meta.url;\nimport.meta.resolve;\n",
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/granted.ts:1:1: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
        "error: [oxlint] src/granted.ts:1:1: sshkeda(no-dynamic-import): this file is granted importsDynamically, but uses nothing importsDynamically allows",
        "error: [oxlint] src/granted.ts:2:1: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
        'error: [oxlint] src/granted.ts:2:13: typescript(dot-notation): ["require"] is better written in dot notation.',
        "error: [oxlint] src/require-forms.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        'error: [oxlint] src/require-forms.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call',
        "error: [oxlint] src/require-forms.ts:2:1: import(newline-after-import): Expected 1 empty line after require statement not followed by another require.",
        "error: [oxlint] src/require-forms.ts:2:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.",
        'error: [oxlint] src/require-forms.ts:2:20: typescript(no-require-imports): Expected "import" statement instead of "require" call',
        "error: [oxlint] src/require-forms.ts:3:50: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
        "error: [oxlint] src/self.ts:1:30: sshkeda(no-global-object): global self is used",
        "error: [oxlint] src/self.ts:2:21: sshkeda(no-global-object): global self is used",
        "error: [oxlint] src/self.ts:3:28: sshkeda(no-global-object): global self is used",
        "error: [oxlint] src/ungranted.ts:1:1: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
        "error: [oxlint] src/ungranted.ts:2:1: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
        'error: [oxlint] src/ungranted.ts:2:13: typescript(dot-notation): ["require"] is better written in dot notation.',
        "error: [oxlint] src/unused-metadata.ts:1:1: eslint(no-unused-expressions): Expected expression to be used",
        "error: [oxlint] src/unused-metadata.ts:2:1: eslint(no-unused-expressions): Expected expression to be used",
        "error: [oxlint] src/unused-metadata.ts:2:13: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of `this`.",
      ],
    });
  }),
});

export const otherImportMetadataIsAllowed = Task.make({
  name: "check accepts access to import.meta.url and import.meta.resolve",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/allowed.ts": `export const moduleUrl = import.meta.url;
export const resolve = () => import.meta.resolve("./allowed.ts");
`,
      },
    });
    expect(output).toEqual({
      status: 0,
      tasks: {
        "lint-config": "passed",
        oxlint: "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [],
    });
  }),
});
