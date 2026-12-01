import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const refusesAssertions = Task.make({
  name: "no-assertions refuses bun:test expect and node:assert outside tests/, and leaves import {} to no-import-type-side-effects and re-exports to no-re-exports",
  run: checkRuleOutput("refusesAssertions", [
    {
      rule: "no-assertions",
      valid: [
        'import type { AssertionError } from "node:assert";',
        'import { type Expect } from "bun:test";',
        'import { describe } from "bun:test";',
        'import { Effect } from "effect";',
        'import {} from "node:assert";',
        'export { expect } from "bun:test";',
        'export { ok } from "node:assert";',
        'export * from "node:assert";',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { expect } from "bun:test";',
          "asserts with expect from bun:test outside tests/",
        ),
        withExpectedDiagnostics(
          'import assert from "node:assert/strict";\nassert.ok(true);',
          "asserts with node:assert/strict outside tests/",
        ),
        withExpectedDiagnostics(
          'import { expect as check } from "bun:test";',
          "asserts with expect from bun:test outside tests/",
        ),
        withExpectedDiagnostics(
          'import { describe, expect } from "bun:test";',
          "asserts with expect from bun:test outside tests/",
        ),
        withExpectedDiagnostics(
          'import assert from "node:assert";',
          "asserts with node:assert outside tests/",
        ),
        withExpectedDiagnostics(
          'import { strictEqual } from "node:assert/strict";',
          "asserts with node:assert/strict outside tests/",
        ),
        withExpectedDiagnostics(
          'import * as assert from "assert";',
          "asserts with assert outside tests/",
        ),
        withExpectedDiagnostics(
          'import { deepEqual } from "assert/strict";',
          "asserts with assert/strict outside tests/",
        ),
      ],
    },
  ]),
});

export const refusesTestRunners = Task.make({
  name: "no-test-runners refuses test runner modules, every bun:test value but expect, and a side-effect import of bun:test, in tests/ too, while import {}, re-exports and import = of bun:test stay with the rules that own them",
  run: checkRuleOutput("refusesTestRunners", [
    {
      rule: "no-test-runners",
      valid: [
        'import { expect } from "bun:test";',
        'import { type Mock, expect as check } from "bun:test";',
        'import type { Mock } from "vitest";',
        'import { Effect } from "effect";',
        'import {} from "bun:test";',
        'import {} from "vitest";',
        'export * from "bun:test";',
        'export { test } from "bun:test";',
        'export * from "vitest";',
        'import runner = require("bun:test");',
      ],
      invalid: [
        {
          code: 'import { describe, expect as check, test } from "bun:test";',
          filename: "tests/shared/cache.ts",
          errors: ["imports describe, test from bun:test"],
        },
        {
          code: 'import { describe as group } from "vitest";',
          filename: "tests/shared/cache.ts",
          errors: ["imports a test runner from vitest"],
        },
        {
          code: 'import { jest } from "@jest/globals";',
          filename: "tests/shared/cache.ts",
          errors: ["imports a test runner from @jest/globals"],
        },
        {
          code: 'import { it } from "jest";',
          filename: "tests/shared/cache.ts",
          errors: ["imports a test runner from jest"],
        },
        {
          code: 'import { bench } from "vitest/node";',
          filename: "tests/shared/cache.ts",
          errors: ["imports a test runner from vitest/node"],
        },
        {
          code: 'import { type Mock, mock, spyOn } from "bun:test";',
          filename: "tests/shared/cache.ts",
          errors: ["imports mock, spyOn from bun:test"],
        },
        {
          code: 'import * as Bun from "bun:test";',
          filename: "tests/shared/cache.ts",
          errors: ["imports Bun from bun:test"],
        },
        {
          code: 'import "bun:test";',
          filename: "tests/shared/cache.ts",
          errors: ["imports a test runner from bun:test"],
        },
      ],
    },
  ]),
});
