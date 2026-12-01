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
    include: ["**/*.ts"],
  },
});

const ISOLATED = { isolatedDeclarations: true } as const;

const MIXED = `export const timeoutMs: number = Math.ceil(1500);
export function retryDelay(attempt: number): number {
  const jitter: number = Math.random() * 10;
  return attempt * timeoutMs + jitter;
}
`;
const TWO_AND_TWO = `export const timeoutMs: number = Math.ceil(1500);
export const retries: number = Math.ceil(2.5);
export function retryDelay(attempt: number): number {
  const jitter: number = Math.random() * 10;
  const backoff: number = Math.min(attempt, retries) * 2;
  return attempt * timeoutMs + jitter + backoff;
}
`;
const WITH_A_TYPE_CHANGING_LOCAL = `export const timeoutMs: number = Math.ceil(1500);
export function retryDelay(attempt: number): number {
  const twice: (value: number) => number = (value) => value * 2;
  const jitter: number = Math.random() * 10;
  return twice(attempt) * timeoutMs + jitter;
}
`;
const MAKE = `declare function takes(value: boolean): void;
declare function make<T = number>(validate: (value: T) => void): T | (number | string);
`;
const EXPORTED_INITIALIZER_ERROR = `${MAKE}export const outcome: number | string = make((value) => takes(value));
export function retryDelay(attempt: number): number {
  const jitter: number = Math.random() * 10;
  return attempt + jitter;
}
`;
const LOCAL_INITIALIZER_ERROR = `${MAKE}const outcome: number | string = make((value) => takes(value));
export const timeoutMs: number = Math.ceil(1500);
export function retryDelay(attempt: number): number {
  const jitter: number = Math.random() * 10;
  return attempt * timeoutMs + jitter + String(outcome).length;
}
`;

const JITTER =
  "timing.ts:3:17: inferrable-annotations InferrableTypeAnnotation: jitter has a type annotation TypeScript can infer";
const TIMEOUT =
  "timing.ts:1:25: inferrable-annotations InferrableTypeAnnotation: timeoutMs has a type annotation TypeScript can infer";

const ROWS = [
  {
    row: "mixed",
    configs: [configOf("mixed", "app"), configOf("mixed", "types", ISOLATED)],
    source: MIXED,
    reports: [
      {
        line: TIMEOUT,
        reportedBy: "4.5.2 only",
      },
      {
        line: JITTER,
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "mixed-types-first",
    configs: [
      configOf("mixed-types-first", "types", ISOLATED),
      configOf("mixed-types-first", "app"),
    ],
    source: MIXED,
    reports: [
      {
        line: JITTER,
        reportedBy: "5.0 only",
      },
    ],
  },
  {
    row: "two-exports-two-locals",
    configs: [
      configOf("two-exports-two-locals", "app"),
      configOf("two-exports-two-locals", "types", ISOLATED),
    ],
    source: TWO_AND_TWO,
    reports: [
      {
        line: "timing.ts:1:25: inferrable-annotations InferrableTypeAnnotation: timeoutMs has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 only",
      },
      {
        line: "timing.ts:2:23: inferrable-annotations InferrableTypeAnnotation: retries has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 only",
      },
      {
        line: "timing.ts:4:17: inferrable-annotations InferrableTypeAnnotation: jitter has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "timing.ts:5:18: inferrable-annotations InferrableTypeAnnotation: backoff has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "export-and-a-type-changing-local",
    configs: [
      configOf("export-and-a-type-changing-local", "app"),
      configOf("export-and-a-type-changing-local", "types", ISOLATED),
    ],
    source: WITH_A_TYPE_CHANGING_LOCAL,
    reports: [
      {
        line: TIMEOUT,
        reportedBy: "4.5.2 only",
      },
      {
        line: "timing.ts:4:17: inferrable-annotations InferrableTypeAnnotation: jitter has a type annotation TypeScript can infer",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    row: "exported-initializer-error",
    configs: [
      configOf("exported-initializer-error", "app"),
      configOf("exported-initializer-error", "types", ISOLATED),
    ],
    source: EXPORTED_INITIALIZER_ERROR,
    reports: [
      {
        line: "timing.ts:5:17: inferrable-annotations InferrableTypeAnnotation: jitter has a type annotation TypeScript can infer",
        reportedBy: "5.0 only",
      },
    ],
  },
  {
    row: "local-initializer-error",
    configs: [
      configOf("local-initializer-error", "app"),
      configOf("local-initializer-error", "types", ISOLATED),
    ],
    source: LOCAL_INITIALIZER_ERROR,
    reports: [],
  },
  {
    row: "one-program-plain",
    configs: [configOf("one-program-plain", "app")],
    source: MIXED,
    reports: [
      { line: TIMEOUT, reportedBy: "4.5.2 and 5.0" },
      { line: JITTER, reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    row: "one-program-isolated",
    configs: [configOf("one-program-isolated", "types", ISOLATED)],
    source: MIXED,
    reports: [
      {
        line: JITTER,
        reportedBy: "neither",
      },
    ],
  },
] as const;

export const attributesEachNewTypeErrorToItsAnnotation = Task.make({
  name: "Check keeps only the annotation that a new type error sits on, rechecks the rest under every program, and still reports a removable local beside a public annotation that isolatedDeclarations needs",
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
          ROWS.map(({ row, source }) => [`cases/${row}/timing.ts`, source] as const),
        ),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: ROWS.flatMap(({ row, reports }) =>
        reports
          .filter(({ reportedBy }) => reportedBy === "4.5.2 and 5.0" || reportedBy === "5.0 only")
          .map(({ line }) => `error: [checker-queries] cases/${row}/${line}`),
      ),
    });
  }),
});
