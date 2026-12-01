import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

export const reportsUnusedTestOnlyAndScriptOnlyExports = Task.make({
  name: "Check reports unused, test-only and script-only exports and counts registered bin users",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("script-helpers-may-serve-only-tests", {
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/only.ts": "export const SOURCE = 1;\n",
          "scripts/shared/fixture.ts": "export const FIXTURE = 1;\nexport const UNUSED = 2;\n",
          "tests/runs.ts":
            'import { SOURCE } from "../src/internal/only.ts";\nimport { FIXTURE } from "../scripts/shared/fixture.ts";\nexport const test = () => SOURCE + FIXTURE;\n',
          "scripts/ci.ts": 'import { test } from "../tests/runs.ts";\nexport const RUN = test;\n',
        }),
        ...nestedCheckFiles("source-exports-only-scripts-use-are-reported", {
          "package.json": '{ "name": "placement", "type": "module" }\n',
          "src/index.ts": 'export { app } from "./internal/app.ts";\n',
          "src/internal/app.ts": [
            'import { CONFIG } from "../lib/config/index.ts";',
            "export const app = () => CONFIG;",
            "",
          ].join("\n"),
          "src/lib/config/index.ts": "export const CONFIG = 1;\n",
          "src/lib/deploy/index.ts":
            "export const deploy = () => 1;\nexport const harness = () => 2;\n",
          "src/lib/edge/index.ts": "export default { fetch: () => 1 };\n",
          "scripts/main.ts": [
            'import { app } from "../src/index.ts";',
            'import { CONFIG } from "../src/lib/config/index.ts";',
            "export const MAIN = [app, CONFIG];",
            "",
          ].join("\n"),
          "scripts/internal/deploy-stage.ts":
            'import { deploy, harness } from "../../src/lib/deploy/index.ts";\nexport const stage = [deploy, harness];\n',
          "scripts/deploy.ts": [
            'import { stage } from "./internal/deploy-stage.ts";',
            'export const BUILT = Bun.build({ entrypoints: ["src/lib/edge/index.ts"], outdir: "dist" });',
            "export const DEPLOY = stage;",
            "",
          ].join("\n"),
          "tests/harness.ts":
            'import { harness } from "../src/lib/deploy/index.ts";\nexport const test = harness;\n',
          "scripts/ci.ts": 'import { test } from "../tests/harness.ts";\nexport const CI = test;\n',
        }),
        ...nestedCheckFiles("unused-and-test-only-exports-are-reported", {
          "src/index.ts":
            'import { PUBLIC } from "./internal/public.ts";\nexport const MAIN = PUBLIC;\n',
          "src/internal/public.ts": "export const PUBLIC = 1;\n",
          "src/shared/values.ts":
            "export const USED = 1;\nexport const NOBODY = 2;\nexport const TESTED = 3;\nexport default 4;\n",
          "src/tasks/run.ts":
            'import { USED } from "../shared/values.ts";\nexport const RUN = USED;\n',
          "src/rules/rule.ts":
            'import { USED } from "../shared/values.ts";\nexport const RULE = USED;\n',
          "scripts/build.ts": "export const BUILD = 1;\n",
          "scripts/ci.ts": "export default 1;\n",
          "tests/values.ts":
            'import { TESTED } from "../src/shared/values.ts";\nexport const CHECKED = TESTED;\n',
          "vite.config.ts": "export default {};\n",
        }),
        ...nestedCheckFiles("a-bin-target-anywhere-uses-what-it-imports", {
          "package.json":
            '{ "name": "placement", "type": "module", "main": "./src/index.ts", "bin": { "placement": "./src/internal/cli.ts" } }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/cli.ts":
            'import { MESSAGE } from "./message.ts";\n\nexport const PRINTED = MESSAGE;\n',
          "src/internal/message.ts": 'export const MESSAGE = "hello";\n',
        }),
        ...nestedCheckFiles("a-bin-target-default-export-is-read-from-outside", {
          "package.json":
            '{ "name": "placement", "type": "module", "main": "./src/index.ts", "bin": "./src/internal/cli.ts" }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/cli.ts": "export default 1;\n",
          "src/internal/control.ts": "export default 1;\n",
        }),
        ...nestedCheckFiles("a-bin-target-default-export-uses-what-it-calls", {
          "package.json":
            '{ "name": "placement", "type": "module", "main": "./src/index.ts", "bin": "./src/internal/cli.ts" }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/cli.ts": [
            'export const makeResponse = () => new Response("ready");',
            "export default { fetch: () => makeResponse() };",
            "",
          ].join("\n"),
          "tests/http.ts":
            'import { makeResponse } from "../src/internal/cli.ts";\nexport const status = () => makeResponse().status;\n',
          "scripts/ci.ts":
            'import { status } from "../tests/http.ts";\nexport const CI = status;\n',
        }),
        ...nestedCheckFiles("a-bin-target-path-is-normalized", {
          "package.json":
            '{ "name": "placement", "type": "module", "main": "./src/index.ts", "bin": "./src/internal/../internal/cli.ts" }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/cli.ts": "export default 1;\n",
        }),
        ...nestedCheckFiles("each-cause-is-reported-once", {
          "src/index.ts": "export const MAIN = 1;\n",
          "src/cli.ts": "console.info(1);\n",
          "src/orphan.ts": "export const ORPHAN = 1;\n",
        }),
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
        "error: [checker-queries] cases/a-bin-target-anywhere-uses-what-it-imports/src/internal/cli.ts:3: export-placement UnusedExport: export PRINTED is used by nothing",
        "error: [checker-queries] cases/a-bin-target-default-export-is-read-from-outside/src/internal/control.ts:1: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/each-cause-is-reported-once/src/orphan.ts:1: export-placement UnusedExport: export ORPHAN is used by nothing",
        "error: [checker-queries] cases/script-helpers-may-serve-only-tests/scripts/shared/fixture.ts:2: export-placement UnusedExport: export UNUSED is used by nothing",
        "error: [checker-queries] cases/script-helpers-may-serve-only-tests/src/internal/only.ts:1: export-placement TestOnlyExport: export SOURCE is used only by tests",
        "error: [checker-queries] cases/source-exports-only-scripts-use-are-reported/src/lib/deploy/index.ts:1: export-placement ScriptOnlyExport: export deploy is used only by scripts",
        "error: [checker-queries] cases/source-exports-only-scripts-use-are-reported/src/lib/deploy/index.ts:2: export-placement ScriptOnlyExport: export harness is used only by tests and scripts",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/tests/values.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/src/rules/rule.ts:2: export-placement UnusedExport: export RULE is used by nothing",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/src/shared/values.ts:1: export-placement UnusedExport: export USED is used only by unreached code, such as src/rules/rule.ts",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/src/shared/values.ts:2: export-placement UnusedExport: export NOBODY is used by nothing",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/src/shared/values.ts:3: export-placement TestOnlyExport: export TESTED is used only by tests",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/src/shared/values.ts:4: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/unused-and-test-only-exports-are-reported/src/tasks/run.ts:2: export-placement UnusedExport: export RUN is used by nothing",
      ],
    });
  }),
});

