import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const TASK_IMPORTS = 'import { Task } from "@sshkeda/task";\nimport { Effect } from "effect";\n';

export const recognizesTaskEntryPoints = Task.make({
  name: "Check counts Task default exports through direct imports and transparent wrappers",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("a-default-export-that-makes-tasks-is-run-from-outside", {
          ".gitignore": "node_modules\n",
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/warm.ts": `${TASK_IMPORTS}export default Task.make({ name: "warm", run: Effect.void });\n`,
          "src/internal/helper.ts": "export const HELPER = 1;\n",
          "src/internal/tested.ts": "export const TESTED = 1;\n",
          "src/internal/batch.ts": [
            'import { Task as Tasks } from "@sshkeda/task";',
            'import { Effect } from "effect";',
            'import { HELPER } from "./helper.ts";',
            'const first = Tasks.make({ name: "first", run: Effect.log(HELPER) });',
            "export default Tasks.all([first]);",
            "",
          ].join("\n"),
          "scripts/internal/release.ts": [
            'import * as TaskModule from "@sshkeda/task";',
            'import { Effect } from "effect";',
            'const release = TaskModule.Task.make({ name: "release", run: Effect.void });',
            "export default TaskModule.Task.allSettled([release]);",
            "",
          ].join("\n"),
          "tests/suite.ts": [
            `${TASK_IMPORTS}import { TESTED } from "../src/internal/tested.ts";`,
            'const tested = Task.make({ name: "tested", run: Effect.log(TESTED) });',
            "export default Task.all([tested]);",
            "",
          ].join("\n"),
          "src/internal/plain.ts": "const make = () => 1;\nexport default make();\n",
          "src/internal/command.ts": `${TASK_IMPORTS}export default Task.exec("git", ["status"]);\n`,
          "src/internal/local.ts":
            'const Task = { make: (definition: { readonly name: string }) => definition.name };\nexport default Task.make({ name: "local" });\n',
          "src/internal/task-again.ts": 'export { Task } from "@sshkeda/task";\n',
          "src/internal/via-local.ts":
            'import { Effect } from "effect";\nimport { Task } from "./task-again.ts";\nexport default Task.make({ name: "via local", run: Effect.void });\n',
          "node_modules/barrel/package.json":
            '{ "name": "barrel", "type": "module", "main": "index.js" }\n',
          "node_modules/barrel/index.js": 'export * from "@sshkeda/task";\n',
          "src/internal/via-barrel.ts":
            'import { Effect } from "effect";\nimport { Task } from "barrel";\nexport default Task.make({ name: "via barrel", run: Effect.void });\n',
          "node_modules/impostor/package.json":
            '{ "name": "impostor", "type": "module", "main": "index.js" }\n',
          "node_modules/impostor/index.js":
            'export * from "@sshkeda/task";\nexport const Task = { make: () => 1 };\n',
          "src/internal/via-impostor.ts":
            'import { Task } from "impostor";\nexport default Task.make({ name: "via impostor" });\n',
        }),
        ...nestedCheckFiles("a-task-default-export-is-recognised-through-transparent-wrappers", {
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/satisfied.ts": `${TASK_IMPORTS}export default Task.make({ name: "satisfied", run: Effect.void }) satisfies Task.Task<void>;\n`,
          "src/internal/parenthesized.ts": `${TASK_IMPORTS}export default (Task.make({ name: "parenthesized", run: Effect.void }));\n`,
          "src/internal/parenthesized-callee.ts": `${TASK_IMPORTS}export default (Task.make)({ name: "parenthesized callee", run: Effect.void });\n`,
        }),
        ...nestedCheckFiles(
          "a-task-default-export-is-recognised-when-another-import-cannot-be-followed",
          {
            ".gitignore": "node_modules\n",
            "src/index.ts": "export const MAIN = 1;\n",
            "node_modules/bridge/package.json":
              '{ "name": "bridge", "type": "module", "main": "index.js" }\n',
            "node_modules/bridge/index.js": 'export { Factory } from "broken";\n',
            "node_modules/broken/package.json":
              '{ "name": 5, "type": "module", "main": "index.js" }\n',
            "node_modules/broken/index.js": "export const Factory = { make: () => 1 };\n",
            "src/internal/bridged.ts": [
              'import { Task } from "@sshkeda/task";',
              'import { Effect } from "effect";',
              'import { Factory } from "bridge";',
              'export default Task.make({ name: "bridged", run: Effect.log(Factory.make()) });',
              "",
            ].join("\n"),
          },
        ),
        ...nestedCheckFiles("tasks-own-package-recognises-its-task-imported-by-name", {
          "package.json":
            '{ "name": "@sshkeda/task", "type": "module", "main": "./src/index.ts", "exports": { ".": "./src/index.ts" } }\n',
          "src/index.ts":
            "export const Task = { make: (definition: { readonly name: string }) => definition.name };\n",
          "src/internal/demo.ts":
            'import { Task } from "@sshkeda/task";\nexport default Task.make({ name: "demo" });\n',
        }),
        ...nestedCheckFiles("an-export-only-task-default-export-references-is-unused", {
          "src/index.ts": "export const MAIN = 1;\n",
          "src/internal/inline.ts": [
            `${TASK_IMPORTS}export const child = Task.make({ name: "inline child", run: Effect.void });`,
            'export default Task.make({ name: "inline parent", run: Task.all([child]) });',
            "",
          ].join("\n"),
          "src/internal/local.ts": [
            `${TASK_IMPORTS}export const child = Task.make({ name: "local child", run: Effect.void });`,
            "const body = Task.all([child]);",
            'export default Task.make({ name: "local parent", run: body });',
            "",
          ].join("\n"),
          "src/internal/mates.ts": [
            `${TASK_IMPORTS}export const child = Task.make({ name: "mates child", run: Effect.void }), UNUSED = 1;`,
            'export default Task.make({ name: "mates parent", run: child });',
            "",
          ].join("\n"),
          "src/internal/destructured.ts": [
            `${TASK_IMPORTS}const pair = { a: 1, b: undefined };`,
            "export const { a, b = a } = pair;",
            'export default Task.make({ name: "destructured", run: Effect.log(b) });',
            "",
          ].join("\n"),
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
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/tests/suite.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/command.ts:3: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/local.ts:2: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/plain.ts:2: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/task-again.ts:1: export-placement UnusedExport: export Task is used only by unreached code, such as src/internal/via-local.ts",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/tested.ts:1: export-placement TestOnlyExport: export TESTED is used only by tests",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/via-barrel.ts:3: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/via-impostor.ts:2: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/a-default-export-that-makes-tasks-is-run-from-outside/src/internal/via-local.ts:3: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] cases/an-export-only-task-default-export-references-is-unused/src/internal/destructured.ts:4: export-placement UnusedExport: export a is used by nothing",
        "error: [checker-queries] cases/an-export-only-task-default-export-references-is-unused/src/internal/destructured.ts:4: export-placement UnusedExport: export b is used by nothing",
        "error: [checker-queries] cases/an-export-only-task-default-export-references-is-unused/src/internal/inline.ts:3: export-placement UnusedExport: export child is used by nothing",
        "error: [checker-queries] cases/an-export-only-task-default-export-references-is-unused/src/internal/local.ts:3: export-placement UnusedExport: export child is used by nothing",
        "error: [checker-queries] cases/an-export-only-task-default-export-references-is-unused/src/internal/mates.ts:3: export-placement UnusedExport: export child is used by nothing",
        "error: [checker-queries] cases/an-export-only-task-default-export-references-is-unused/src/internal/mates.ts:3: export-placement UnusedExport: export UNUSED is used by nothing",
      ],
    });
  }),
});

