import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { lintConfigSource, makeProject } from "../shared/checked-project.ts";

const scopesFixture = (outer: string) =>
  [
    "type X = number;",
    "export const LIMIT = 1;",
    `export function ${outer}(x: number, X: string) {`,
    "  const shadowed = () => { const id = (x: number) => x; return id(x); };",
    "  if (LIMIT) { var hoisted = 1; }",
    "  const readsHoisted = () => hoisted;",
    "  const typed = (value: X) => value;",
    "  const selfNamed = () => class X { static self() { return X; } };",
    "  const usesArguments = () => arguments.length;",
    "  enum Local { A }",
    "  const readsEnum = () => Local.A;",
    "  const named = () => { enum Inner { x } return Inner.x; };",
    "  const accessorName = () => class { accessor x = 1; };",
    "  const ownThis = function () { return this; };",
    "  const capturesThis = () => this;",
    "  switch (x) { case 1: const s = 1; break; default: { const inSwitch = () => s; } }",
    "  return [shadowed, readsHoisted, typed, selfNamed, usesArguments, readsEnum, named, accessorName, ownThis, capturesThis];",
    "}",
    "",
  ].join("\n");
const tagsFixture = (outer: string) =>
  [
    `export function ${outer}(Component: () => null, div: string) {`,
    "  const render = () => <Component />;",
    "  const plain = () => <div />;",
    "  const custom = () => <my-el />;",
    "  return [render, plain, custom, div];",
    "}",
    "",
  ].join("\n");

export const checkReportsExactNamedFunctionCopies = Task.make({
  name: "check lists exact function copies once across file types and resolves each captured name in its own scope",
  run: Effect.gen(function* () {
    const outer =
      "export const walk = (nodes: number[]) => {\n  const visit = (node: number) => node * 2;\n  return nodes.map(visit);\n};\n";
    const closures = [
      "export const first = (members: string[], owner: string) => {",
      "  const ownedBy = (name: string) => members.includes(name);",
      "  const named = (name: string) => { const owner = name; return owner.length; };",
      "  const counted = (node: { owner: string }) => node.owner.length;",
      "  const walk = (depth: number): number => (depth > 0 ? walk(depth - 1) : LIMIT);",
      "  return [ownedBy(owner), named(owner), counted({ owner }), walk(1)];",
      "};",
      "",
    ].join("\n");
    const outerWithIndependentCopy = outer
      .replace("walk", "traverse")
      .replaceAll("visit", "inspect");
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        "scripts/build.ts":
          'const git = (args: string[]) => run("git", args);\nexport const build = () => git([]);\n',
        "scripts/release.ts":
          'const git = (args: string[]) =>\n  run(\n    "git", // the program\n    args,\n  );\nexport const release = () => git(["tag"]);\n',
        "src/internal/a.ts": "\n\nexport function sinceOf(day: number) {\n  return day - 1;\n}\n",
        "src/internal/b.ts": "export function sinceOf(day: number) { return day - 1; }\n",
        "tests/shared/c.ts":
          'const git = function (args: string[]) { return run("git", args); };\n',
        "tests/shared/d.ts":
          'export const run = (program: string, args: string[]) => [program, ...args];\nconst git = (args: string[]) => run("git", args);\n',
        "scripts/a.ts": "export const read = () => 1;\nexport const wrapped = (() => 2);\n",
        "scripts/b.js": "export const read = () => 1;\n",
        "scripts/c.mjs": "export const wrapped = (() => 2);\n",
        "src/internal/only-exact/a.ts": [
          "export const first = (value: number) => value + 1;",
          "export const other = (value: number) => value + 2;",
          'export const quoted = () => "text";',
          "export const declared = (value: number) => value;",
          "export const handlers = { handle: (value: number) => value * 2 };",
          "export class Store { read(value: number) { return value * 3; } }",
          "export const doubled = [1].map((value) => value * 4);",
          "export declare function overloaded(value: number): number;",
          "",
        ].join("\n"),
        "src/internal/only-exact/b.ts": [
          "export const second = (value: number) => value + 1;",
          "export const other = (value: number) => value + 3;",
          "export const quoted = () => 'text';",
          "export function declared(value: number) { return value; }",
          "export const handlers = { handle: (value: number) => value * 2 };",
          "export class Store { read(value: number) { return value * 3; } }",
          "export const doubled = [1].map((value) => value * 4);",
          "export declare function overloaded(value: number): number;",
          "",
        ].join("\n"),
        "src/internal/outer/a.ts": outer,
        "src/internal/outer/b.ts": outer,
        "src/internal/independent/a.ts": outerWithIndependentCopy,
        "src/internal/independent/b.ts": outerWithIndependentCopy,
        "src/internal/independent/c.ts": "export const inspect = (node: number) => node * 2;\n",
        "tests/internal/closures/a.ts": `const LIMIT = 1;\n${closures}`,
        "tests/internal/closures/b.ts": `const LIMIT = 1;\n${closures.replace("first", "second")}`,
        "src/internal/server.ts":
          "let context: string | undefined;\nexport const getContext = () => context;\n",
        "src/internal/client.ts":
          "let context: number | undefined;\nexport const getContext = () => context;\n",
        "src/internal/first.ts":
          'import { shared } from "./common.ts";\nexport const read = () => shared;\n',
        "src/internal/second.ts":
          'import { value as shared } from "./common.ts";\nexport const read = () => shared;\n',
        "src/internal/nested/third.ts":
          'import { shared } from "../common.ts";\nexport const read = () => shared;\n',
        "tests/internal/scopes/a.ts": scopesFixture("outerA"),
        "tests/internal/scopes/b.ts": scopesFixture("outerB"),
        "tests/internal/scopes/c.tsx": tagsFixture("outerC"),
        "tests/internal/scopes/d.tsx": tagsFixture("outerD"),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [duplicate-functions] scripts/a.ts:1: DuplicateFunction: read has an exact copy in scripts/b.js:1",
        "error: [duplicate-functions] scripts/a.ts:2: DuplicateFunction: wrapped has an exact copy in scripts/c.mjs:1",
        "error: [duplicate-functions] scripts/build.ts:1: DuplicateFunction: git has an exact copy in scripts/release.ts:1",
        "error: [duplicate-functions] src/internal/a.ts:3: DuplicateFunction: sinceOf has an exact copy in src/internal/b.ts:1",
        "error: [duplicate-functions] src/internal/first.ts:2: DuplicateFunction: read has an exact copy in src/internal/nested/third.ts:2",
        "error: [duplicate-functions] src/internal/independent/a.ts:1: DuplicateFunction: traverse has an exact copy in src/internal/independent/b.ts:1",
        "error: [duplicate-functions] src/internal/independent/a.ts:2: DuplicateFunction: inspect has exact copies in src/internal/independent/b.ts:2 and src/internal/independent/c.ts:1",
        "error: [duplicate-functions] src/internal/outer/a.ts:1: DuplicateFunction: walk has an exact copy in src/internal/outer/b.ts:1",
        "error: [duplicate-functions] tests/internal/closures/a.ts:4: DuplicateFunction: named has an exact copy in tests/internal/closures/b.ts:4",
        "error: [duplicate-functions] tests/internal/closures/a.ts:5: DuplicateFunction: counted has an exact copy in tests/internal/closures/b.ts:5",
        "error: [duplicate-functions] tests/internal/closures/a.ts:6: DuplicateFunction: walk has an exact copy in tests/internal/closures/b.ts:6",
        "error: [duplicate-functions] tests/internal/scopes/a.ts:4: DuplicateFunction: id has an exact copy in tests/internal/scopes/b.ts:4",
        "error: [duplicate-functions] tests/internal/scopes/a.ts:7: DuplicateFunction: typed has an exact copy in tests/internal/scopes/b.ts:7",
        "error: [duplicate-functions] tests/internal/scopes/a.ts:8: DuplicateFunction: selfNamed has an exact copy in tests/internal/scopes/b.ts:8",
        "error: [duplicate-functions] tests/internal/scopes/a.ts:12: DuplicateFunction: named has an exact copy in tests/internal/scopes/b.ts:12",
        "error: [duplicate-functions] tests/internal/scopes/a.ts:13: DuplicateFunction: accessorName has an exact copy in tests/internal/scopes/b.ts:13",
        "error: [duplicate-functions] tests/internal/scopes/a.ts:14: DuplicateFunction: ownThis has an exact copy in tests/internal/scopes/b.ts:14",
        "error: [duplicate-functions] tests/internal/scopes/c.tsx:3: DuplicateFunction: plain has an exact copy in tests/internal/scopes/d.tsx:3",
        "error: [duplicate-functions] tests/internal/scopes/c.tsx:4: DuplicateFunction: custom has an exact copy in tests/internal/scopes/d.tsx:4",
      ],
    });
  }),
});

