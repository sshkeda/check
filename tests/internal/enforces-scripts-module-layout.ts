import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const SHARED_WITH_TESTS = {
  ".gitignore": "node_modules\n",
  "scripts/shared/value.ts": "export const VALUE = 1;\n",
  "tests/index.ts": 'export { test } from "./internal/test.ts";\n',
  "tests/internal/test.ts": [
    'import { Task } from "@sshkeda/task";',
    'import { Effect } from "effect";',
    'import { VALUE } from "../../scripts/shared/value.ts";',
    'export const test = Task.make({ name: "test", run: Effect.log(VALUE) });',
    "",
  ].join("\n"),
};

export const refusesScriptHelpersOutsideTheModuleLayout = Task.make({
  name: "a scripts helper module outside lib/ is reported with its destination, and shared helpers used by only the scripts root or one child module are reported",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["layout", "checker-queries"],
      groupDiagnosticsByTask: true,
      files: {
        ...SHARED_WITH_TESTS,
        "scripts/build.ts": [
          'import { build } from "./platform/index.ts";',
          "export default build;",
          "",
        ].join("\n"),
        "scripts/ci.ts": [
          'import { ci } from "./shared/run-tests.ts";',
          "export default ci;",
          "",
        ].join("\n"),
        "scripts/shared/run-tests.ts": [
          'import { Task } from "@sshkeda/task";',
          'import { test } from "../../tests/index.ts";',
          'export const ci = Task.make({ name: "ci", run: test });',
          "",
        ].join("\n"),
        "scripts/platform/index.ts": 'export { build } from "./internal/build.ts";\n',
        "scripts/platform/internal/build.ts": [
          'import { Task } from "@sshkeda/task";',
          'import { Effect } from "effect";',
          'import { VALUE } from "../../shared/value.ts";',
          'import { ONLY } from "../../shared/only.ts";',
          'export const build = Task.make({ name: "build", run: Effect.log(VALUE, ONLY) });',
          "",
        ].join("\n"),
        "scripts/shared/only.ts": "export const ONLY = 2;\n",
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        layout: "failed",
        "checker-queries": "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
        "lint-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] scripts/shared/only.ts: export-placement SharedFileWithOneUser: is in scripts/shared/, but only scripts/platform/ uses it outside tests and unreached code",
        "error: [checker-queries] scripts/shared/run-tests.ts: export-placement SharedFileWithOneUser: is in scripts/shared/, but no submodule of scripts/ uses it outside tests and unreached code",
        "error: [layout] scripts/platform: DirectoryOutsideModuleLayout: is a directory in the module scripts/ other than internal/, shared/ or lib/. Move it to scripts/lib/platform/",
      ],
    });
  }),
});

export const acceptsScriptHelpersInTheModuleLayout = Task.make({
  name: "runnable scripts, internal helpers, child modules in lib/ and helpers shared with tests pass without a scripts/index.ts",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["layout", "checker-queries"],
      groupDiagnosticsByTask: true,
      files: {
        ...SHARED_WITH_TESTS,
        "scripts/build.ts": [
          'import { build } from "./lib/platform/index.ts";',
          "export default build;",
          "",
        ].join("\n"),
        "scripts/ci.ts": [
          'import { ci } from "./internal/run-tests.ts";',
          "export default ci;",
          "",
        ].join("\n"),
        "scripts/internal/run-tests.ts": [
          'import { Task } from "@sshkeda/task";',
          'import { test } from "../../tests/index.ts";',
          'export const ci = Task.make({ name: "ci", run: test });',
          "",
        ].join("\n"),
        "scripts/lib/platform/index.ts": 'export { build } from "./internal/build.ts";\n',
        "scripts/lib/platform/internal/build.ts": [
          'import { Task } from "@sshkeda/task";',
          'import { Effect } from "effect";',
          'import { VALUE } from "../../../shared/value.ts";',
          'import { ONLY } from "./only.ts";',
          'export const build = Task.make({ name: "build", run: Effect.log(VALUE, ONLY) });',
          "",
        ].join("\n"),
        "scripts/lib/platform/internal/only.ts": "export const ONLY = 2;\n",
      },
    });
    expect(output).toEqual({
      status: 0,
      tasks: {
        "check.ts": "passed",
        layout: "passed",
        "checker-queries": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
        "lint-config": "passed",
      },
      diagnostics: [],
    });
  }),
});
