import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";

const CASE_NUMBER_DIGITS = 2;

const EFFECT_DIRECTIVE = "@effect-diagnostics-next-line";

const override = (comment: string) => `export default defineConfig({
  overrides: [
    ${comment}
    { files: ["src/main.ts"], rules: { "eslint/no-console": "error" } },
  ],
});`;

const DISABLE_DIRECTIVES = [
  "// oxlint-disable-next-line node/no-sync -- writes must reach stderr in order",
  "// @ts-expect-error",
  "// @ts-ignore",
  "// @ts-nocheck",
  `// ${EFFECT_DIRECTIVE} floatingEffect:off`,
  "// eslint-disable-line",
];

const codeFiles = (group: string, samples: readonly string[]) =>
  Object.fromEntries(
    samples.map((sample, index) => [
      `src/internal/${group}-${String(index + 1).padStart(CASE_NUMBER_DIGITS, "0")}.ts`,
      `${sample}\n`,
    ]),
  );

export const checkReportsOrdinaryCommentsAndDisableDirectives = Task.make({
  name: "check reports ordinary comments as lint findings and suppression comments as directives",
  run: Effect.gen(function* () {
    const comments = codeFiles("comment", [
      "export const ANSWER = 42;",
      "#!/usr/bin/env bun\nexport const ANSWER = 42;",
      "// the answer\nexport const ANSWER = 42;",
      "export const ANSWER = 42; /* the answer */",
      "/** The answer. */\nexport const ANSWER = 42;",
      '/// <reference types="bun" />\nexport const ANSWER = 42;',
      "// a\n// b\nexport const ANSWER = 42;",
      `export default defineConfig({
  overrides: [
    // main.ts is the entry point, so it sets the exit code.
    { files: ["src/main.ts"], rules: { "unicorn/no-process-exit": "off" } },
  ],
});`,
      override("//"),
      `export default defineConfig({
  // the config
  overrides: [{ files: ["src/main.ts"], rules: {} }],
});`,
      `export default defineConfig({
  overrides: [{ files: ["src/main.ts"], rules: { /* why */ "eslint/no-console": "error" } }],
});`,
      `export default someOtherCall({
  overrides: [
    // main.ts sets the exit code.
    { files: ["src/main.ts"], rules: {} },
  ],
});`,
      "#!/usr/bin/env bun\n// @ts-nocheck\nexport const ANSWER = 42;",
      "export const FIRST = 1;\n// @ts-nocheck\nexport const ANSWER = 42;",
    ]);
    const directives = codeFiles("directive", [
      "// oxlint-disable-next-line typescript/consistent-type-assertions -- the value is JSON the runner checked\nexport const ANSWER = value as Answer;",
      "// oxlint-disable-next-line no-console\nexport const ANSWER = 42;",
      "/* oxlint-disable-next-line no-console -- logging is the point */\nexport const ANSWER = 42;",
      "// oxlint-disable no-console -- logging is the point\nexport const ANSWER = 42;",
      "// oxlint-enable no-console\nexport const ANSWER = 42;",
      "/* eslint-disable */\nexport const ANSWER = 42;",
      "// eslint-disable-next-line no-console\nexport const ANSWER = 42;",
      "// @ts-ignore\nexport const ANSWER = 42;",
      "// @ts-expect-error\nexport const ANSWER = 42;",
      "// @ts-nocheck\nexport const ANSWER = 42;",
      "/*\n * @ts-ignore */\nexport const ANSWER = 42;",
      "/// @ts-nocheck\nexport const ANSWER = 42;",
      "// @TS-NOCHECK\nexport const ANSWER = 42;",
      "/// @ts-ignore\nexport const ANSWER = 42;",
      "/** @ts-expect-error */\nexport const ANSWER = 42;",
      `// ${EFFECT_DIRECTIVE} floatingEffect:off\nexport const ANSWER = 42;`,
      "// @effect-diagnostics floatingEffect:off\nexport const ANSWER = 42;",
    ]);
    const lines = [
      "export const first = 1;",
      "/* note",
      " * @ts-ignore */",
      "export const second = 2;",
      "// @ts-expect-error",
      "export const third = 3;",
    ];
    const lineBreaks = { cr: "\r", crlf: "\r\n", separator: "\u2028" };
    const output = yield* checkOutput({
      selectors: ["directives", "oxlint"],
      groupDiagnosticsByTask: true,
      files: {
        ...comments,
        ...directives,
        "package.json": {
          name: "comments",
          bin: {
            clean: "./src/internal/comment-02.ts",
            directive: "./src/internal/comment-13.ts",
            header: "./src/internal/after-shebang.ts",
          },
        },
        "oxlint.config.ts": lintConfigSource("{}"),
        "src/internal/disable-directives.ts": [
          ...DISABLE_DIRECTIVES,
          "// an ordinary comment",
          "export const ANSWER = 42;",
        ].join("\n"),
        "src/internal/typescript-forms.ts": [
          "/// @ts-nocheck",
          "///@ts-nocheck",
          "// @TS-NOCHECK",
          "/// @ts-nocheck. Generated file.",
          "// @ts-nocheck\u212A",
          "/// @ts-ignore",
          "//// @ts-ignore",
          "/** @ts-ignore */",
          "/// @ts-expect-error",
          "/** @ts-expect-error */",
          "export const answer = 42;",
        ].join("\n"),
        "src/internal/lookalikes.ts": [
          "// * @ts-expect-error",
          "// / @ts-ignore",
          "//\u00A0@ts-ignore",
          "//\u00A0@TS-NOCHECK.",
          "// @TS-IGNORE",
          "// @ts-nocheck-free",
          "/* @ts-nocheck */",
          "/* a note @ts-ignore */",
          "/* @ts-ignore",
          " * a note */",
          "export const answer = 42;",
        ].join("\n"),
        "src/internal/after-shebang.ts": [
          "#!/usr/bin/env bun",
          "/* a header */",
          "",
          "// @ts-nocheck",
          "export const first = 1;",
          "// @ts-nocheck",
          "export const answer = 42; // @ts-nocheck",
        ].join("\n"),
        "src/internal/next-line-character.ts": [
          "/*\u0085oxlint-disable sshkeda/no-comments */",
          "\u0085// @ts-nocheck",
          "export const answer = 42;",
        ].join("\n"),
        "src/internal/blocks.ts": [
          "/*",
          " * @ts-ignore */",
          "log();",
          "/**",
          " * explained",
          " * @ts-expect-error */",
          "log();",
          "/* an ordinary comment that names",
          "   @ts-ignore on a line before its last",
          "   one */",
          "export const answer = 42;",
        ].join("\n"),
        ...Object.fromEntries(
          Object.entries(lineBreaks).map(([name, lineBreak]) => [
            `src/internal/${name}.ts`,
            lines.join(lineBreak),
          ]),
        ),
        "src/internal/syntax-error.ts":
          'export const GREETING = "hello";\n\nexport const FAREWELL = ;\n',
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        directives: "failed",
        oxlint: "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [directives] src/internal/after-shebang.ts:4: DisableDirective: has disable directive @ts-nocheck",
        "error: [directives] src/internal/blocks.ts:1: DisableDirective: has disable directive * @ts-ignore",
        "error: [directives] src/internal/blocks.ts:4: DisableDirective: has disable directive *",
        "error: [directives]  * explained",
        "error: [directives]  * @ts-expect-error",
        "error: [directives] src/internal/comment-13.ts:2: DisableDirective: has disable directive @ts-nocheck",
        "error: [directives] src/internal/cr.ts:2: DisableDirective: has disable directive note",
        "error: [directives]  * @ts-ignore",
        "error: [directives] src/internal/cr.ts:5: DisableDirective: has disable directive @ts-expect-error",
        "error: [directives] src/internal/crlf.ts:2: DisableDirective: has disable directive note",
        "error: [directives]  * @ts-ignore",
        "error: [directives] src/internal/crlf.ts:5: DisableDirective: has disable directive @ts-expect-error",
        "error: [directives] src/internal/directive-01.ts:1: DisableDirective: has disable directive oxlint-disable-next-line typescript/consistent-type-assertions -- the value is JSON the runner checked",
        "error: [directives] src/internal/directive-02.ts:1: DisableDirective: has disable directive oxlint-disable-next-line no-console",
        "error: [directives] src/internal/directive-03.ts:1: DisableDirective: has disable directive oxlint-disable-next-line no-console -- logging is the point",
        "error: [directives] src/internal/directive-04.ts:1: DisableDirective: has disable directive oxlint-disable no-console -- logging is the point",
        "error: [directives] src/internal/directive-05.ts:1: DisableDirective: has disable directive oxlint-enable no-console",
        "error: [directives] src/internal/directive-06.ts:1: DisableDirective: has disable directive eslint-disable",
        "error: [directives] src/internal/directive-07.ts:1: DisableDirective: has disable directive eslint-disable-next-line no-console",
        "error: [directives] src/internal/directive-08.ts:1: DisableDirective: has disable directive @ts-ignore",
        "error: [directives] src/internal/directive-09.ts:1: DisableDirective: has disable directive @ts-expect-error",
        "error: [directives] src/internal/directive-10.ts:1: DisableDirective: has disable directive @ts-nocheck",
        "error: [directives] src/internal/directive-11.ts:1: DisableDirective: has disable directive * @ts-ignore",
        "error: [directives] src/internal/directive-12.ts:1: DisableDirective: has disable directive @ts-nocheck",
        "error: [directives] src/internal/directive-13.ts:1: DisableDirective: has disable directive @TS-NOCHECK",
        "error: [directives] src/internal/directive-14.ts:1: DisableDirective: has disable directive @ts-ignore",
        "error: [directives] src/internal/directive-15.ts:1: DisableDirective: has disable directive * @ts-expect-error",
        `error: [directives] src/internal/directive-16.ts:1: DisableDirective: has disable directive ${EFFECT_DIRECTIVE} floatingEffect:off`,
        "error: [directives] src/internal/directive-17.ts:1: DisableDirective: has disable directive @effect-diagnostics floatingEffect:off",
        "error: [directives] src/internal/disable-directives.ts:1: DisableDirective: has disable directive oxlint-disable-next-line node/no-sync -- writes must reach stderr in order",
        "error: [directives] src/internal/disable-directives.ts:2: DisableDirective: has disable directive @ts-expect-error",
        "error: [directives] src/internal/disable-directives.ts:3: DisableDirective: has disable directive @ts-ignore",
        "error: [directives] src/internal/disable-directives.ts:4: DisableDirective: has disable directive @ts-nocheck",
        `error: [directives] src/internal/disable-directives.ts:5: DisableDirective: has disable directive ${EFFECT_DIRECTIVE} floatingEffect:off`,
        "error: [directives] src/internal/disable-directives.ts:6: DisableDirective: has disable directive eslint-disable-line",
        "error: [directives] src/internal/next-line-character.ts:1: DisableDirective: has disable directive \u0085oxlint-disable sshkeda/no-comments",
        "error: [directives] src/internal/next-line-character.ts:2: DisableDirective: has disable directive @ts-nocheck",
        String.raw`error: [directives] src/internal/separator.ts:2: DisableDirective: has disable directive note\u2028 * @ts-ignore`,
        "error: [directives] src/internal/separator.ts:5: DisableDirective: has disable directive @ts-expect-error",
        "error: [directives] src/internal/syntax-error.ts:3: SourceFileUnparsable: does not parse: Unexpected token",
        "error: [directives] src/internal/typescript-forms.ts:1: DisableDirective: has disable directive @ts-nocheck",
        "error: [directives] src/internal/typescript-forms.ts:2: DisableDirective: has disable directive @ts-nocheck",
        "error: [directives] src/internal/typescript-forms.ts:3: DisableDirective: has disable directive @TS-NOCHECK",
        "error: [directives] src/internal/typescript-forms.ts:4: DisableDirective: has disable directive @ts-nocheck. Generated file.",
        "error: [directives] src/internal/typescript-forms.ts:5: DisableDirective: has disable directive @ts-nocheckK",
        "error: [directives] src/internal/typescript-forms.ts:6: DisableDirective: has disable directive @ts-ignore",
        "error: [directives] src/internal/typescript-forms.ts:7: DisableDirective: has disable directive @ts-ignore",
        "error: [directives] src/internal/typescript-forms.ts:8: DisableDirective: has disable directive * @ts-ignore",
        "error: [directives] src/internal/typescript-forms.ts:9: DisableDirective: has disable directive @ts-expect-error",
        "error: [directives] src/internal/typescript-forms.ts:10: DisableDirective: has disable directive * @ts-expect-error",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/internal/after-shebang.ts:2:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/after-shebang.ts:5:14: sshkeda(no-loose-literal-constants): const first is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/after-shebang.ts:6:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/after-shebang.ts:7:14: sshkeda(no-loose-literal-constants): const answer is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/after-shebang.ts:7:27: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/blocks.ts:3:1: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/blocks.ts:7:1: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/blocks.ts:8:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/blocks.ts:11:14: sshkeda(no-loose-literal-constants): const answer is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/comment-03.ts:1:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-04.ts:1:27: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-05.ts:1:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-06.ts:1:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-07.ts:1:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-07.ts:2:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-08.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/comment-08.ts:3:5: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-09.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/comment-09.ts:3:5: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-10.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/comment-10.ts:2:3: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-11.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/comment-11.ts:2:50: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-12.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/internal/comment-12.ts:3:5: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/comment-14.ts:2:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/cr.ts:1:14: sshkeda(no-loose-literal-constants): const first is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/cr.ts:4:14: sshkeda(no-loose-literal-constants): const second is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/cr.ts:6:14: sshkeda(no-loose-literal-constants): const third is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/crlf.ts:1:14: sshkeda(no-loose-literal-constants): const first is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/crlf.ts:4:14: sshkeda(no-loose-literal-constants): const second is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/crlf.ts:6:14: sshkeda(no-loose-literal-constants): const third is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/directive-01.ts:2:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.",
        "error: [oxlint] src/internal/disable-directives.ts:7:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:1:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:2:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:3:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:3:3: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/lookalikes.ts:4:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:4:3: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/lookalikes.ts:5:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:6:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:7:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:8:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:9:1: sshkeda(no-comments): comment in code",
        "error: [oxlint] src/internal/lookalikes.ts:11:14: sshkeda(no-loose-literal-constants): const answer is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/next-line-character.ts:1:3: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/next-line-character.ts:2:1: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/next-line-character.ts:3:14: sshkeda(no-loose-literal-constants): const answer is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/separator.ts:1:14: sshkeda(no-loose-literal-constants): const first is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/separator.ts:1:24: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/separator.ts:1:34: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/separator.ts:1:53: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/separator.ts:1:69: sshkeda(no-loose-literal-constants): const second is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/separator.ts:1:80: eslint(no-irregular-whitespace): Unexpected irregular whitespace",
        "error: [oxlint] src/internal/separator.ts:1:118: sshkeda(no-loose-literal-constants): const third is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/internal/syntax-error.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.",
        "error: [oxlint] src/internal/syntax-error.ts:3:25: oxlint: Unexpected token",
        "error: [oxlint] src/internal/typescript-forms.ts:11:14: sshkeda(no-loose-literal-constants): const answer is not in CAPITAL_SNAKE_CASE",
      ],
    });
  }),
});
