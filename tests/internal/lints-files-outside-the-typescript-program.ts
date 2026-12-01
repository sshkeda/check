import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";

const COMPILER_OPTIONS = {
  ...STRICT_COMPILER_OPTIONS,
  module: "Preserve",
  moduleResolution: "Bundler",
  target: "ES2024",
  noEmit: true,
  skipLibCheck: false,
  types: ["bun"],
} as const;

const SELECTORS = ["oxlint", "linted-files-type-checked"] as const;

export const lintsEveryFileOutsideTheTypeScriptProgram = Task.make({
  name: "check runs oxlint's rules on every lintable file the TypeScript program does not compile and reports each such file as outside the program",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: SELECTORS,
      groupDiagnosticsByTask: true,
      files: {
        ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\nsrc/engine.js\n",
        "a.ts": "export const A = 1;\n",
        "main.ts": 'import { start } from "./src/engine.js";\n\nexport const MAIN = [start];\n',
        "src/engine.js": 'export const start = () => Bun.spawn(["git"]);\n',
        "src/engine.d.ts": "export declare const start: () => void;\n",
        "src/global-outside-project.js": 'require("./missing.ts");\n',
        "tsconfig.json": { compilerOptions: COMPILER_OPTIONS, files: ["main.ts"] },
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "lint-config": "passed",
        "linted-files-type-checked": "failed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [linted-files-type-checked] a.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
        "error: [linted-files-type-checked] src/engine.js: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
        "error: [linted-files-type-checked] src/global-outside-project.js: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] a.ts:1:14: eslint(id-length): Identifier name is too short (< 2).",
        "error: [oxlint] src/engine.d.ts:1:8: sshkeda(no-declared-values): start is declared without an implementation",
        "error: [oxlint] src/engine.js:1:28: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] src/engine.js:1:28: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/engine.js:1:28: typescript(no-unsafe-return): Unsafe return of a value of type error.",
        "error: [oxlint] src/engine.js:1:32: typescript(no-unsafe-member-access): Unsafe member access .spawn on an `error` typed value.",
        "error: [oxlint] src/global-outside-project.js:1:1: import(no-unassigned-import): A `require()` style import is forbidden.",
        'error: [oxlint] src/global-outside-project.js:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call',
        "error: [oxlint] src/global-outside-project.js:1:1: typescript(no-unsafe-call): Unsafe call of a(n) `any` typed value.",
      ],
    });
  }).pipe(Effect.scoped),
});

const PROCESS_EXITS = {
  ".github/actions/run.ts": "export const STOP = () => process.exit(1);\n",
  ".github/actions/other.ts": "export const STOP = () => process.exit(1);\n",
} as const;

const oxlintOutputWithGrants = (grants: string) =>
  checkOutput({
    selectors: ["oxlint"],
    files: {
      ...PROCESS_EXITS,
      "src/index.ts": "export const VALUE = 1;\n",
      "oxlint.config.ts": lintConfigSource(grants),
    },
  });

export const directoryGrantsLeaveCodeBansInFilesOutsideTheProgram = Task.make({
  name: "a directory grant leaves code bans enabled in descendants the TypeScript program does not compile, and a file grant lifts only that file's ban",
  run: Effect.gen(function* () {
    const directoryOnly = yield* oxlintOutputWithGrants(
      '{ ".github": { permissions: ["isAnUnlistedDirectory"] } }',
    );
    expect(directoryOnly.status).toBe(1);
    expect(directoryOnly.diagnostics.filter((line) => line.includes("no-process-exit"))).toEqual([
      "error: [oxlint] .github/actions/other.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
      "error: [oxlint] .github/actions/run.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
    ]);
    const oneFile = yield* oxlintOutputWithGrants(
      '{ ".github": { permissions: ["isAnUnlistedDirectory"] }, ".github/actions/run.ts": { permissions: ["exitsTheProcess"] } }',
    );
    expect(oneFile.status).toBe(1);
    expect(oneFile.diagnostics.filter((line) => line.includes("no-process-exit"))).toEqual([
      "error: [oxlint] .github/actions/other.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
    ]);
  }).pipe(Effect.scoped),
});
