import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Schema } from "effect";

import { lintConfig } from "../../src/index.ts";
import { decodeRuleOptions } from "../../src/internal/describe-and-decode-rule-options.ts";
import { OXLINT_CATEGORY_RULES } from "../../src/lib/rule-registry/internal/register-oxlint-categories.ts";
import { runTool } from "../../src/lib/tasks/shared/run-tools-and-decode-their-reports.ts";
import { TYPED_LINT_EVIDENCE_PATH } from "../../src/shared/typed-lint-evidence-file.ts";
import {
  expectOxlintNeedsCheck,
  fixtureTypedLintEvidence,
  oxlintBinary,
} from "../shared/oxlint-binary.ts";

const PICKED_RULES = {
  "eslint/arrow-body-style": "error",
  "eslint/class-methods-use-this": ["error", { ignoreOverrideMethods: true }],
  "eslint/func-style": "error",
  "eslint/id-length": "error",
  "eslint/no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
  "eslint/no-empty-function": ["error", { allow: ["privateConstructors"] }],
  "eslint/no-implicit-coercion": "error",
  "eslint/no-magic-numbers": ["error", { ignore: [0, 1, -1], ignoreTypeIndexes: true }],
  "eslint/no-prototype-builtins": "error",
  "eslint/no-regex-spaces": "error",
  "eslint/no-self-compare": "error",
  "eslint/no-shadow": "error",
  "eslint/no-template-curly-in-string": "error",
  "eslint/no-unexpected-multiline": "error",
  "eslint/no-unused-private-class-members": "error",
  "eslint/no-use-before-define": "error",
  "eslint/no-void": ["error", { allowAsStatement: true }],
  "eslint/prefer-named-capture-group": "error",
  "eslint/prefer-object-spread": "error",
  "eslint/prefer-regex-literals": "error",
  "eslint/prefer-template": "error",
  "eslint/preserve-caught-error": "error",
  "eslint/require-unicode-regexp": "error",
  "typescript/array-type": "error",
  "typescript/dot-notation": "error",
  "typescript/explicit-member-accessibility": "error",
  "typescript/no-confusing-void-expression": "error",
  "typescript/no-dynamic-delete": "error",
  "typescript/no-floating-promises": ["error", { ignoreVoid: false, checkThenables: true }],
  "typescript/no-misused-promises": "error",
  "typescript/no-unnecessary-boolean-literal-compare": "error",
  "typescript/parameter-properties": "error",
  "typescript/prefer-nullish-coalescing": "error",
  "typescript/prefer-optional-chain": "error",
  "typescript/prefer-promise-reject-errors": "error",
  "typescript/prefer-regexp-exec": "error",
  "typescript/prefer-string-starts-ends-with": "error",
  "sshkeda/no-native-prototype-writes": "error",
  "sshkeda/no-promise-combinators": "error",
  "sshkeda/no-unsorted-type-constituents": "error",
  "typescript/strict-boolean-expressions": "error",
  "typescript/strict-void-return": "error",
  "typescript/use-unknown-in-catch-callback-variable": "error",
  "unicorn/catch-error-name": "error",
  "unicorn/consistent-existence-index-check": "error",
  "unicorn/consistent-function-scoping": "error",
  "unicorn/escape-case": "error",
  "unicorn/explicit-length-check": "error",
  "unicorn/new-for-builtins": "error",
  "unicorn/no-array-callback-reference": "error",
  "unicorn/no-array-for-each": "error",
  "unicorn/no-array-reduce": "error",
  "unicorn/no-array-sort": "error",
  "unicorn/no-hex-escape": "error",
  "unicorn/no-immediate-mutation": "error",
  "unicorn/no-negated-condition": "error",
  "unicorn/numeric-separators-style": "error",
  "unicorn/prefer-add-event-listener": "error",
  "unicorn/prefer-array-index-of": "error",
  "unicorn/prefer-code-point": "error",
  "unicorn/prefer-negative-index": "error",
  "unicorn/prefer-number-properties": "error",
  "unicorn/prefer-single-call": "error",
  "unicorn/prefer-spread": "error",
  "unicorn/prefer-string-raw": "error",
  "unicorn/prefer-string-replace-all": "error",
  "unicorn/prefer-ternary": "error",
  "unicorn/relative-url-style": "error",
  "unicorn/switch-case-braces": "error",
  "oxc/misrefactored-assign-op": "error",
  "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
  "import/newline-after-import": "error",
  "import/no-anonymous-default-export": "error",
  "import/no-unassigned-import": "error",
} as const;

