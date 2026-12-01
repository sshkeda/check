import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const recoveringWith = (declaration: string) =>
  [
    declaration,
    "",
    "export const read = (text: string): unknown => {",
    "  try {",
    "    return JSON.parse(text);",
    "  } catch {",
    "    return FALLBACK;",
    "  }",
    "};",
    "",
  ].join("\n");

export const aSelfReferencingFallbackIsClassified = Task.make({
  name: "the fixed-fallback rule classifies a bare catch that returns a constant whose initializer holds the constant itself, as it does one whose initializer holds a fixed value, and not one whose initializer also holds a value read at run time",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/cyclic.ts": recoveringWith("const FALLBACK: unknown[] = [FALLBACK];"),
        "src/fixed.ts": recoveringWith("const FALLBACK: unknown[] = [0];"),
        "src/mixed.ts": recoveringWith("const FALLBACK: unknown[] = [FALLBACK, process.argv];"),
        "src/negated.ts": [
          "export const read = (text: string): number => {",
          "  const FALLBACK: number = -FALLBACK;",
          "  try {",
          "    return Number.parseInt(text);",
          "  } catch {",
          "    return FALLBACK;",
          "  }",
          "};",
          "",
        ].join("\n"),
        "src/index.ts":
          'export { read } from "./cyclic.ts";\nexport { read as readFixed } from "./fixed.ts";\nexport { read as readMixed } from "./mixed.ts";\nexport { read as readNegated } from "./negated.ts";\n',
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
        "error: [oxlint] src/cyclic.ts:1:7: sshkeda(no-loose-literal-constants): const FALLBACK has a type annotation",
        "error: [oxlint] src/cyclic.ts:1:30: eslint(no-use-before-define): 'FALLBACK' was used before it was defined.",
        "error: [oxlint] src/cyclic.ts:3:35: sshkeda(no-unknown-boundaries): read returns unknown",
        "error: [oxlint] src/cyclic.ts:5:12: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] src/cyclic.ts:7:12: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value FALLBACK and never reads the failure",
        "error: [oxlint] src/fixed.ts:1:7: sshkeda(no-loose-literal-constants): const FALLBACK has a type annotation and does not end in as const",
        "error: [oxlint] src/fixed.ts:3:35: sshkeda(no-unknown-boundaries): read returns unknown",
        "error: [oxlint] src/fixed.ts:5:12: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] src/fixed.ts:7:12: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value FALLBACK and never reads the failure",
        "error: [oxlint] src/mixed.ts:1:7: sshkeda(no-loose-literal-constants): const FALLBACK has a type annotation",
        "error: [oxlint] src/mixed.ts:1:30: eslint(no-use-before-define): 'FALLBACK' was used before it was defined.",
        "error: [oxlint] src/mixed.ts:1:40: sshkeda(no-config-reads): process.argv reads configuration",
        "error: [oxlint] src/mixed.ts:3:35: sshkeda(no-unknown-boundaries): read returns unknown",
        "error: [oxlint] src/mixed.ts:5:12: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] src/negated.ts:2:29: eslint(no-use-before-define): 'FALLBACK' was used before it was defined.",
        "error: [oxlint] src/negated.ts:4:12: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/negated.ts:6:12: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value FALLBACK and never reads the failure",
      ],
    });
  }),
});
