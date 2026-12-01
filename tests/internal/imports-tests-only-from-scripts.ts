import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";

export const importsTestsOnlyFromScripts = Task.make({
  name: "Check confines imports of tests to scripts and tests in every literal form",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "tests/case.ts": 'import { Effect } from "effect"; export const test = Effect.void;',
        "tests/nested/deep.ts": 'import { Effect } from "effect"; export const deep = Effect.void;',
        "src/production.ts": "export const VALUE = 1;",
        "tests/reads-production.ts":
          'import { Effect } from "effect"; import { VALUE } from "../src/production.ts"; export const test = Effect.succeed(VALUE);',
        "scripts/runner.ts": 'import { test } from "../tests/case.ts"; export const run = test;',
        "scripts/shared/runner.ts": 'export { deep } from "../../tests/nested/deep.ts";',
        "scripts/nested/runner.ts": 'export const load = () => import("../../tests/case.ts");',
        "src/named.ts": 'import { test } from "../tests/case.ts"; export const run = test;',
        "src/typed.ts": 'export type Test = typeof import("../tests/case.ts").test;',
        "examples/re-exported.ts": 'export { test } from "../tests/case.ts";',
        "examples/star.ts": 'export * from "../tests/nested/deep.ts";',
        "tools/dynamic.ts": 'export const load = () => import("../tests/case.ts");',
        "scripts-other/prefix.ts": 'export { test } from "../tests/case.ts";',
        "tests/other.ts": 'import { test } from "./case.ts"; export const again = test;',
        "tests/nested/reader.ts": 'export const load = () => import("../case.ts");',
        "src/resolved.ts": 'export const test = import.meta.resolve("../tests/case.ts");',
        "src/url.ts": 'export const test = new URL("../tests/case.ts", import.meta.url);',
        "src/worker.ts":
          'export const worker = new Worker(new URL("../tests/case.ts", import.meta.url));',
        "nested/package.json": '{"name":"nested-package"}',
        "nested/tests/case.ts": 'import { Effect } from "effect"; export const test = Effect.void;',
        "nested/src/owner.ts": 'export { test } from "../tests/case.ts";',
        "nested/tsconfig.json": {
          compilerOptions: {
            strict: true,
            module: "Preserve",
            moduleResolution: "Bundler",
            ...STRICT_COMPILER_OPTIONS,
            noEmit: true,
          },
          include: ["src/**/*.ts", "tests/**/*.ts"],
        },
        "nested/oxlint.config.ts":
          'import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({});\n',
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
      diagnostics: [
        "error: [checker-queries] examples/re-exported.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] examples/star.ts:1: import-boundaries TestImported: imports tests/nested/deep.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] scripts-other/prefix.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] scripts/shared/runner.ts:1: import-boundaries PlainDirectoryImported: imports tests/nested/deep.ts, inside tests/nested/, which only tests/ may import",
        "error: [checker-queries] src/named.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] src/resolved.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] src/typed.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] src/url.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] src/worker.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] tools/dynamic.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] tests/nested/deep.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] tests/nested/reader.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] tests/other.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] tests/reads-production.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] examples/re-exported.ts:1: export-placement UnusedExport: export test is used by nothing",
        "error: [checker-queries] scripts-other/prefix.ts:1: export-placement UnusedExport: export test is used by nothing",
        "error: [checker-queries] scripts/nested/runner.ts:1: export-placement UnusedExport: export load is used by nothing",
        "error: [checker-queries] scripts/shared/runner.ts:1: export-placement UnusedExport: export deep is used by nothing",
        "error: [checker-queries] src/named.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/production.ts:1: export-placement TestOnlyExport: export VALUE is used only by tests",
        "error: [checker-queries] src/resolved.ts:1: export-placement UnusedExport: export test is used by nothing",
        "error: [checker-queries] src/typed.ts:1: export-placement UnusedExport: export Test is used by nothing",
        "error: [checker-queries] src/url.ts:1: export-placement UnusedExport: export test is used by nothing",
        "error: [checker-queries] src/worker.ts:1: export-placement UnusedExport: export worker is used by nothing",
        "error: [checker-queries] tools/dynamic.ts:1: export-placement UnusedExport: export load is used by nothing",
        "error: [checker-queries] nested/src/owner.ts:1: import-boundaries TestImported: imports tests/case.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] nested/tests/case.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] nested/src/owner.ts:1: export-placement UnusedExport: export test is used by nothing",
      ],
    });
  }),
});

export const testsUseThePackageRoot = Task.make({
  name: "Check accepts root tests, reaches unrun nested test modules and exempts declarations and script helpers",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries", "layout"],
      groupDiagnosticsByTask: true,
      files: {
        "tests/case.ts": "export const TEST = 1;\n",
        "tests/nested/case.ts": "export const TEST = 2;\n",
        "tests/case.d.ts": "export declare const TEST: 1;\n",
        "scripts/tests/case.ts": "export const HELPER = 1;\n",
        "scripts/ci.ts": [
          'import { Task } from "@sshkeda/task";',
          'import { Effect } from "effect";',
          'import { TEST } from "../tests/case.ts";',
          'import { HELPER } from "./tests/case.ts";',
          'export default Task.make({ name: "ci", run: Effect.log(TEST, HELPER) });',
        ].join("\n"),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "checker-queries": "failed",
        layout: "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] tests/nested/case.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] scripts/tests/case.ts: export-placement FileOutsideModuleLayout: sits in scripts/tests/, which is inside the module scripts/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [layout] scripts/tests/case.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] tests/case.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] tests/nested/case.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] scripts/tests: DirectoryOutsideModuleLayout: is a directory in the module scripts/ other than internal/, shared/ or lib/. Move it to scripts/lib/tests/",
        "error: [layout] tests/nested: DirectoryOutsideModuleLayout: is a directory in the module tests/ other than internal/, shared/ or lib/. Move it to tests/lib/nested/",
        "error: [layout] tests/case.ts: DuplicateFileName: has the same file name as tests/nested/case.ts in tests/",
        "error: [layout] tests/nested/case.ts: DuplicateFileName: has the same file name as tests/case.ts in tests/",
      ],
    });
  }),
});