export const followsEveryRecognizedLoad = Task.make({
  name: "Check counts named and type imports, URLs, Worker and Bun build entries and preloads",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("every-kind-of-import-counts-as-use", {
          "src/index.ts": [
            'import * as Everything from "./internal/namespace.ts";',
            'import type { Shape } from "./internal/types.ts";',
            'export const lazy = () => import("./internal/dynamic.ts");',
            'export const required = require("./internal/required.ts");',
            'export type Imported = import("./internal/imported-type.ts").Imported;',
            'export const worker = new URL("./internal/worker.ts", import.meta.url);',
            "export const MAIN: Shape = Everything;",
            "",
          ].join("\n"),
          "src/internal/namespace.ts": "export const A = 1;\nexport const B = 2;\n",
          "src/internal/types.ts": "export type Shape = object;\n",
          "src/internal/dynamic.ts": "export const DYNAMIC = 1;\n",
          "src/internal/required.ts": "export const REQUIRED = 1;\n",
          "src/internal/imported-type.ts": "export type Imported = string;\n",
          "src/internal/worker.ts": "export const WORKER = 1;\n",
        }),
        ...nestedCheckFiles("a-qualified-import-type-uses-only-export-it-names", {
          "src/index.ts": [
            'export type Named = import("./internal/named.ts").Named;',
            'export type Inner = import("./internal/nested.ts").Space.Inner;',
            'export type Whole = typeof import("./internal/whole.ts");',
            "",
          ].join("\n"),
          "src/internal/named.ts": "export type Named = string;\nexport type Unnamed = number;\n",
          "src/internal/nested.ts":
            "export namespace Space {\n  export type Inner = string;\n}\nexport type Outer = number;\n",
          "src/internal/whole.ts": "export const FIRST = 1;\nexport const SECOND = 2;\n",
        }),
        ...nestedCheckFiles("a-new-url-uses-every-export-and-worker-none", {
          "src/index.ts": [
            'export const STACK = new URL("./internal/stack.ts", import.meta.url);',
            'export const THREAD = new Worker(new URL("./internal/thread.ts", import.meta.url));',
            "",
          ].join("\n"),
          "src/internal/stack.ts": "export default { name: 1 };\n",
          "src/internal/thread.ts": "export const THREAD_EXPORT = 1;\n",
        }),
        ...nestedCheckFiles(
          "only-recognized-loads-are-reached",
          {
            "package.json":
              '{ "name": "placement", "type": "module", "main": "./src/index.ts", "bin": { "placement": "./src/cli/main.ts" }, "exports": { "./jobs/*": "./src/jobs/*.ts", "./jobs/hidden": null } }\n',
            "bunfig.toml": [
              '# preload = ["./src/dead/dead.ts"]',
              'preload = ["./src/preload/setup.ts"]',
              "[test]",
              'preload = "./src/preload/test-setup.ts"',
              "",
            ].join("\n"),
            "src/preload/test-setup.ts": "export const TEST_SETUP = 1;\n",
            "src/jobs/hidden.ts": "export const HIDDEN = 1;\n",
            "src/index.ts": [
              "export const lazy = () => import(`./internal/load.ts`);",
              'export const worker = new URL("./internal/run.ts", import.meta.url);',
              "",
            ].join("\n"),
            "src/cli/main.ts": "export const CLI = 1;\n",
            "src/jobs/listed.ts": "export const LISTED = 1;\n",
            "src/preload/setup.ts": "export const SETUP = 1;\n",
            "src/internal/load.ts": "export const LAZY = 1;\n",
            "src/internal/run.ts": "export const WORKER = 1;\n",
            "src/dead/dead.ts": "export const DEAD = 1;\n",
            "src/granted/granted.ts": "export const GRANTED = 1;\n",
            "scripts/build.ts":
              'export const ENTRY_POINTS = ["./src/dead/dead.ts", "src/dead/dead.ts"];\n',
            "tests/paths.ts":
              'export const LOADED = new URL("../src/granted/granted.ts", import.meta.url);\n',
          },
          { lintConfig: '{ "src/granted/granted.ts": { permissions: ["usesSqlDatabases"] } }' },
        ),
        ...nestedCheckFiles("bun-build-entrypoints-use-their-files", {
          "src/index.ts": "export const MAIN = 1;\n",
          "scripts/build.ts": [
            "export const BUILT = Bun.build({",
            '  entrypoints: ["apps/edge/worker.ts", "./apps/edge/page.ts"],',
            '  outdir: "dist",',
            "});",
            "",
          ].join("\n"),
          "apps/edge/worker.ts": "export default { fetch: () => 1 };\n",
          "apps/edge/page.ts": "export const PAGE = 1;\n",
          "apps/edge/unbuilt.ts": "export const UNBUILT = 1;\n",
        }),
        ...nestedCheckFiles("url-build-entries-and-config-files-are-exact", {
          "src/index.ts": [
            "export const BUILT = Bun.build({",
            '  entrypoints: [new URL("./internal/run.ts", import.meta.url).pathname],',
            "});",
            'export const NAMED_CONFIG = new URL("./internal/app.config.ts", import.meta.url);',
            "",
          ].join("\n"),
          "src/internal/run.ts": "export const RUN = 1;\n",
          "app.config.ts": "export const ROOT = 1;\n",
          "src/feature/app.config.ts": "export const NESTED = 1;\n",
          "src/internal/app.config.ts": "export const NAMED = 1;\n",
        }),
        ...nestedCheckFiles("shorthand-and-renamed-bindings-resolve-to-their-values", {
          "src/index.ts": [
            'import api from "./internal/api.ts";',
            'import { run } from "./internal/run.ts";',
            "export const MAIN = [api, run];",
            "",
          ].join("\n"),
          "src/internal/api.ts": [
            "export const get = () => 1;",
            "export const put = () => 2;",
            "export default { get, put };",
            "",
          ].join("\n"),
          "src/internal/run.ts": [
            "const source = { limit: 1, other: 2 };",
            "export const { limit: other, other: limit } = source;",
            "export const run = { limit, total: other };",
            "",
          ].join("\n"),
        }),
        ...nestedCheckFiles("worker-preloads-are-reached", {
          "src/index.ts": [
            'import { fileURLToPath } from "node:url";',
            "const OPTIONS = {",
            '  preload: [new URL("./internal/named.ts", import.meta.url).href],',
            "};",
            'export const NAMED = new Worker(new URL("./internal/thread.ts", import.meta.url), OPTIONS);',
            "export const start = (empty: boolean) =>",
            '  new Worker(new URL("./internal/thread.ts", import.meta.url), {',
            "    ...(empty",
            "      ? {}",
            '      : { preload: [fileURLToPath(new URL("./internal/spread.ts", import.meta.url))] }),',
            "  });",
            "",
          ].join("\n"),
          "src/internal/thread.ts": "console.info(1);\n",
          "src/internal/named.ts":
            'import { NAMED_HELP } from "./help.ts";\nconsole.info(NAMED_HELP);\n',
          "src/internal/spread.ts":
            'import { SPREAD_HELP } from "./help.ts";\nconsole.info(SPREAD_HELP);\n',
          "src/internal/help.ts": "export const NAMED_HELP = 1;\nexport const SPREAD_HELP = 2;\n",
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
        "error: [checker-queries] cases/a-new-url-uses-every-export-and-worker-none/src/internal/thread.ts:1: export-placement UnusedExport: export THREAD_EXPORT is used by nothing",
        "error: [checker-queries] cases/a-qualified-import-type-uses-only-export-it-names/src/internal/named.ts:2: export-placement UnusedExport: export Unnamed is used by nothing",
        "error: [checker-queries] cases/a-qualified-import-type-uses-only-export-it-names/src/internal/nested.ts:4: export-placement UnusedExport: export Outer is used by nothing",
        "error: [checker-queries] cases/bun-build-entrypoints-use-their-files/apps/edge/unbuilt.ts:1: export-placement UnusedExport: export UNBUILT is used by nothing",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/tests/paths.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/src/cli/main.ts:1: export-placement UnusedExport: export CLI is used by nothing",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/src/dead/dead.ts:1: export-placement UnusedExport: export DEAD is used by nothing",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/src/granted/granted.ts:1: export-placement TestOnlyExport: export GRANTED is used only by tests",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/src/jobs/hidden.ts:1: export-placement UnusedExport: export HIDDEN is used by nothing",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/src/preload/setup.ts:1: export-placement UnusedExport: export SETUP is used by nothing",
        "error: [checker-queries] cases/only-recognized-loads-are-reached/src/preload/test-setup.ts:1: export-placement UnusedExport: export TEST_SETUP is used by nothing",
        "error: [checker-queries] cases/url-build-entries-and-config-files-are-exact/app.config.ts:1: export-placement UnusedExport: export ROOT is used by nothing",
        "error: [checker-queries] cases/url-build-entries-and-config-files-are-exact/src/feature/app.config.ts:1: export-placement UnusedExport: export NESTED is used by nothing",
        "error: [checker-queries] cases/url-build-entries-and-config-files-are-exact/src/internal/run.ts:1: export-placement UnusedExport: export RUN is used by nothing",
      ],
    });
  }),
});

