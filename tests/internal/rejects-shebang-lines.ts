import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const SHEBANG = "#!/usr/bin/env bun\n";

const LAUNCHER = `${SHEBANG}import { Effect } from "effect";\n\nif (import.meta.main) {\n  Effect.runFork(Effect.void);\n}\n`;

const NOT_SHEBANGS = {
  "src/internal/answer.ts": "export const ANSWER = 42;\n",
  "src/internal/quoted.ts": "export const PATH = '#!/usr/bin/env bun';\n",
  "src/internal/template.ts": "export const SOURCE = `\n#!/usr/bin/env bun\n`;\n",
  "src/internal/private-field.ts": "export const PRIVATE_FIELD = class { #value = 1; };\n",
} as const;

export const onlyBinTargetsMayStartWithAShebang = Task.make({
  name: "check exempts listed bin targets and reports shebangs in ordinary scripts, BOM-prefixed files and ignored imports",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["layout", "oxlint"],
      groupDiagnosticsByTask: true,
      files: {
        ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\nsrc/internal/ignored.ts\n",
        "package.json": {
          name: "tool",
          bin: { tool: "./scripts/tool.ts", cli: "src/internal/cli.ts" },
        },
        "scripts/tool.ts": LAUNCHER,
        "scripts/check.ts": LAUNCHER,
        "src/internal/cli.ts": `${SHEBANG}export const CLI = 1;\n`,
        "src/internal/value.ts": `${SHEBANG}export const VALUE = 1;\n`,
        "src/internal/marked.ts": `\uFEFF${SHEBANG}export const MARKED = 1;\n`,
        "src/internal/ignored.ts": `${SHEBANG}export const IGNORED = 1;\n`,
        "src/index.ts":
          'import { IGNORED } from "./internal/ignored.ts";\n\nexport const COUNT = IGNORED;\n',
        ...NOT_SHEBANGS,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        layout: "failed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
        "lint-config": "passed",
      },
      diagnostics: [
        "error: [layout] scripts/check.ts: TopLevelScriptWithoutDefaultExport: sits directly in scripts/ and has no default export",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] scripts/check.ts:5:3: sshkeda(no-unnamed-recovery): Effect.runFork handles failures it does not name",
        "error: [oxlint] scripts/tool.ts:5:3: sshkeda(no-unnamed-recovery): Effect.runFork handles failures it does not name",
        "error: [oxlint] src/index.ts:3:14: sshkeda(no-re-exports): export COUNT is initialized to IGNORED, imported from ./internal/ignored.ts",
        "error: [oxlint] src/internal/marked.ts:1:5: oxlint: Invalid Character `!`",
        "error: [oxlint] src/internal/private-field.ts:1:38: eslint(no-unused-private-class-members): 'value' is defined but never used.",
        "error: [oxlint] scripts/check.ts:1: ShebangOutsideBin: starts with a shebang line, but package.json does not list it under bin",
        "error: [oxlint] src/internal/ignored.ts:1: ShebangOutsideBin: starts with a shebang line, but package.json does not list it under bin",
        "error: [oxlint] src/internal/marked.ts:1: ShebangOutsideBin: starts with a shebang line, but package.json does not list it under bin",
        "error: [oxlint] src/internal/value.ts:1: ShebangOutsideBin: starts with a shebang line, but package.json does not list it under bin",
      ],
    });
  }),
});
