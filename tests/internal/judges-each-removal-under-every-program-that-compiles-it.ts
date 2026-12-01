import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";

const BASE_OPTIONS = {
  strict: true,
  module: "Preserve",
  moduleResolution: "Bundler",
  target: "ES2024",
  skipLibCheck: true,
  types: ["bun"],
  ...STRICT_COMPILER_OPTIONS,
} as const;

const configOf = (
  row: string,
  name: string,
  include: readonly string[],
  extra: Readonly<Record<string, Schema.Json>> = {},
) => ({
  path: `cases/${row}/tsconfig.${name}.json`,
  config: {
    compilerOptions: {
      ...BASE_OPTIONS,
      composite: true,
      declaration: true,
      emitDeclarationOnly: true,
      outDir: `../../out/${row}/${name}`,
      tsBuildInfoFile: `../../out/${row}/${name}.tsbuildinfo`,
      ...extra,
    },
    include,
  },
});

const ISOLATED = { isolatedDeclarations: true } as const;
const EVERY_FILE = ["**/*.ts"] as const;
const TOTAL = "export const total: number = [1, 2, 3].length;\n";
const LOCAL =
  "const local: number = [1, 2, 3].length;\nexport const doubled = (): number => local * 2;\n";
const READS_VALUE =
  'import { value } from "#value";\nconst local: number | undefined = value;\nexport const read = (): number => local ?? 0;\n';
const TYPE_OF_VALUE =
  'import { value } from "#value";\nconst local: typeof value = value;\nexport const read = (): number => local ?? 0;\n';
const OLD_ERROR =
  'declare const takesNumber: (value: number) => void;\ntakesNumber("x" as "x" | "y");\nconst local: number = [1, 2, 3].length;\nexport const doubled = (): number => local * 2;\n';
const MAYBE = { paths: { "#value": ["./maybe.ts"] } } as const;
const SURE = { paths: { "#value": ["./sure.ts"] } } as const;
const VALUE_FILES = {
  "maybe.ts": "export const value = [1].find((item) => item > 0);\n",
  "sure.ts": "export const value = [1].length;\n",
} as const;

const ROWS = [
  {
    row: "plain-first",
    configs: [
      configOf("plain-first", "app", EVERY_FILE),
      configOf("plain-first", "types", EVERY_FILE, ISOLATED),
    ],
    files: { "shared.ts": TOTAL },
    reports: [
      {
        line: "shared.ts:1:21: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    row: "isolated-first",
    configs: [
      configOf("isolated-first", "types", EVERY_FILE, ISOLATED),
      configOf("isolated-first", "app", EVERY_FILE),
    ],
    files: { "shared.ts": TOTAL },
    reports: [],
  },
  {
    row: "isolated-in-both",
    configs: [
      configOf("isolated-in-both", "app", EVERY_FILE, ISOLATED),
      configOf("isolated-in-both", "types", EVERY_FILE, ISOLATED),
    ],
    files: { "shared.ts": TOTAL },
    reports: [],
  },
  {
    row: "isolated-in-neither",
    configs: [
      configOf("isolated-in-neither", "app", EVERY_FILE),
      configOf("isolated-in-neither", "types", EVERY_FILE),
    ],
    files: { "shared.ts": TOTAL },
    reports: [
      {
        line: "shared.ts:1:21: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "one-program-each",
    configs: [
      configOf("one-program-each", "app", ["app/**/*.ts"]),
      configOf("one-program-each", "types", ["types/**/*.ts"], ISOLATED),
    ],
    files: { "app/total.ts": TOTAL, "types/total.ts": TOTAL },
    reports: [
      {
        line: "app/total.ts:1:21: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "removable-in-both",
    configs: [
      configOf("removable-in-both", "app", EVERY_FILE),
      configOf("removable-in-both", "types", EVERY_FILE, ISOLATED),
    ],
    files: { "shared.ts": LOCAL },
    reports: [
      {
        line: "shared.ts:1:14: inferrable-annotations InferrableTypeAnnotation: local has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "paths-maybe-first",
    configs: [
      configOf("paths-maybe-first", "maybe", EVERY_FILE, MAYBE),
      configOf("paths-maybe-first", "sure", EVERY_FILE, SURE),
    ],
    files: { "shared.ts": READS_VALUE, ...VALUE_FILES },
    reports: [
      {
        line: "shared.ts:2:14: inferrable-annotations InferrableTypeAnnotation: local has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    row: "paths-sure-first",
    configs: [
      configOf("paths-sure-first", "sure", EVERY_FILE, SURE),
      configOf("paths-sure-first", "maybe", EVERY_FILE, MAYBE),
    ],
    files: { "shared.ts": READS_VALUE, ...VALUE_FILES },
    reports: [],
  },
  {
    row: "type-of-maybe-first",
    configs: [
      configOf("type-of-maybe-first", "maybe", EVERY_FILE, MAYBE),
      configOf("type-of-maybe-first", "sure", EVERY_FILE, SURE),
    ],
    files: { "shared.ts": TYPE_OF_VALUE, ...VALUE_FILES },
    reports: [
      {
        line: "shared.ts:2:14: inferrable-annotations InferrableTypeAnnotation: local has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "type-of-sure-first",
    configs: [
      configOf("type-of-sure-first", "sure", EVERY_FILE, SURE),
      configOf("type-of-sure-first", "maybe", EVERY_FILE, MAYBE),
    ],
    files: { "shared.ts": TYPE_OF_VALUE, ...VALUE_FILES },
    reports: [
      {
        line: "shared.ts:2:14: inferrable-annotations InferrableTypeAnnotation: local has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "old-error-in-both",
    configs: [
      configOf("old-error-in-both", "app", EVERY_FILE),
      configOf("old-error-in-both", "types", EVERY_FILE, ISOLATED),
    ],
    files: { "shared.ts": OLD_ERROR },
    reports: [
      {
        line: "shared.ts:3:14: inferrable-annotations InferrableTypeAnnotation: local has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
] as const;

export const judgesEachRemovalUnderEveryProgramThatCompilesIt = Task.make({
  name: "Check reports an inferrable annotation in a file that two tsconfigs compile only when its removal is safe in both, whichever is listed first, and reports it once",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\nout\n",
        "tsconfig.json": {
          files: [],
          compilerOptions: { ...BASE_OPTIONS, noEmit: true },
          references: ROWS.flatMap(({ configs }) => configs.map(({ path }) => ({ path }))),
        },
        ...Object.fromEntries(
          ROWS.flatMap(({ configs }) => configs.map(({ path, config }) => [path, config] as const)),
        ),
        ...Object.fromEntries(
          ROWS.flatMap(({ row, files }) =>
            Object.entries(files).map(([file, text]) => [`cases/${row}/${file}`, text] as const),
          ),
        ),
      },
    });
    const expected = ROWS.flatMap(({ row, reports }) =>
      reports
        .filter(({ reportedBy }) => reportedBy === "4.5.2 and 5.0")
        .map(({ line }) => `error: [checker-queries] cases/${row}/${line}`),
    );
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: expected,
    });
  }),
});