export const countsReachableUsers = Task.make({
  name: "Check counts reachable users, lexical uses and import cycles",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("same-file-users-keep-exports-in-place", {
          "src/index.ts": [
            'import { Rpcs } from "./internal/rpc.ts";',
            'import { decoded } from "./internal/schema.ts";',
            "export const MAIN = [Rpcs, decoded];",
            "",
          ].join("\n"),
          "src/internal/rpc.ts": [
            "export const Request = { tag: 'Request' };",
            "export const Rpcs = { requests: [Request] };",
            "",
          ].join("\n"),
          "src/internal/schema.ts": [
            "export const Shape = { tag: 'Shape' };",
            "const decode = (input: unknown) => [Shape, input];",
            "export const decoded = decode(1);",
            "",
          ].join("\n"),
          "src/server/server.ts": [
            'import { Request } from "../internal/rpc.ts";',
            'import { Shape } from "../internal/schema.ts";',
            "export const SERVER = [Request, Shape];",
            "",
          ].join("\n"),
        }),
        ...nestedCheckFiles("shadowed-names-are-not-same-file-uses", {
          "src/index.ts": 'import { RUN } from "./internal/tools.ts";\nexport const MAIN = RUN;\n',
          "src/internal/tools.ts": [
            "export const SHADOWED = 1;",
            "export const PREFIX = 'TASK';",
            "const read = (SHADOWED: number) => SHADOWED;",
            "const local = () => { const SHADOWED = 2; return SHADOWED; };",
            "const caught = () => { try { return 1; } catch (SHADOWED) { return SHADOWED; } };",
            "export const Shape = { size: 1 };",
            "function generic<Shape>(value: Shape): Shape { return value; }",
            `const name = \`\${PREFIX}_STATE\`;`,
            "export const RUN = [read, local, caught, name, generic];",
            "",
          ].join("\n"),
          "tests/tools.ts":
            'import { PREFIX } from "../src/internal/tools.ts";\nexport const CHECKED = PREFIX;\n',
        }),
        ...nestedCheckFiles("only-reachable-users-count", {
          "src/index.ts": 'import { LIVE } from "./internal/live.ts";\nexport const MAIN = LIVE;\n',
          "src/internal/live.ts": 'import { HELP } from "./help.ts";\nexport const LIVE = HELP;\n',
          "src/internal/help.ts": "export const HELP = 1;\n",
          "src/dead/first.ts":
            'import { SECOND } from "./second.ts";\nexport const FIRST = SECOND;\n',
          "src/dead/second.ts":
            'import { FIRST } from "./first.ts";\nexport const SECOND = () => FIRST;\n',
          "src/lazy/one.ts": 'export const ONE = () => import("./two.ts");\n',
          "src/lazy/two.ts": 'export const TWO = () => import("./one.ts");\n',
        }),
        ...nestedCheckFiles("own-file-production-use-is-production-use", {
          "src/index.ts":
            'import { handle } from "./internal/service.ts";\nexport const MAIN = handle;\n',
          "src/internal/service.ts": [
            "export const permits = (count: number) => count > 0;",
            "export const handle = (count: number) => (permits(count) ? 1 : 0);",
            "export const tested = 1;",
            "",
          ].join("\n"),
          "tests/service.ts":
            'import { permits, tested } from "../src/internal/service.ts";\nexport const CHECKED = [permits, tested];\n',
        }),
        ...nestedCheckFiles("files-in-import-cycles-are-placed-like-any-other", {
          "src/index.ts": [
            'import { B } from "./sub/index.ts";',
            'import { D } from "./gamma/index.ts";',
            "export const MAIN = [B, D];",
            "",
          ].join("\n"),
          "src/a.ts": 'import { B } from "./sub/index.ts";\nexport const A = () => B;\n',
          "src/sub/index.ts": 'import { A } from "../a.ts";\nexport const B = () => A;\n',
          "src/gamma/index.ts":
            'import { E } from "../delta/index.ts";\nexport const D = () => E;\n',
          "src/delta/index.ts":
            'import { D } from "../gamma/index.ts";\nexport const E = () => D;\n',
        }),
        ...nestedCheckFiles(
          "jsx-same-file-use",
          {
            "package.json":
              '{ "name": "placement", "type": "module", "main": "./src/index.tsx" }\n',
            "src/index.tsx":
              'import { Page } from "./internal/page.tsx";\nexport const MAIN = Page;\n',
            "src/internal/page.tsx": [
              "export const Button = () => null;",
              "export const Page = () => <Button />;",
              "",
            ].join("\n"),
          },
          { compilerOptions: { jsx: "preserve" } },
        ),
        ...nestedCheckFiles(
          "files-outside-the-program",
          {
            "package.json": '{ "name": "placement", "type": "module", "main": "./src/index.ts" }\n',
            "src/index.ts":
              'import { MAIN } from "./internal/main.ts";\nexport const ENTRY = MAIN;\n',
            "src/internal/main.ts": "export const MAIN = 1;\nexport const BUILT = 2;\n",
            "src/internal/shape.ts": "export interface Shape {\n  readonly size: number;\n}\n",
            "src/types/globals.d.ts":
              'import type { Shape } from "../internal/shape.ts";\nexport type Shapes = ReadonlyArray<Shape>;\n',
            "tools/generate.ts":
              'import { BUILT } from "../src/internal/main.ts";\nexport const GENERATED = BUILT;\n',
          },
          { include: ["src/**/*.ts"] },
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
        "error: [checker-queries] cases/files-in-import-cycles-are-placed-like-any-other/src/a.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/files-outside-the-program/src/types/globals.d.ts:1: import-boundaries PrivateCodeImported: imports src/internal/shape.ts, which is private to src/: only its index and files in src/internal/ may import it",
        "error: [checker-queries] cases/files-outside-the-program/tools/generate.ts:1: import-boundaries ModuleInternalsImported: imports src/internal/main.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/files-outside-the-program/src/internal/main.ts:2: export-placement UnusedExport: export BUILT is used only by unreached code, such as tools/generate.ts",
        "error: [checker-queries] cases/files-outside-the-program/tools/generate.ts:2: export-placement UnusedExport: export GENERATED is used by nothing",
        "error: [checker-queries] cases/only-reachable-users-count/src/dead/first.ts:2: export-placement UnusedExport: export FIRST is used only by unreached code, such as src/dead/second.ts",
        "error: [checker-queries] cases/only-reachable-users-count/src/dead/second.ts:2: export-placement UnusedExport: export SECOND is used only by unreached code, such as src/dead/first.ts",
        "error: [checker-queries] cases/only-reachable-users-count/src/lazy/one.ts:1: export-placement UnusedExport: export ONE is used only by unreached code, such as src/lazy/two.ts",
        "error: [checker-queries] cases/only-reachable-users-count/src/lazy/two.ts:1: export-placement UnusedExport: export TWO is used only by unreached code, such as src/lazy/one.ts",
        "error: [checker-queries] cases/own-file-production-use-is-production-use/tests/service.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/own-file-production-use-is-production-use/src/internal/service.ts:3: export-placement TestOnlyExport: export tested is used only by tests",
        "error: [checker-queries] cases/same-file-users-keep-exports-in-place/src/server/server.ts:1: import-boundaries PrivateCodeImported: imports src/internal/rpc.ts, which is private to src/: only its index and files in src/internal/ may import it",
        "error: [checker-queries] cases/same-file-users-keep-exports-in-place/src/server/server.ts:2: import-boundaries PrivateCodeImported: imports src/internal/schema.ts, which is private to src/: only its index and files in src/internal/ may import it",
        "error: [checker-queries] cases/same-file-users-keep-exports-in-place/src/internal/schema.ts:1: export-placement UnusedExport: export Shape is used only by unreached code, such as src/server/server.ts",
        "error: [checker-queries] cases/same-file-users-keep-exports-in-place/src/server/server.ts:3: export-placement UnusedExport: export SERVER is used by nothing",
        "error: [checker-queries] cases/shadowed-names-are-not-same-file-uses/tests/tools.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] cases/shadowed-names-are-not-same-file-uses/src/internal/tools.ts:1: export-placement UnusedExport: export SHADOWED is used by nothing",
        "error: [checker-queries] cases/shadowed-names-are-not-same-file-uses/src/internal/tools.ts:6: export-placement UnusedExport: export Shape is used by nothing",
      ],
    });
  }),
});
