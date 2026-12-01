import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { FORMAT_CONFIG_TEXT, makeProject } from "../shared/checked-project.ts";

const OXLINT_AND_TYPE_CHECK_PASSED = {
  status: 0,
  tasks: {
    "check.ts": "passed",
    "lint-config": "passed",
    oxlint: "passed",
    "start-directory": "passed",
    "type-check": "passed",
    "typescript-config": "passed",
  },
  diagnostics: [],
} as const;

const getterReturning = (body: string) => `export const mocker = {
  get undefined(): undefined {
    ${body}
  },
};
`;

export const passesAGetterThatReturnsUndefined = Task.make({
  name: "Check passes a getter whose last statement is return undefined, which type-checks, and still reports return undefined elsewhere and the other forms of the getter",
  run: Effect.gen(function* () {
    const passed = yield* checkOutput({
      selectors: ["oxlint", "type-check"],
      files: { "src/mocker.ts": getterReturning("return undefined;") },
    });
    expect(passed).toEqual(OXLINT_AND_TYPE_CHECK_PASSED);
    const reported = yield* checkOutput({
      selectors: ["oxlint", "type-check"],
      groupDiagnosticsByTask: true,
      files: {
        "src/bare-return.ts": getterReturning("return;"),
        "src/class-mocker.ts": `export class Mocker {
  public get undefined(): undefined {
    return undefined;
  }
}
`,
        "src/void-return.ts": getterReturning("return void 0;"),
        "src/empty.ts": getterReturning(""),
        "src/method.ts": `export const mocker = {
  make(): undefined {
    return undefined;
  },
};
`,
      },
    });
    expect(reported).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/bare-return.ts:3:5: eslint(no-useless-return): Unnecessary return statement.",
        "error: [oxlint] src/class-mocker.ts:2:14: eslint(class-methods-use-this): Expected method `undefined` to have this.",
        "error: [oxlint] src/empty.ts:2:30: eslint(no-empty-function): Unexpected empty function",
        "error: [oxlint] src/method.ts:3:12: unicorn(no-useless-undefined): Do not use useless `undefined`.",
        "error: [oxlint] src/void-return.ts:3:12: eslint(no-void): Unexpected `void` operator",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] src/empty.ts:2:7: TS2378: A 'get' accessor must return a value.",
      ],
    });
  }),
});

const REPLACE_EVERY_DASH = `export const spaced = (text: string) => text.replace(/-/gu, " ");
`;

const REPLACE_ALL_DASHES = `export const spaced = (text: string) => text.replaceAll("-", " ");
`;

const projectWithLibrary = (library: readonly string[], source = REPLACE_EVERY_DASH) =>
  makeProject(
    { target: "ES2020", lib: library, types: [], ...STRICT_COMPILER_OPTIONS },
    {
      ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
      "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
      "src/spaced.ts": source,
    },
    undefined,
    { exclude: ["node_modules", "oxlint.config.ts", "oxfmt.config.ts"] },
  );

export const passesReplaceWhereStringsHaveNoReplaceAll = Task.make({
  name: "Check passes String#replace with a global regex when the project's lib has no String#replaceAll, and still reports it when the lib has one",
  run: Effect.gen(function* () {
    const passed = yield* checkOutput({
      ...(yield* projectWithLibrary(["ES2020"])),
      selectors: ["oxlint", "type-check"],
    });
    expect(passed).toEqual(OXLINT_AND_TYPE_CHECK_PASSED);
    const replacedAll = yield* checkOutput({
      ...(yield* projectWithLibrary(["ES2020"], REPLACE_ALL_DASHES)),
      selectors: ["type-check"],
    });
    expect(replacedAll.diagnostics).toEqual([
      "error: [type-check] ToolExited: bun exited with code 1",
      "error: [type-check] src/spaced.ts:1:46: TS2550: Property 'replaceAll' does not exist on type 'string'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2021' or later.",
    ]);
    const reported = yield* checkOutput({
      ...(yield* projectWithLibrary(["ES2021"])),
      selectors: ["oxlint", "type-check"],
    });
    expect(reported.diagnostics).toEqual([
      "error: [oxlint] ToolExited: oxlint exited with code 1",
      "error: [oxlint] src/spaced.ts:1:46: unicorn(prefer-string-replace-all): Prefer `String#replaceAll()` over `String#replace()` when using a regex with the global flag.",
    ]);
  }).pipe(Effect.scoped),
});

const LITERAL_COMPARISONS = `export const isLogged = <Secret extends boolean>(
  mode: [Secret] extends [infer Chosen] ? (Chosen extends true ? "secret" : "logged") : never,
) => mode === "logged";
export const isNotLogged = <Secret extends boolean>(
  mode: [Secret] extends [infer Chosen] ? (Chosen extends true ? "secret" : "logged") : never,
) => "logged" !== mode;
export const isAlwaysLogged = <Secret extends boolean>(
  mode: [Secret] extends [infer Chosen] ? (Chosen extends true ? "logged" : "logged") : never,
) => mode === "logged";
export const isLoggedLiteral = (mode: "logged") => mode === "logged";
`;

export const passesALiteralComparisonOfAnUnresolvedConditionalType = Task.make({
  name: "Check passes a comparison of a conditional type whose branches hold other literals than its base constraint, and still reports one whose branches hold one literal",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: { "src/modes.ts": LITERAL_COMPARISONS },
    });
    expect(
      diagnostics.filter((line) => line.includes("typescript(no-unnecessary-condition)")),
    ).toEqual([
      "error: [oxlint] src/modes.ts:9:6: typescript(no-unnecessary-condition): Unnecessary comparison between literal values.",
      "error: [oxlint] src/modes.ts:10:52: typescript(no-unnecessary-condition): Unnecessary comparison between literal values.",
    ]);
  }),
});
