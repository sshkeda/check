import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { linesReportedByFive } from "../shared/copy-table.ts";

const resolverWith = (binding: string, call: string) =>
  `import path from "node:path";\n\n${binding}\n\nexport const resolveChild = (dir: string) => ${call};\n`;

const PATTERNS = [
  {
    pattern: "object",
    first: "const { join } = path;",
    second: "const { join } = path.posix;",
    call: 'join(dir, "{label}")',
  },
  {
    pattern: "renamed",
    first: "const { resolve: join } = path;",
    second: "const { relative: join } = path;",
    call: 'join(dir, "{label}")',
  },
  {
    pattern: "default",
    first: "const { join = path.resolve } = path;",
    second: "const { join = path.relative } = path;",
    call: 'join(dir, "{label}")',
  },
  {
    pattern: "array",
    first: "const [join] = [path.join, path.resolve];",
    second: "const [, join] = [path.join, path.resolve];",
    call: 'join(dir, "{label}")',
  },
  {
    pattern: "nested",
    first: "const { posix: { join } } = path;",
    second: "const { win32: { join } } = path;",
    call: 'join(dir, "{label}")',
  },
  {
    pattern: "array-rest",
    first: "const [, ...rest] = [path.join, path.resolve];",
    second: "const [, , ...rest] = [path.join, path.resolve, path.relative];",
    call: 'rest.map((pick) => pick(dir, "{label}"))',
  },
  {
    pattern: "object-rest",
    first: "const { sep, ...rest } = path;",
    second: "const { delimiter, ...rest } = path;",
    call: 'rest.join(dir, "{label}")',
  },
] as const;

const copyLine = (row: string) =>
  `src/${row}/x.ts:5: DuplicateFunction: resolveChild has an exact copy in src/${row}/y.ts:5`;

const CASES = [
  ...PATTERNS.flatMap(({ pattern, first, second, call }) => [
    {
      files: {
        [`src/${pattern}-identical/x.ts`]: resolverWith(first, call.replace("{label}", "same")),
        [`src/${pattern}-identical/y.ts`]: resolverWith(first, call.replace("{label}", "same")),
      },
      reports: [{ line: copyLine(`${pattern}-identical`), reportedBy: "4.5.2 and 5.0" }],
    },
    {
      files: {
        [`src/${pattern}-different/x.ts`]: resolverWith(first, call.replace("{label}", "other")),
        [`src/${pattern}-different/y.ts`]: resolverWith(second, call.replace("{label}", "other")),
      },
      reports: [
        {
          line: copyLine(`${pattern}-different`),
          reportedBy: "4.5.2 only",
        },
      ],
    },
  ]),
  {
    files: {
      "src/sibling-order/x.ts": resolverWith(
        "const { join, sep } = path;",
        'join(dir, "sibling", sep)',
      ),
      "src/sibling-order/y.ts": resolverWith(
        "const { sep, join } = path;",
        'join(dir, "sibling", sep)',
      ),
    },
    reports: [{ line: copyLine("sibling-order"), reportedBy: "4.5.2 and 5.0" }],
  },
];

export const followsDestructuredModuleBindings = Task.make({
  name: "duplicate-functions follows a module-level destructured const into its initializer and its place in the pattern, so two files with the same object, renamed, default, array, nested or rest pattern are copies and two whose patterns or initializers differ are not",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: Object.fromEntries(CASES.flatMap(({ files }) => Object.entries(files))),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: linesReportedByFive(CASES)
        .toSorted((first, second) => Number(first > second) - Number(first < second))
        .map((line) => `error: [duplicate-functions] ${line}`),
    });
  }),
});
