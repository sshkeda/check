import { expect } from "bun:test";

import { Effect, Order } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "./check-output.ts";
import { encodeFixtureJson, makeProject } from "./checked-project.ts";
import { RULE_MATRIX_DIAGNOSTICS } from "./rule-matrix-diagnostics.ts";

export const withExpectedDiagnostics = (code: string, ...errors: readonly string[]) => ({
  code,
  errors,
});

const sampleFilename = (filename: string, index: number) => {
  const role = /^(?:src|scripts|tests)\//u.exec(filename)?.[0];
  return `${role ?? "src/"}case-${index}/${filename.slice(role?.length ?? 0)}`;
};

const OXLINT_EXIT = "error: [oxlint] ToolExited: oxlint exited with code 1";
const DIAGNOSTIC_BLOCK = /^[^\n]+(?:\n {2}[^\n]*)*/gmu;
const RULE_DIAGNOSTIC =
  /^error: \[oxlint\] (?<file>[^:\n]+)(?::(?<line>\d+)(?::\d+)?)?: (?<rule>sshkeda\([^)]+\)): (?<message>[^\n]*(?:\n {2}[^\n]*)*)$/u;

export const checkRuleOutput = (
  matrix: keyof typeof RULE_MATRIX_DIAGNOSTICS,
  rules: readonly {
    readonly rule: string;
    readonly grant?: Schema.Json;
    readonly valid: readonly (
      | string
      | { readonly code: string; readonly filename?: string; readonly grant?: Schema.Json }
    )[];
    readonly invalid: readonly (ReturnType<typeof withExpectedDiagnostics> & {
      readonly filename?: string;
      readonly grant?: Schema.Json;
    })[];
  }[],
) =>
  Effect.gen(function* () {
    const samples = rules
      .flatMap(({ rule, grant, valid, invalid }) =>
        [
          ...valid.map((sample) => ({
            ...(typeof sample === "string" ? { code: sample } : sample),
            errors: [],
          })),
          ...invalid,
        ].map(({ code, filename, grant: sampleGrant, errors }) => ({
          code,
          filename,
          grant: sampleGrant ?? grant,
          errors,
          rule: `sshkeda(${rule})`,
        })),
      )
      .map(({ code, filename, grant, errors, rule }, index) => ({
        code,
        file: sampleFilename(filename ?? "sample.ts", index),
        grant,
        errors,
        rule,
      }))
      .toSorted(Order.mapInput(Order.String, (sample) => sample.file));
    const rulesByFile = new Map(samples.map(({ file, rule }) => [file, rule]));
    const grants = Object.fromEntries(
      samples.flatMap(({ file, grant }) => (grant === undefined ? [] : [[file, grant]])),
    );
    const project = yield* makeProject(
      {
        target: "ES2024",
        moduleDetection: "force",
        jsx: "preserve",
        allowJs: true,
        ...STRICT_COMPILER_OPTIONS,
      },
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        ...Object.fromEntries(samples.map(({ file, code }) => [file, code])),
      },
      `lintConfig(${yield* encodeFixtureJson(grants)})`,
      { include: ["**/*"], exclude: ["node_modules", "oxlint.config.ts"] },
    );
    const output = yield* checkOutput({ ...project, selectors: ["oxlint"] });
    const diagnostics = [...output.diagnostics.join("\n").matchAll(DIAGNOSTIC_BLOCK)].map(
      ([block]) => {
        const groups = RULE_DIAGNOSTIC.exec(block)?.groups;
        const file = groups?.["file"];
        const rule = groups?.["rule"];
        const assignedRule = file !== undefined && rule === rulesByFile.get(file);
        if (!assignedRule) {
          return { block, assignedRule };
        }
        const location = Number(groups?.["line"]) > 0 ? "" : " (missing location)";
        return { block: `${file}${location}: ${rule}: ${groups?.["message"]}`, assignedRule };
      },
    );
    const expectedOtherDiagnostics = RULE_MATRIX_DIAGNOSTICS[matrix];
    expect({
      status: output.status,
      tasks: output.tasks,
      diagnostics: diagnostics.filter(({ assignedRule }) => assignedRule).map(({ block }) => block),
      otherDiagnostics: diagnostics
        .filter(({ assignedRule }) => !assignedRule)
        .map(({ block }) => block),
    }).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      otherDiagnostics:
        expectedOtherDiagnostics === ""
          ? [OXLINT_EXIT]
          : [OXLINT_EXIT, ...expectedOtherDiagnostics.split("\n")],
      diagnostics: samples.flatMap(({ file, rule, errors }) =>
        errors.map((message) => `${file}: ${rule}: ${message}`),
      ),
    });
  }).pipe(Effect.scoped);