export const checkListsOnlyOwnedScriptCopies = Task.make({
  name: "check reads tracked and untracked scripts, skips ignored and generated files and reports nested copies with project-relative paths",
  run: Effect.gen(function* () {
    const copied = "export const sinceOf = (day: number) => day - 1;\n";
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "ignored/\nnode_modules/\n",
      "src/index.ts": "export {};\n",
      "src/internal/a.ts": copied,
      "scripts/b.ts": copied,
      "src/internal/generated.ts": copied,
      "ignored/c.ts": copied,
      "oxlint.config.ts": lintConfigSource(
        '{ "src/internal/generated.ts": { permissions: ["isGeneratedByATool"] } }',
      ),
      "packages/lib/package.json": { name: "nested" },
      "packages/lib/oxlint.config.ts": lintConfigSource("{}"),
      "packages/lib/scripts/b.ts": copied,
      "packages/lib/src/internal/a.ts": copied,
    });
    yield* Task.exec("git", ["add", "--", "scripts/b.ts"], { cwd: project.directory });
    const output = yield* checkOutput({ ...project, selectors: ["duplicate-functions"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [duplicate-functions] scripts/b.ts:1: DuplicateFunction: sinceOf has an exact copy in src/internal/a.ts:1",
        "error: [duplicate-functions] packages/lib/scripts/b.ts:1: DuplicateFunction: sinceOf has an exact copy in packages/lib/src/internal/a.ts:1",
      ],
    });
  }).pipe(Effect.scoped),
});
