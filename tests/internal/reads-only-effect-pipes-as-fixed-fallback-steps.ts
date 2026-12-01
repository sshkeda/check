import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const STEPS = 'Effect.option, Effect.map(Option.getOrElse(() => "fixed"))';
const HEAD = 'import { Effect, Option } from "effect";\n';
const FIXED_OPTION =
  'sshkeda(no-fixed-fallbacks): Effect.option answers every failure with the fixed value "fixed" and never reads the failure';
const SECOND_STEP = "(self: Effect.Effect<Option.Option<string>>) => unknown";

const PIPE_HEAD = `${HEAD}
interface Work extends Effect.Effect<string, Error> {
  pipe(
    first: typeof Effect.option,
    second: (self: Effect.Effect<Option.Option<string>>) => unknown,
  ): unknown;
  pipe(...steps: ReadonlyArray<never>): unknown;
}

interface Collector {
  pipe(first: unknown, second: (self: Effect.Effect<Option.Option<string>>) => unknown): unknown;
}

declare const always: Work;
declare const sometimes: Work | undefined;
declare const collector: Collector;
declare const maybeCollector: Collector | undefined;
const KEY = "pipe";

`;
const keyed = (call: string) => `${PIPE_HEAD}export const VALUE = ${call}(${STEPS});\n`;
const unkeyed = (call: string) =>
  `${PIPE_HEAD}export const UNUSED_KEY = KEY;\nexport const VALUE = ${call}(${STEPS});\n`;

const ROWS = [
  {
    row: "effect-pipe-method",
    source: `${HEAD}\nexport const run = (work: Effect.Effect<string, Error>) => work.pipe(${STEPS});\n`,
    reports: [{ at: "3:119", by: "4.5.2 and 5.0" }],
  },
  {
    row: "pipe-function-from-effect",
    source: `import { Effect, Option, pipe } from "effect";\n\nexport const run = (work: Effect.Effect<string, Error>) => pipe(work, ${STEPS});\n`,
    reports: [{ at: "3:120", by: "4.5.2 and 5.0" }],
  },
  {
    row: "function-namespace-pipe",
    source: `import { Effect, Function, Option } from "effect";\n\nexport const run = (work: Effect.Effect<string, Error>) => Function.pipe(work, ${STEPS});\n`,
    reports: [{ at: "3:129", by: "4.5.2 and 5.0" }],
  },
  {
    row: "local-object-pipe-method",
    source: `${HEAD}
const collector = {
  pipe: (first: unknown, second: ${SECOND_STEP}) => ({ first, second }),
};

export const STORED = collector.pipe(${STEPS});
`,
    reports: [{ at: "7:87", by: "4.5.2 only" }],
  },
  {
    row: "local-function-named-pipe",
    source: `${HEAD}
const pipe = (input: string, first: unknown, second: ${SECOND_STEP}) => ({ input, first, second });

export const STORED = pipe("input", ${STEPS});
`,
    reports: [],
  },
  {
    row: "class-pipe-method",
    source: `${HEAD}
class Collector {
  pipe(first: unknown, second: ${SECOND_STEP}) {
    return { first, second };
  }
}

export const STORED = new Collector().pipe(${STEPS});
`,
    reports: [{ at: "9:93", by: "4.5.2 only" }],
  },
  {
    row: "effect-interface-with-own-pipe",
    source: `${HEAD}
interface Work extends Effect.Effect<string, Error> {
  pipe(
    first: typeof Effect.option,
    second: (self: Effect.Effect<Option.Option<string>>) => unknown,
  ): unknown;
  pipe(...steps: ReadonlyArray<never>): unknown;
}

declare const work: Work;

export const STORED = work.pipe(${STEPS});
`,
    reports: [{ at: "13:82", by: "4.5.2 and 5.0" }],
  },
  {
    row: "pipeable-class-not-an-effect",
    source: `import { Effect, Option, Pipeable } from "effect";

class Collector implements Pipeable.Pipeable {
  pipe(first: typeof Effect.option, second: ${SECOND_STEP}): unknown;
  pipe(...steps: ReadonlyArray<any>): any;
  pipe(): unknown {
    return Pipeable.pipeArguments(this, arguments);
  }
}

export const STORED = new Collector().pipe(${STEPS});
`,
    reports: [{ at: "11:93", by: "4.5.2 only" }],
  },
  {
    row: "untyped-receiver-pipe-method",
    source: `${HEAD}\n// @ts-expect-error the receiver is untyped\nexport const run = (work) => work.pipe(${STEPS});\n`,
    reports: [{ at: "4:89", by: "4.5.2 and 5.0" }],
  },
  {
    row: "effect-optional-dot",
    source: unkeyed("sometimes?.pipe"),
    reports: [{ at: "22:87", by: "4.5.2 and 5.0" }],
  },
  {
    row: "effect-non-null-dot",
    source: unkeyed("sometimes!.pipe"),
    reports: [{ at: "22:87", by: "4.5.2 and 5.0" }],
  },
  {
    row: "effect-optional-bracket",
    source: unkeyed('sometimes?.["pipe"]'),
    reports: [{ at: "22:91", by: "4.5.2 and 5.0" }],
  },
  {
    row: "effect-const-key",
    source: keyed("always[KEY]"),
    reports: [],
  },
  {
    row: "local-interface-dot",
    source: unkeyed("collector.pipe"),
    reports: [{ at: "22:86", by: "4.5.2 only" }],
  },
  {
    row: "local-bracket",
    source: unkeyed('collector["pipe"]'),
    reports: [{ at: "22:89", by: "4.5.2 only" }],
  },
  {
    row: "local-template",
    source: unkeyed("collector[`pipe`]"),
    reports: [{ at: "22:89", by: "4.5.2 only" }],
  },
  {
    row: "local-optional-bracket",
    source: unkeyed('maybeCollector?.["pipe"]'),
    reports: [{ at: "22:96", by: "4.5.2 only" }],
  },
  {
    row: "local-const-key",
    source: keyed("collector[KEY]"),
    reports: [],
  },
] as const;

export const readsOnlyEffectPipesAsFixedFallbackSteps = Task.make({
  name: "no-fixed-fallbacks reads the arguments of a pipe call as steps applied to an effect only when the pipe is Effect's pipe function, a pipe method declared by Effect or called on an Effect, also through an optional or non-null member access, or a pipe method TypeScript cannot resolve, so a local object or class with a pipe method is not read as Effect's pipe, whether named by a dot or a string or template key, and every fixture type-checks",
  run: Effect.scoped(
    Effect.gen(function* () {
      const project = yield* makeProject(
        { ...STRICT_COMPILER_OPTIONS, target: "ES2024" },
        Object.fromEntries(ROWS.map(({ row, source }) => [`src/${row}.ts`, source])),
        "lintConfig({})",
        { include: ["src/**/*.ts"] },
      );
      const { diagnostics } = yield* checkOutput({
        ...project,
        selectors: ["oxlint", "type-check"],
      });
      const expected = ROWS.flatMap(({ row, reports }) =>
        reports.flatMap(({ at, by }) =>
          by === "4.5.2 only" ? [] : [`error: [oxlint] src/${row}.ts:${at}: ${FIXED_OPTION}`],
        ),
      );
      const reported = diagnostics.filter((line) => line.includes("sshkeda(no-fixed-fallbacks)"));
      const typeErrors = diagnostics.filter((line) => line.startsWith("error: [type-check]"));
      expect({ reported, typeErrors }).toEqual({ reported: expected.toSorted(), typeErrors: [] });
    }),
  ),
});