export const matchesPackageEntryPoints = Task.make({
  name: "Check follows direct and emitted package entries and applies exports subpath precedence",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("package-entries-name-compiled-source-files", {
          "package.json":
            '{ "name": "placement", "type": "module", "types": "./src/lib/types/index.ts", "exports": { ".": "./src/index.ts", "./gone": "./src/lib/gone/index.ts", "./built": "./dist/index.js", "./absent": "./dist/absent.js" } }\n',
          "tsconfig.build.json":
            '{ "extends": "./tsconfig.json", "compilerOptions": { "rootDir": "src", "outDir": "dist" } }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/lib/types/index.ts": "export const TYPES = 1;\n",
          "dist/index.js": "export const BUILT = 1;\n",
        }),
        ...nestedCheckFiles("compiled-entries-do-not-make-their-source-exports-look-unused", {
          "package.json":
            '{ "name": "placement", "exports": { ".": "./dist/index.js", "./api": { "types": "./types/api.d.ts" } } }\n',
          "tsconfig.dist.json":
            '{ "extends": "./tsconfig.json", "compilerOptions": { "noEmit": false, "rootDir": "src", "outDir": "dist", "declaration": true, "declarationDir": "types" }, "include": ["src/**/*.ts"] }\n',
          "src/index.ts": 'export { make } from "./internal/make.ts";\n',
          "src/api.ts": "export const API = 1;\n",
          "src/internal/make.ts": "export const make = () => 1;\n",
          "src/internal/unrelated.ts": "export const UNUSED = 1;\n",
        }),
        ...nestedCheckFiles("export-map-keys-match-like-node", {
          "package.json":
            '{ "name": "placement", "type": "module", "exports": { ".": "./src/index.ts", "./*": null, "./public/*": "./src/public/*.ts", "./public/secret": null } }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/public/open.ts": "export const OPEN = 1;\n",
          "src/public/secret.ts": "export const SECRET = 1;\n",
        }),
        ...nestedCheckFiles("exports-keys-follow-node-rules", {
          "package.json":
            '{ "name": "placement", "type": "module", "exports": { ".": "./src/index.ts", "./*/*": "./src/pairs/*/*.ts" } }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "src/pairs/a/b.ts": "export const PAIR = 1;\n",
        }),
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
        "error: [checker-queries] cases/compiled-entries-do-not-make-their-source-exports-look-unused/src/internal/unrelated.ts:1: export-placement UnusedExport: export UNUSED is used by nothing",
        "error: [checker-queries] cases/export-map-keys-match-like-node/src/public/secret.ts:1: export-placement UnusedExport: export SECRET is used by nothing",
        "error: [checker-queries] cases/exports-keys-follow-node-rules/src/pairs/a/b.ts:1: export-placement UnusedExport: export PAIR is used by nothing",
        "error: [checker-queries] cases/package-entries-name-compiled-source-files/package.json: export-placement PackageEntryWithoutSource: lists the entry ./src/lib/gone/index.ts, which names no file the TypeScript project compiles",
      ],
    });
  }),
});

