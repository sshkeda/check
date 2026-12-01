import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const BOTH = "4.5.2 and 5.0";

const ONLY_5 = "5.0 only";

const NEITHER = "neither";

const NO_EVIDENCE =
  "4.5.2 only: 5.0 learns that a tag is a library error from TypeScript, and no program compiles the file";

const NAME_ALONE =
  "4.5.2 only: 4.5.2 took every tag that ends in Error as a library error by its name alone";

const IN_THE_PROGRAM = "src";

const OUTSIDE_THE_PROGRAM = "test";

const PRINTED_BY_5 = new Set<string>([BOTH, ONLY_5]);

const ROWS = [
  {
    file: "c-alchemy-exact.ts",
    source:
      'import { Data, Effect } from "effect";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const hook =\n  () =>\n  <A, Err, Req>(test: Effect.Effect<A, Err, Req>) =>\n    test.pipe(\n      Effect.tap(() => Effect.fail(new ResourceFailure())),\n      // Phase-2 (GC/destroy) delete failures are aggregated into DestroyError.\n      // @ts-expect-error - catchTag changes the return type\n      Effect.catchTag(["ResourceFailure", "DestroyError"], () => Effect.succeed(true)),\n    ) as Effect.Effect<A, Err, Req>;\n',
    reports: [
      {
        at: "13:66",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-generic-failure-library-tags.ts",
    source:
      'import { Effect } from "effect";\n\nexport const hook =\n  () =>\n  <A, Err, Req>(test: Effect.Effect<A, Err, Req>) =>\n    test.pipe(\n      // @ts-expect-error - catchTag changes the return type\n      Effect.catchTag(["PlatformError", "SchemaError"], () => Effect.succeed(true)),\n    ) as Effect.Effect<A, Err, Req>;\n',
    reports: [
      {
        at: "8:63",
        message:
          "Effect.catchTag answers PlatformError or SchemaError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-library-array-of-one-ts-expect-error.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    // @ts-expect-error - catchTag changes the return type\n    Effect.catchTag(["PlatformError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "10:46",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "c-library-array-of-one.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    Effect.catchTag(["PlatformError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "9:46",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "c-library-array-of-two-ts-expect-error.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    // @ts-expect-error - catchTag changes the return type\n    Effect.catchTag(["PlatformError", "ResourceFailure"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "10:65",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "c-library-array-of-two.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    Effect.catchTag(["PlatformError", "ResourceFailure"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "9:65",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "c-library-one-ts-expect-error.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    // @ts-expect-error - catchTag changes the return type\n    Effect.catchTag("PlatformError", () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "10:44",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "c-library-one.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    Effect.catchTag("PlatformError", () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "9:44",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: BOTH,
        outsideTheProgram: NO_EVIDENCE,
      },
    ],
  },
  {
    file: "c-local-array-of-one-ts-expect-error.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    // @ts-expect-error - catchTag changes the return type\n    Effect.catchTag(["DestroyError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "10:45",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-local-array-of-one.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    Effect.catchTag(["DestroyError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "9:45",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-local-array-of-two-ts-expect-error.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    // @ts-expect-error - catchTag changes the return type\n    Effect.catchTag(["ResourceFailure", "DestroyError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "10:64",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-local-array-of-two.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    Effect.catchTag(["ResourceFailure", "DestroyError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "9:64",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-local-one-ts-expect-error.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    // @ts-expect-error - catchTag changes the return type\n    Effect.catchTag("DestroyError", () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "10:43",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-local-one.ts",
    source:
      'import { Data, Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport class ResourceFailure extends Data.TaggedError("ResourceFailure")<{}> {}\nexport class DestroyError extends Data.TaggedError("DestroyError")<{}> {}\n\nexport const recover = (work: Effect.Effect<number, PlatformError | DestroyError | ResourceFailure>) =>\n  work.pipe(\n    Effect.catchTag("DestroyError", () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "9:43",
        message:
          "Effect.catchTag answers DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
    ],
  },
  {
    file: "c-real-type-error-library-tag.ts",
    source:
      'import { Effect } from "effect";\nimport type { PlatformError } from "effect/PlatformError";\n\nexport const recover = (work: Effect.Effect<number, PlatformError>) =>\n  work.pipe(\n    Effect.map((count) => count + 1),\n    // @ts-expect-error - DestroyError is not a failure of work\n    Effect.catchTag(["PlatformError", "DestroyError"], () => Effect.succeed(true)),\n  );\n',
    reports: [
      {
        at: "8:62",
        message:
          "Effect.catchTag answers PlatformError or DestroyError with the fixed value true and never reads the failure",
        inProgram: NAME_ALONE,
        outsideTheProgram: NAME_ALONE,
      },
      {
        at: "8:62",
        message:
          "Effect.catchTag answers PlatformError with the fixed value true and never reads the failure",
        inProgram: ONLY_5,
        outsideTheProgram: NEITHER,
      },
    ],
  },
] as const;

export const reportsLibraryErrorFallbacksOnlyInTypeCheckedFiles = Task.make({
  name: "no-fixed-fallbacks reports Effect.catchTag with one tag or an array of tags, with or without @ts-expect-error, when TypeScript proves a tag is Effect's error in a file a program compiles, with the lines 4.5.2 prints, and stays silent for a project's own Error tags and outside every program, where 4.5.2 matched the tag by its name alone",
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
      expect(
        diagnostics.filter((line) => line.includes(": sshkeda(no-fixed-fallbacks): ")),
      ).toEqual([
        ...ROWS.flatMap(({ file, reports }) =>
          reports.flatMap(({ at, message, inProgram }) =>
            PRINTED_BY_5.has(inProgram)
              ? [
                  `error: [oxlint] ${IN_THE_PROGRAM}/${file}:${at}: sshkeda(no-fixed-fallbacks): ${message}`,
                ]
              : [],
          ),
        ),
        ...ROWS.flatMap(({ file, reports }) =>
          reports.flatMap(({ at, message, outsideTheProgram }) =>
            PRINTED_BY_5.has(outsideTheProgram)
              ? [
                  `error: [oxlint] ${OUTSIDE_THE_PROGRAM}/${file}:${at}: sshkeda(no-fixed-fallbacks): ${message}`,
                ]
              : [],
          ),
        ),
      ]);
    }),
  ),
});
