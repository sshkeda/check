import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const CORRECTNESS_SAMPLES = {
  "eslint(no-prototype-builtins)":
    "export const hasKey = (record: object, key: string) => record.hasOwnProperty(key);",
  "eslint(no-self-compare)": "export const isEqual = (digest: string) => digest === digest;",
  "eslint(no-unexpected-multiline)":
    "const letters = ['a', 'b'];\nexport const first = letters\n[0];",
  "eslint(preserve-caught-error)":
    'export const read = (work: () => void) => { try { work(); } catch (cause) { throw new Error("Read failed"); } };',
  "oxc(misrefactored-assign-op)":
    "export const add = (totals: { bytes: number }, chunkSize: number) => { totals.bytes += totals.bytes + chunkSize; };",
} as const;

export const correctnessRulesReportTheirOwnViolations = Task.make({
  name: "the five new Oxlint rules report invalid operations",
  run: Effect.gen(function* () {
    const cases = Object.entries(CORRECTNESS_SAMPLES).map(([rule, code], index) => ({
      rule,
      code,
      filename: `src/sample-${index}.ts`,
    }));
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: Object.fromEntries(cases.map(({ filename, code }) => [filename, code])),
    });
    expect(
      cases.map(({ rule, filename }) =>
        output.diagnostics.some(
          (line) => line.includes(`[oxlint] ${filename}:`) && line.includes(`${rule}:`),
        ),
      ),
    ).toEqual(cases.map(() => true));
  }),
});

const SAMPLES = {
  "method-without-this": 'export class Greeter {\n  public greet() {\n    return "hi";\n  }\n}',
  "override-without-this":
    'class Named {\n  public name() {\n    return String(this);\n  }\n}\nexport class Guest extends Named {\n  public override name() {\n    return "guest";\n  }\n}',
  "separate-type-import":
    'import type { Schema } from "effect";\nimport { Effect } from "effect";\n\nexport const USED: [typeof Effect, Schema.Top] | undefined = undefined;',
  "duplicate-value-import":
    'import { Effect } from "effect";\nimport { Schema } from "effect";\n\nexport const USED = [Effect, Schema];',
  "inline-type-import":
    'import { Effect, type Schema } from "effect";\n\nexport const USED: [typeof Effect, Schema.Top] | undefined = undefined;',
  "used-before-defined": 'export const greet = () => greeting;\nconst greeting = "hi";',
  "void-promise": "export const start = (work: () => Promise<string>) => {\n  void work();\n};",
  "void-value": "export const start = (work: () => string) => {\n  void work();\n};",
  "void-expression": "export const NOTHING = void 0;",
  "empty-private-constructor": "export class Only {\n  private constructor() {}\n}",
  "empty-function": "export const ignore = () => {};",
  "void-parameter": "export const settle = (value: void) => value;",
  "type-index":
    "export const run = (first: string, second: string, third: number) => [first, second, third];\nexport const THIRD: Parameters<typeof run>[2] = 0;",
  "magic-number": "export const double = (count: number) => 2 * count;",
  "define-native-property": 'Object.defineProperty(Array.prototype, "last", { value: 1 });',
  "assign-native-property": "Object.assign(Array.prototype, { last: 1 });",
  "reflect-native-property": 'Reflect.defineProperty(Array.prototype, "last", { value: 1 });',
  "aliased-native-prototype":
    "const shared = Array.prototype;\nObject.assign(shared, { last: 1 });",
  "owned-prototype":
    "class Box {}\nObject.assign(Box.prototype, { last: 1 });\nexport const BOX = new Box();",
} as const;

export const pickedOptionsDecideWhatIsReported = Task.make({
  name: "check applies the selected lint rules and their exceptions to each sample",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: Object.fromEntries(
        Object.entries(SAMPLES).map(([name, code]) => [`src/${name}.ts`, `${code}\n`]),
      ),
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
        "error: [oxlint] src/aliased-native-prototype.ts:2:1: sshkeda(no-native-prototype-writes): the Array prototype is changed",
        "error: [oxlint] src/assign-native-property.ts:1:1: sshkeda(no-native-prototype-writes): the Array prototype is changed",
        "error: [oxlint] src/define-native-property.ts:1:1: sshkeda(no-native-prototype-writes): the Array prototype is changed",
        "error: [oxlint] src/duplicate-value-import.ts:1:24: import(no-duplicates): Module 'effect' is imported more than once in this file",
        "error: [oxlint] src/duplicate-value-import.ts:2:24: eslint(no-duplicate-imports): 'effect' import is duplicated",
        "error: [oxlint] src/duplicate-value-import.ts:4:22: sshkeda(no-namespace-aliases): Effect is used without naming a member, so the bans on its members can't see which one runs",
        "error: [oxlint] src/duplicate-value-import.ts:4:30: sshkeda(no-namespace-aliases): Schema is used without naming a member, so the bans on its members can't see which one runs",
        "error: [oxlint] src/empty-function.ts:1:29: eslint(no-empty-function): Unexpected empty function `ignore`",
        "error: [oxlint] src/empty-private-constructor.ts:1:14: typescript(no-extraneous-class): Unexpected class with only a constructor.",
        "error: [oxlint] src/inline-type-import.ts:1:1: typescript(consistent-type-imports): Imports Effect are only used as type.",
        "error: [oxlint] src/inline-type-import.ts:1:18: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.",
        "error: [oxlint] src/magic-number.ts:1:42: eslint(no-magic-numbers): No magic number: 2",
        "error: [oxlint] src/method-without-this.ts:2:10: eslint(class-methods-use-this): Expected method `greet` to have this.",
        "error: [oxlint] src/override-without-this.ts:3:19: typescript(no-base-to-string): 'this' will use Object's default stringification format ('[object Object]') when stringified.",
        "error: [oxlint] src/owned-prototype.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.",
        "error: [oxlint] src/reflect-native-property.ts:1:1: sshkeda(no-native-prototype-writes): the Array prototype is changed",
        "error: [oxlint] src/separate-type-import.ts:2:1: typescript(consistent-type-imports): All imports in the declaration are only used as types. Use `import type`.",
        "error: [oxlint] src/used-before-defined.ts:1:28: eslint(no-use-before-define): 'greeting' was used before it was defined.",
        "error: [oxlint] src/used-before-defined.ts:2:7: sshkeda(no-loose-literal-constants): const greeting is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] src/void-expression.ts:1:24: eslint(no-void): Unexpected `void` operator",
        "error: [oxlint] src/void-promise.ts:2:8: typescript(no-floating-promises): Promises must be awaited, add await operator.",
      ],
    });
  }),
});