export const rejectsMixedPackageExportKeys = Task.make({
  name: "Check reports a package exports map that mixes condition and subpath keys",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json":
          '{ "name": "placement", "type": "module", "exports": { ".": "./src/index.ts", "import": "./src/index.ts" } }\n',
        "src/index.ts": "export const MAIN = 1;\n",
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
        "error: [checker-queries] package.json: export-placement PackageExportsMixKeys: has an exports object that mixes subpath keys starting with . and condition keys, which Node rejects",
      ],
    });
  }),
});

const DECLARES_A_TEST = "export const PASSES = 1;\n";

export const countsExternalRunnersAndConfigLoaders = Task.make({
  name: "Check follows external config loaders and script entry points that run tests",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("detects-external-consumers", {
          "package.json":
            '{ "name": "placement", "type": "module", "main": "./src/index.ts", "scripts": { "dev": "bun --hot server.ts" } }\n',
          "src/index.ts": "export const MAIN = 1;\n",
          "server.ts": 'import route from "./routes/command.ts";\nconsole.log(route);\n',
          "routes/command.ts": "export default 1;\n",
          "jest.config.ts":
            'import setup from "./setup.ts";\nexport default { setup };\nexport const UNUSED = 1;\n',
          "playwright.config.ts": "export default {};\n",
          "setup.ts": "export default 1;\n",
          "other.config.ts": "export default {};\n",
          "tests/commands.test.ts":
            'import { FIXTURE } from "./fixture.ts";\nconsole.log(FIXTURE);\n',
          "tests/fixture.ts": "export const FIXTURE = 1;\n",
          "tests/orphan.ts": DECLARES_A_TEST,
        }),
        ...nestedCheckFiles(
          "every-test-is-imported-by-script",
          {
            "package.json":
              '{ "name": "probe", "type": "module", "imports": { "#tests/*": "./tests/*" }, "exports": { "./tests/*": "./tests/*" } }\n',
            "scripts/ci.ts": [
              'import * as wired from "../tests/wired.ts";',
              'import * as bare from "../tests/bare";',
              'const late = await import("../tests/late.ts");',
              'import * as hashed from "#tests/hashed.ts";',
              'import * as aliased from "@tests/aliased.ts";',
              'import * as named from "probe/tests/named.ts";',
              'import type { PASSES } from "../tests/typed.ts";',
              'import { type PASSES as MIXED_TYPE, PASSES as MIXED } from "../tests/mixed.ts";',
              "export const RUN = [wired, bare, late, hashed, aliased, named, MIXED];",
              "export type Run = [typeof PASSES, MIXED_TYPE];",
              "",
            ].join("\n"),
            ...Object.fromEntries(
              [
                "typed",
                "mixed",
                "hashed",
                "aliased",
                "named",
                "wired",
                "bare",
                "late",
                "orphan",
              ].map((name) => [`tests/${name}.ts`, DECLARES_A_TEST]),
            ),
            "scripts/shared/fixture.ts": "export const FIXTURE = 1;\n",
          },
          { compilerOptions: { paths: { "@tests/*": ["./tests/*"] } } },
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
      diagnostics: [
        "error: [checker-queries] cases/detects-external-consumers/tests/commands.test.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/detects-external-consumers/tests/orphan.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/detects-external-consumers/jest.config.ts:3: export-placement UnusedExport: export UNUSED is used by nothing",
        "error: [checker-queries] cases/detects-external-consumers/other.config.ts:1: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/every-test-is-imported-by-script/tests/orphan.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/every-test-is-imported-by-script/tests/typed.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/every-test-is-imported-by-script/scripts/shared/fixture.ts:1: export-placement UnusedExport: export FIXTURE is used by nothing",
      ],
    });
  }),
});