const UNPICKED_RULES = [
  "eslint/array-callback-return",
  "eslint/no-extend-native",
  "unicorn/prefer-native-coercion-functions",
] as const;

export const lintConfigTurnsOnThePickedRules = Task.make({
  name: "lintConfig turns on each picked rule at error with its options and leaves the unpicked rules off",
  run: Effect.sync(() => {
    const { rules } = lintConfig({});
    expect(
      Object.fromEntries(Object.keys(PICKED_RULES).map((rule) => [rule, rules[rule]])),
    ).toEqual(PICKED_RULES);
    expect(UNPICKED_RULES.filter((rule) => rule in rules)).toEqual([]);
  }),
});

export const ruleOptionsRejectInvalidValues = Task.make({
  name: "rule options decode valid values and reject invalid and excess properties",
  run: Effect.sync(() => {
    const options = Schema.Struct({ name: Schema.String });
    expect(decodeRuleOptions(options, [])).toBeUndefined();
    expect(decodeRuleOptions(options, [{ name: "value" }])).toEqual({ name: "value" });
    expect(() => decodeRuleOptions(options, [{ name: 1 }])).toThrow(Schema.SchemaError);
    expect(() => decodeRuleOptions(options, [{ name: "value", extra: true }])).toThrow(
      Schema.SchemaError,
    );
  }),
});

const NATIVE_RULE_LIST = Schema.fromJsonString(
  Schema.Array(
    Schema.Struct({ scope: Schema.String, value: Schema.String, category: Schema.String }),
  ),
);

const logRuleListOutput = ({
  standardOutput,
  standardError,
}: {
  readonly standardOutput: string;
  readonly standardError: string;
}) =>
  Effect.logError(
    `Oxlint rule-list stdout (${Buffer.byteLength(standardOutput)} bytes)\n${standardOutput || "(empty)"}\nOxlint rule-list stderr\n${standardError || "(empty)"}`,
  );

export const oxlintCategoryInventoryMatchesThePinnedTool = Task.make({
  name: "the registry lists the pinned Oxlint rules selected by the preset categories",
  timeout: "15 seconds",
  run: Effect.gen(function* () {
    const { categories, plugins } = lintConfig({});
    expect(categories).toEqual({ correctness: "error", perf: "error" });
    const argumentsToList = ["--rules", "--format", "json"];
    yield* expectOxlintNeedsCheck(process.cwd(), argumentsToList);
    const evidence = yield* fixtureTypedLintEvidence;
    const report = yield* runTool(
      "oxlint",
      "bun",
      [yield* oxlintBinary, ...argumentsToList],
      process.cwd(),
      { [TYPED_LINT_EVIDENCE_PATH]: evidence },
    ).pipe(Effect.tapErrorTag("ToolExited", logRuleListOutput));
    const nativeRules = yield* Schema.decodeEffect(NATIVE_RULE_LIST)(report.standardOutput).pipe(
      Effect.tapError(() => logRuleListOutput(report)),
    );
    const pluginNames = new Set<string>(plugins);
    for (const [category, { rules }] of Object.entries(OXLINT_CATEGORY_RULES)) {
      expect<readonly string[]>(rules).toEqual(
        nativeRules
          .filter((rule) => rule.category === category && pluginNames.has(rule.scope))
          .map(({ scope, value }) => `${scope}/${value}`),
      );
    }
  }).pipe(Effect.scoped),
});
