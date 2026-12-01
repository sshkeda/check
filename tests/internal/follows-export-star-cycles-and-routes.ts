import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { linesReportedByFive } from "../shared/copy-table.ts";

const leafWithHelper = (label: string) =>
  `export const helper = (value: string) => \`${label}: \${value}\`;\n`;

const callerOf = (request: string, label: string) =>
  `import { helper } from "${request}";\n\nexport const run = (value: string) => helper(\`${label} \${value}\`);\n`;

const namespaceCallerOf = (request: string, label: string) =>
  `import * as tool from "${request}";\n\nexport const run = (value: string) => tool.helper(\`${label} \${value}\`);\n`;

const readerOf = (request: string, label: string) =>
  `import { base } from "${request}";\n\nexport function readBase() {\n  return \`${label} \${base}\`;\n}\n`;

const CASES = [
  {
    files: {
      "src/cycle-of-two/a.ts": 'export * from "./b.ts";\nexport * from "./leaf.ts";\n',
      "src/cycle-of-two/b.ts": 'export * from "./a.ts";\n',
      "src/cycle-of-two/leaf.ts": leafWithHelper("t11"),
      "src/cycle-of-two/one.ts": callerOf("./a.ts", "t21"),
      "src/cycle-of-two/two.ts": callerOf("./leaf.ts", "t21"),
    },
    reports: [
      {
        line: "src/cycle-of-two/one.ts:3: DuplicateFunction: run has an exact copy in src/cycle-of-two/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/cycle-of-three/a.ts": 'export * from "./b.ts";\nexport * from "./leaf.ts";\n',
      "src/cycle-of-three/b.ts": 'export * from "./c.ts";\n',
      "src/cycle-of-three/c.ts": 'export * from "./a.ts";\n',
      "src/cycle-of-three/leaf.ts": leafWithHelper("t12"),
      "src/cycle-of-three/one.ts": callerOf("./b.ts", "t22"),
      "src/cycle-of-three/two.ts": callerOf("./leaf.ts", "t22"),
    },
    reports: [
      {
        line: "src/cycle-of-three/one.ts:3: DuplicateFunction: run has an exact copy in src/cycle-of-three/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/cycle-with-direct-export/a.ts":
        'export * from "./b.ts";\nexport { helper } from "./leaf.ts";\n',
      "src/cycle-with-direct-export/b.ts": 'export * from "./a.ts";\n',
      "src/cycle-with-direct-export/leaf.ts": leafWithHelper("t13"),
      "src/cycle-with-direct-export/one.ts": callerOf("./b.ts", "t23"),
      "src/cycle-with-direct-export/two.ts": callerOf("./leaf.ts", "t23"),
    },
    reports: [
      {
        line: "src/cycle-with-direct-export/one.ts:3: DuplicateFunction: run has an exact copy in src/cycle-with-direct-export/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/cycle-without-the-name/a.ts": 'export * from "./b.ts";\nexport const other = 1;\n',
      "src/cycle-without-the-name/b.ts": 'export * from "./a.ts";\n',
      "src/cycle-without-the-name/one.ts": callerOf("./a.ts", "t24"),
      "src/cycle-without-the-name/nested/two.ts": callerOf("../a.ts", "t24"),
    },
    reports: [
      {
        line: "src/cycle-without-the-name/nested/two.ts:3: DuplicateFunction: run has an exact copy in src/cycle-without-the-name/one.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/cycle-namespace-import/a.ts": 'export * from "./b.ts";\nexport * from "./leaf.ts";\n',
      "src/cycle-namespace-import/b.ts": 'export * from "./a.ts";\n',
      "src/cycle-namespace-import/leaf.ts": leafWithHelper("t15"),
      "src/cycle-namespace-import/one.ts": namespaceCallerOf("./a.ts", "t25"),
      "src/cycle-namespace-import/two.ts": namespaceCallerOf("./leaf.ts", "t25"),
    },
    reports: [
      {
        line: "src/cycle-namespace-import/one.ts:3: DuplicateFunction: run has an exact copy in src/cycle-namespace-import/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/self-re-export/a.ts": 'export * from "./a.ts";\nexport * from "./leaf.ts";\n',
      "src/self-re-export/leaf.ts": leafWithHelper("t16"),
      "src/self-re-export/one.ts": callerOf("./a.ts", "t26"),
      "src/self-re-export/two.ts": callerOf("./leaf.ts", "t26"),
    },
    reports: [
      {
        line: "src/self-re-export/one.ts:3: DuplicateFunction: run has an exact copy in src/self-re-export/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/two-routes-one-binding/leaf.ts": "export const base = Math.ceil(1.5);\n",
      "src/two-routes-one-binding/left.ts": 'export { base } from "./leaf.ts";\n',
      "src/two-routes-one-binding/right.ts": 'export { base } from "./leaf.ts";\n',
      "src/two-routes-one-binding/barrel.ts":
        'export * from "./left.ts";\nexport * from "./right.ts";\n',
      "src/two-routes-one-binding/one.ts": readerOf("./leaf.ts", "t27"),
      "src/two-routes-one-binding/two.ts": readerOf("./barrel.ts", "t27"),
    },
    reports: [
      {
        line: "src/two-routes-one-binding/one.ts:3: DuplicateFunction: readBase has an exact copy in src/two-routes-one-binding/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/diamond-of-stars/leaf.ts": leafWithHelper("t18"),
      "src/diamond-of-stars/left.ts": 'export * from "./leaf.ts";\n',
      "src/diamond-of-stars/right.ts": 'export * from "./leaf.ts";\n',
      "src/diamond-of-stars/barrel.ts": 'export * from "./left.ts";\nexport * from "./right.ts";\n',
      "src/diamond-of-stars/one.ts": callerOf("./leaf.ts", "t28"),
      "src/diamond-of-stars/two.ts": callerOf("./barrel.ts", "t28"),
    },
    reports: [
      {
        line: "src/diamond-of-stars/one.ts:3: DuplicateFunction: run has an exact copy in src/diamond-of-stars/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/two-routes-two-bindings/first.ts": "export const base = Math.ceil(1.5);\n",
      "src/two-routes-two-bindings/second.ts": "export const base = Math.floor(1.5);\n",
      "src/two-routes-two-bindings/left.ts": 'export { base } from "./first.ts";\n',
      "src/two-routes-two-bindings/right.ts": 'export { base } from "./second.ts";\n',
      "src/two-routes-two-bindings/barrel.ts":
        'export * from "./left.ts";\nexport * from "./right.ts";\n',
      "src/two-routes-two-bindings/one.ts": readerOf("./first.ts", "t29"),
      "src/two-routes-two-bindings/two.ts": readerOf("./barrel.ts", "t29"),
    },
    reports: [
      {
        line: "src/two-routes-two-bindings/one.ts:3: DuplicateFunction: readBase has an exact copy in src/two-routes-two-bindings/two.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
] as const;

export const followsExportStarCyclesAndRoutes = Task.make({
  name: "duplicate-functions follows export * through cycles of two and three files, a self re-export and a namespace import without overflowing the stack, and merges two routes through a barrel that end at one binding",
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