const OUTSIDE_IMPORT_MAP =
  '{ "name": "placement", "type": "module", "main": "./src/index.ts", "imports": { "#a": "./src/../../a.ts" } }\n';

export const assignsResolutionFailuresToTheCheckUsingThatLoad = Task.make({
  name: "Check places empty, unresolved and unparsable loads with the check that owns the diagnostic",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("resolver-failures-are-left-to-import-boundary-check", {
          "src/index.ts": 'export const LOAD = () => import("");\n',
        }),
        ...nestedCheckFiles("unparsable-files-are-reported", {
          "src/index.ts": 'export const GREETING = "hello";\n\nexport const FAREWELL = ;\n',
        }),
        ...nestedCheckFiles("unresolvable-import", {
          "package.json": OUTSIDE_IMPORT_MAP,
          "src/index.ts": 'import { A } from "#a";\nexport const MAIN = A;\n',
          "src/a.ts": "export const A = 1;\n",
        }),
        ...nestedCheckFiles("unresolvable-url", {
          "package.json": OUTSIDE_IMPORT_MAP,
          "src/index.ts": 'export const MAIN = new URL("#a", import.meta.url);\n',
          "src/a.ts": "export const A = 1;\n",
        }),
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
        'error: [checker-queries] cases/resolver-failures-are-left-to-import-boundary-check/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve : The specifiers must be a non-empty string. Received ""',
        "error: [checker-queries] cases/unparsable-files-are-reported/src/index.ts:3: export-placement SourceFileUnparsable: does not parse: Unexpected token",
        'error: [checker-queries] cases/unresolvable-import/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve #a: Invalid "exports" target "./src/../../a.ts" defined for \'#a\' in the package config <project>/cases/unresolvable-import/package.json',
        'error: [checker-queries] cases/unresolvable-url/src/index.ts: export-placement ModuleRequestUnresolvable: could not resolve : The specifiers must be a non-empty string. Received ""',
      ],
    });
  }),
});
