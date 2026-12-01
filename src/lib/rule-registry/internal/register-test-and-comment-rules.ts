import { FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { EFFECT_TESTING_HELPERS } from "./effect-testing-helpers.ts";

const DIRECTIVE = /^[\s\u0085]*(?:(?:oxlint|eslint)-(?:disable|enable)|@effect-diagnostics)/u;

const LINE_COMMENT = "Line";

const TYPESCRIPT_SUPPRESSION_IN_A_LINE_COMMENT = /^\/*[ \t]*@ts-(?:ignore|expect-error)/u;

const TYPESCRIPT_SUPPRESSION_ON_THE_LAST_LINE_OF_A_BLOCK_COMMENT =
  /(?:^|[\n\r\u2028\u2029])[ \t*]*@ts-(?:ignore|expect-error)[^\n\r\u2028\u2029]*$/u;

const TYPESCRIPT_NO_CHECK_IN_A_LINE_COMMENT =
  /^\/?[ \t]*@[Tt][Ss]-[Nn][Oo][Cc][Hh][Ee][Cc][Kk](?![A-Za-z-])/u;

const SHEBANG = /^#![^\n\r\u2028\u2029]*/u;

const ONLY_WHITESPACE = /^[\s\u0085]*$/u;

const BUN_TEST = "bun:test";
const BUN_TEST_ASSERTIONS = new Set(["expect"]);

const TEST_RUNNER_MODULES = new Set(["vitest", "jest", "@jest/globals", "@effect/vitest"]);
const ASSERTION_MODULES = new Set([
  "assert",
  "assert/strict",
  "node:assert",
  "node:assert/strict",
  "bun:assert",
  "bun:assert/strict",
]);

export const TEST_AND_COMMENT_RULES = {
  comments: describePluginRule("no-comments", {
    meta: {
      type: "suggestion",
      messages: { comment: "comment in code" },
    },
    directives: {
      DIRECTIVE,
      LINE_COMMENT,
      TYPESCRIPT_SUPPRESSION_IN_A_LINE_COMMENT,
      TYPESCRIPT_SUPPRESSION_ON_THE_LAST_LINE_OF_A_BLOCK_COMMENT,
      TYPESCRIPT_NO_CHECK_IN_A_LINE_COMMENT,
      SHEBANG,
      ONLY_WHITESPACE,
    },
  }),
  assertions: describePluginRule("no-assertions", {
    meta: {
      type: "problem",
      messages: {
        assertion: `asserts with {{assertion}} outside ${FILE_KIND_DIRECTORIES.test}/`,
      },
    },
    fileKindOverride: { kind: "test", order: 1, setting: "off" },
    modules: ASSERTION_MODULES,
    bunModule: BUN_TEST,
    bunAssertions: BUN_TEST_ASSERTIONS,
  }),
  testRunners: describePluginRule("no-test-runners", {
    meta: {
      type: "problem",
      messages: {
        testRunner: "imports {{imported}} from {{source}}",
      },
    },
    modules: TEST_RUNNER_MODULES,
    vitestSubpath: "vitest/",
  }),
  testingHelpers: describePluginRule("no-testing-helpers", {
    meta: {
      type: "problem",
      messages: {
        testingHelper: `uses Effect's testing helper {{helper}} outside ${FILE_KIND_DIRECTORIES.test}/`,
      },
    },
    fileKindOverride: { kind: "test", order: 0, setting: "off" },
    category: /^\s*\*\s*@category\s+testing\s*$/mu,
    modules: new Set<string>(EFFECT_TESTING_HELPERS.modules),
    members: new Map<string, ReadonlySet<string>>(
      Object.entries(EFFECT_TESTING_HELPERS.exports).map(([module, names]) => [
        module,
        new Set(names),
      ]),
    ),
  }),
} as const;
