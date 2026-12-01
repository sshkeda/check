import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const BOTH = "4.5.2 and 5.0";

const ONLY_5 = "5.0 only";

const NO_EVIDENCE =
  "4.5.2 only: 5.0 learns that Effect runs the callback from TypeScript, and no program compiles the file";

const IN_THE_PROGRAM = "src";

const OUTSIDE_THE_PROGRAM = "test";

const PRINTED_BY_5 = new Set<string>([BOTH, ONLY_5]);

const ROWS = [
  {
    file: "b-gen-named.ts",
    source:
      'import { Effect } from "effect";\n\nconst state = { reads: 0 };\n\nexport const read = Effect.gen(function* () {\n  state.reads += 1;\n  return state.reads;\n});\n',
    reports: [
      {
        at: "3:7",
        message:
          "state is written inside a function passed to Effect.gen, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-gen-namespace.ts",
    source:
      'import * as Effect from "effect/Effect";\n\nconst state = { reads: 0 };\n\nexport const read = Effect.gen(function* () {\n  state.reads += 1;\n  return state.reads;\n});\n',
    reports: [
      {
        at: "3:7",
        message:
          "state is written inside a function passed to Effect.gen, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-suspend-in-option-of-a-plain-call-named.ts",
    source:
      'import { Effect } from "effect";\n\nconst state = { reads: 0 };\n\nconst layer = (options: { read: () => Effect.Effect<number> }) => options;\n\nexport const probe = layer({\n  read: () =>\n    Effect.suspend(() => {\n      state.reads += 1;\n      return Effect.succeed(state.reads);\n    }),\n});\n',
    reports: [
      {
        at: "3:7",
        message:
          "state is written inside a function passed to Effect.suspend, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-suspend-in-option-of-a-plain-call-namespace.ts",
    source:
      'import * as Effect from "effect/Effect";\n\nconst state = { reads: 0 };\n\nconst layer = (options: { read: () => Effect.Effect<number> }) => options;\n\nexport const probe = layer({\n  read: () =>\n    Effect.suspend(() => {\n      state.reads += 1;\n      return Effect.succeed(state.reads);\n    }),\n});\n',
    reports: [
      {
        at: "3:7",
        message:
          "state is written inside a function passed to Effect.suspend, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-suspend-inside-a-function-named.ts",
    source:
      'import { Effect } from "effect";\n\nexport const memoryKeyring = () => {\n  const calls = { generate: 0, unwrap: 0 };\n  return {\n    generate: () =>\n      Effect.suspend(() => {\n        calls.generate++;\n        return Effect.succeed(calls.generate);\n      }),\n  };\n};\n',
    reports: [
      {
        at: "4:9",
        message:
          "calls is written inside a function passed to Effect.suspend, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-suspend-inside-a-function-namespace.ts",
    source:
      'import * as Effect from "effect/Effect";\n\nexport const memoryKeyring = () => {\n  const calls = { generate: 0, unwrap: 0 };\n  return {\n    generate: () =>\n      Effect.suspend(() => {\n        calls.generate++;\n        return Effect.succeed(calls.generate);\n      }),\n  };\n};\n',
    reports: [
      {
        at: "4:9",
        message:
          "calls is written inside a function passed to Effect.suspend, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-suspend-named.ts",
    source:
      'import { Effect } from "effect";\n\nconst state = { reads: 0, mode: "ok" as "ok" | "needs-reauth" };\n\nexport const read = () =>\n  Effect.suspend(() => {\n    state.reads += 1;\n    return state.mode === "ok" ? Effect.succeed("probe") : Effect.fail("dead");\n  });\n',
    reports: [
      {
        at: "3:7",
        message:
          "state is written inside a function passed to Effect.suspend, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-suspend-namespace.ts",
    source:
      'import * as Effect from "effect/Effect";\n\nconst state = { reads: 0, mode: "ok" as "ok" | "needs-reauth" };\n\nexport const read = () =>\n  Effect.suspend(() => {\n    state.reads += 1;\n    return state.mode === "ok" ? Effect.succeed("probe") : Effect.fail("dead");\n  });\n',
    reports: [
      {
        at: "3:7",
        message:
          "state is written inside a function passed to Effect.suspend, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-sync-named.ts",
    source:
      'import { Effect } from "effect";\n\nconst envState = { reads: 0 };\n\nexport const readEnvironment = Effect.sync(() => {\n  envState.reads += 1;\n  return envState.reads;\n});\n',
    reports: [
      {
        at: "3:7",
        message:
          "envState is written inside a function passed to Effect.sync, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "b-sync-namespace.ts",
    source:
      'import * as Effect from "effect/Effect";\n\nconst envState = { reads: 0 };\n\nexport const readEnvironment = Effect.sync(() => {\n  envState.reads += 1;\n  return envState.reads;\n});\n',
    reports: [
      {
        at: "3:7",
        message:
          "envState is written inside a function passed to Effect.sync, which can run it concurrently or later",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
] as const;

export const reportsCapturedWritesOnlyInTypeCheckedFiles = Task.make({
  name: "no-shared-holders reports a const object written inside a callback passed to Effect.suspend, Effect.sync or Effect.gen in a file a TypeScript program compiles, with the lines 4.5.2 prints, and stays silent outside every program, where 4.5.2 matched the callee by its import alone",
  run: Effect.scoped(
    Effect.gen(function* () {
      const project = yield* makeProject(
        STRICT_COMPILER_OPTIONS,
        {
          ".gitignore": "node_modules\n",
          ...Object.fromEntries(
            [IN_THE_PROGRAM, OUTSIDE_THE_PROGRAM].flatMap((place) =>
              ROWS.map(({ file, source }) => [`${place}/${file}`, source]),
            ),
          ),
        },
        "lintConfig({})",
        { include: [`${IN_THE_PROGRAM}/**/*.ts`] },
      );
      const { diagnostics } = yield* checkOutput({
        ...project,
        selectors: ["oxlint", "linted-files-type-checked"],
      });
      expect(
        diagnostics.filter((line) =>
          /^error: \[linted-files-type-checked\] test\/.*: LintedFileOutsideTypeScriptProgram: /u.test(
            line,
          ),
        ),
      ).toEqual(
        ROWS.map(
          ({ file }) =>
            `error: [linted-files-type-checked] ${OUTSIDE_THE_PROGRAM}/${file}: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it`,
        ),
      );
      expect(diagnostics.filter((line) => line.includes(": sshkeda(no-shared-holders): "))).toEqual(
        [
          ...ROWS.flatMap(({ file, reports }) =>
            reports.flatMap(({ at, message, inProgram }) =>
              PRINTED_BY_5.has(inProgram)
                ? [
                    `error: [oxlint] ${IN_THE_PROGRAM}/${file}:${at}: sshkeda(no-shared-holders): ${message}`,
                  ]
                : [],
            ),
          ),
          ...ROWS.flatMap(({ file, reports }) =>
            reports.flatMap(({ at, message, outsideTheProgram }) =>
              PRINTED_BY_5.has(outsideTheProgram)
                ? [
                    `error: [oxlint] ${OUTSIDE_THE_PROGRAM}/${file}:${at}: sshkeda(no-shared-holders): ${message}`,
                  ]
                : [],
            ),
          ),
        ],
      );
    }),
  ),
});
