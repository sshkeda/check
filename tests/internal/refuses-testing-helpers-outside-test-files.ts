import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { installedTestingHelpers } from "../../scripts/internal/read-effect-testing-helpers.ts";
import { checkOutput } from "../shared/check-output.ts";

const SOURCE_FILE = "src/console.ts";
const TEST_FILE = "tests/console.ts";
const TEST_MODULES_FILE = "tests/effect-test-modules.ts";
const TEST_DIAGNOSTIC =
  "error: [oxlint] tests/console.ts:7:9: sshkeda(no-shared-holders): calls is written inside a function passed to Effect.sync, which can run it concurrently or later";

const TESTING_HELPER_USES = [
  'import { TestConsole } from "effect/testing";',
  'import { TestConsole as Console } from "effect/testing";',
  'import * as Testing from "effect/testing";',
  'import type { TestClock } from "effect/testing";',
  'import "effect/testing";',
  'import * as TestClock from "effect/testing/TestClock";',
  'import { layer } from "effect/testing/TestConsole";',
  'import * as TestRunner from "effect/cluster/TestRunner";',
  'import { TestRunner as InMemoryCluster } from "effect/cluster";',
  'import { RpcTest } from "effect/rpc";',
  'import { makeClient } from "effect/rpc/RpcTest";',
  'import { HttpApiTest } from "effect/http-api";',
  'import { mock as fake } from "effect/Layer";',
  'import { layerTestClient } from "effect/http/HttpServer";',
  'import { layerTest } from "@effect/platform-bun/BunHttpServer";',
  'import { BunHttpServer } from "@effect/platform-bun"; BunHttpServer.layerTest;',
  'import * as Effect from "effect"; Effect.Layer.mock;',
  'import { HttpServer } from "effect/http"; HttpServer.makeTestClient;',
  'import { Entity } from "effect/cluster"; Entity.makeTestClient;',
  'import * as Cluster from "effect/cluster"; Cluster.TestRunner.layer;',
  'import * as Cluster from "effect/cluster"; Cluster["TestRunner"].layer;',
  'import * as Cluster from "effect/cluster"; type Runner = typeof Cluster.TestRunner.layer;',
  'import type * as Http from "effect/http"; type Client = Http.HttpServer.makeTestClient;',
] as const;

const TESTING_HELPER_CASES = [
  'import { Effect, Layer } from "effect"; Layer.succeed;',
  'import { Sharding } from "effect/cluster";',
  'import * as Cluster from "effect/cluster"; Cluster.Sharding.layer;',
  'import { HttpServer } from "effect/http"; HttpServer.serve;',
  'import { BunHttpServer } from "@effect/platform-bun"; BunHttpServer.layer;',
  'import { layerTest } from "@other/platform-bun/BunHttpServer";',
  'import { TestConsole } from "./test-console.ts";',
  "const Layer = { mock: 1 }; Layer.mock;",
  'export * from "effect/Schema";',
  'export * from "effect/rpc";',
  'export { TestConsole } from "effect/testing";',
  'export { TestRunner as InMemoryCluster } from "effect/cluster";',
  'export { mock } from "effect/Layer";',
  'export * from "effect/testing";',
  'export * as Testing from "effect/testing";',
  'export * from "effect/cluster";',
  'export * as Layer from "effect/Layer";',
  'export * from "effect";',
  'export * from "@effect/platform-bun";',
  'import {} from "effect/testing";',
  'import { TestConsole } from "effect/testing";\nEffect.provide(TestConsole.layer);',
  'import { Layer } from "effect";\nLayer.mock(Service)({});',
  'import { ChatTest } from "effect/chat";',
  'import { Sharding, TestRunner } from "effect/cluster";',
  'import * as Bun from "@effect/platform-bun";\nLayer.provide(Bun.BunHttpServer.layerTest);',
  ...TESTING_HELPER_USES,
  'import { ChatTest } from "effect/chat"; ChatTest.layer;',
  'import { ChatTest } from "effect/chat"; ChatTest.conformance;',
  'import type * as GraphQL from "effect/graphql"; type Handler = GraphQL.GraphQLClient.TestHandler;',
  'import { McpTest } from "effect/ai"; McpTest.makeClient;',
  'export { conformance as testAdapter } from "effect/chat/ChatTest";',
  'import type { RpcTest } from "effect/rpc";\n\nexport const acceptRpcClient = (makeClient: typeof RpcTest.makeClient) => makeClient;',
];

const reportsTestingContext = (line: string) =>
  line.includes("ToolExited:") ||
  line.includes("sshkeda(no-testing-helpers):") ||
  line.includes("sshkeda(no-assertions):") ||
  line.includes("sshkeda(no-shared-holders):") ||
  line.includes("sshkeda(no-re-exports):") ||
  line.includes("typescript(no-import-type-side-effects):");

export const testingHelpersAndAssertionsAreAllowedOnlyInTests = Task.make({
  name: "Check confines testing helpers and assertions to tests, including every testing helper in the installed Effect declarations",
  run: Effect.gen(function* () {
    const installed = yield* installedTestingHelpers;
    const installedCases = [
      ...installed.modules.map((modulePath) => `import * as Helper from "${modulePath}";`),
      ...Object.entries(installed.exports).flatMap(([modulePath, names]) =>
        names.map((name) => `import { ${name} } from "${modulePath}";`),
      ),
    ];
    const testCode = [
      'import { expect } from "bun:test";',
      'import { TestConsole } from "effect/testing";',
      'import { Effect } from "effect";',
      "",
      "export const CHECKED = [expect, TestConsole.layer];",
      "export const SPY = Effect.suspend(() => {",
      "  const calls = { count: 0 };",
      "  return Effect.sync(() => {",
      "    calls.count += 1;",
      "  });",
      "});",
      "",
    ].join("\n");
    const sampleFiles = Object.fromEntries(
      TESTING_HELPER_CASES.map((code, index) => [`src/samples/case-${index}.ts`, code]),
    );
    const installedFiles = Object.fromEntries(
      installedCases.map((code, index) => [`src/installed/case-${index}.ts`, code]),
    );
    const testModulesCode = [
      'import type * as McpTest from "effect/ai/McpTest";',
      'import { ChatTest } from "effect/chat";',
      'import * as Cluster from "effect/cluster";',
      'import { RpcTest } from "effect/rpc";',
      "",
      "export const acceptMcpClient = (makeClient: typeof McpTest.makeClient) => makeClient;",
      "export const testLayers = () => [ChatTest.layer, Cluster.TestRunner.layer, RpcTest.makeClient];",
      "",
    ].join("\n");
    const { status, tasks, diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ...sampleFiles,
        ...installedFiles,
        [SOURCE_FILE]: testCode,
        [TEST_FILE]: testCode,
        [TEST_MODULES_FILE]: testModulesCode,
      },
    });
    expect(diagnostics.filter((line) => line.includes(`[oxlint] ${TEST_FILE}:`))).toEqual([
      TEST_DIAGNOSTIC,
    ]);
    expect(diagnostics.filter((line) => line.includes(`[oxlint] ${TEST_MODULES_FILE}:`))).toEqual(
      [],
    );
    const output = {
      status,
      tasks,
      diagnostics: diagnostics.filter((line) => reportsTestingContext(line)),
    };
    expect(output).toEqual({
      status: 1,
      tasks: {
        oxlint: "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/console.ts:1:10: sshkeda(no-assertions): asserts with expect from bun:test outside tests/",
        "error: [oxlint] src/console.ts:2:29: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/console.ts:7:9: sshkeda(no-shared-holders): calls is written inside a function passed to Effect.sync, which can run it concurrently or later",
        "error: [oxlint] src/installed/case-0.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/ai/McpTest outside tests/",
        "error: [oxlint] src/installed/case-1.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/chat/ChatTest outside tests/",
        "error: [oxlint] src/installed/case-10.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper Layer.mock outside tests/",
        "error: [oxlint] src/installed/case-11.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper Entity.makeTestClient outside tests/",
        "error: [oxlint] src/installed/case-12.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper GraphQLClient.TestCallOptions outside tests/",
        "error: [oxlint] src/installed/case-13.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper GraphQLClient.TestHandler outside tests/",
        "error: [oxlint] src/installed/case-14.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper GraphQLClient.TestHandlers outside tests/",
        "error: [oxlint] src/installed/case-15.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper GraphQLClient.layerTest outside tests/",
        "error: [oxlint] src/installed/case-16.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper GraphQLClient.makeTest outside tests/",
        "error: [oxlint] src/installed/case-17.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper HttpServer.layerServices outside tests/",
        "error: [oxlint] src/installed/case-18.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper HttpServer.layerTestClient outside tests/",
        "error: [oxlint] src/installed/case-19.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper HttpServer.makeTestClient outside tests/",
        "error: [oxlint] src/installed/case-2.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/installed/case-20.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper BunHttpServer.layerTest outside tests/",
        "error: [oxlint] src/installed/case-3.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/http-api/HttpApiTest outside tests/",
        "error: [oxlint] src/installed/case-4.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/rpc/RpcTest outside tests/",
        "error: [oxlint] src/installed/case-5.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/installed/case-6.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/installed/case-7.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/installed/case-8.ts:1:25: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/installed/case-9.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper Layer.PartialEffectful outside tests/",
        "error: [oxlint] src/samples/case-10.ts:1:1: sshkeda(no-re-exports): export from effect/testing re-exports another module",
        "error: [oxlint] src/samples/case-11.ts:1:1: sshkeda(no-re-exports): export from effect/cluster re-exports another module",
        "error: [oxlint] src/samples/case-12.ts:1:1: sshkeda(no-re-exports): export from effect/Layer re-exports another module",
        "error: [oxlint] src/samples/case-13.ts:1:1: sshkeda(no-re-exports): export * from effect/testing re-exports another module",
        "error: [oxlint] src/samples/case-14.ts:1:1: sshkeda(no-re-exports): export * as Testing from effect/testing re-exports another module",
        "error: [oxlint] src/samples/case-15.ts:1:1: sshkeda(no-re-exports): export * from effect/cluster re-exports another module",
        "error: [oxlint] src/samples/case-16.ts:1:1: sshkeda(no-re-exports): export * as Layer from effect/Layer re-exports another module",
        "error: [oxlint] src/samples/case-17.ts:1:1: sshkeda(no-re-exports): export * from effect re-exports another module",
        "error: [oxlint] src/samples/case-18.ts:1:1: sshkeda(no-re-exports): export * from @effect/platform-bun re-exports another module",
        "error: [oxlint] src/samples/case-19.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.",
        "error: [oxlint] src/samples/case-20.ts:1:29: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-21.ts:2:1: sshkeda(no-testing-helpers): uses Effect's testing helper Layer.mock outside tests/",
        "error: [oxlint] src/samples/case-22.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/chat/ChatTest outside tests/",
        "error: [oxlint] src/samples/case-23.ts:1:20: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/samples/case-24.ts:2:15: sshkeda(no-testing-helpers): uses Effect's testing helper BunHttpServer.layerTest outside tests/",
        "error: [oxlint] src/samples/case-25.ts:1:29: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-26.ts:1:40: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-27.ts:1:26: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-28.ts:1:32: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-29.ts:1:8: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-30.ts:1:28: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-31.ts:1:23: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
        "error: [oxlint] src/samples/case-32.ts:1:29: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/samples/case-33.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/samples/case-34.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/rpc/RpcTest outside tests/",
        "error: [oxlint] src/samples/case-35.ts:1:28: sshkeda(no-testing-helpers): uses Effect's testing helper effect/rpc/RpcTest outside tests/",
        "error: [oxlint] src/samples/case-36.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/http-api/HttpApiTest outside tests/",
        "error: [oxlint] src/samples/case-37.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper Layer.mock outside tests/",
        "error: [oxlint] src/samples/case-38.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper HttpServer.layerTestClient outside tests/",
        "error: [oxlint] src/samples/case-39.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper BunHttpServer.layerTest outside tests/",
        "error: [oxlint] src/samples/case-40.ts:1:55: sshkeda(no-testing-helpers): uses Effect's testing helper BunHttpServer.layerTest outside tests/",
        "error: [oxlint] src/samples/case-41.ts:1:35: sshkeda(no-testing-helpers): uses Effect's testing helper Layer.mock outside tests/",
        "error: [oxlint] src/samples/case-42.ts:1:43: sshkeda(no-testing-helpers): uses Effect's testing helper HttpServer.makeTestClient outside tests/",
        "error: [oxlint] src/samples/case-43.ts:1:42: sshkeda(no-testing-helpers): uses Effect's testing helper Entity.makeTestClient outside tests/",
        "error: [oxlint] src/samples/case-44.ts:1:44: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/samples/case-45.ts:1:44: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/samples/case-46.ts:1:65: sshkeda(no-testing-helpers): uses Effect's testing helper effect/cluster/TestRunner outside tests/",
        "error: [oxlint] src/samples/case-47.ts:1:57: sshkeda(no-testing-helpers): uses Effect's testing helper HttpServer.makeTestClient outside tests/",
        "error: [oxlint] src/samples/case-48.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/chat/ChatTest outside tests/",
        "error: [oxlint] src/samples/case-49.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/chat/ChatTest outside tests/",
        "error: [oxlint] src/samples/case-50.ts:1:64: sshkeda(no-testing-helpers): uses Effect's testing helper GraphQLClient.TestHandler outside tests/",
        "error: [oxlint] src/samples/case-51.ts:1:10: sshkeda(no-testing-helpers): uses Effect's testing helper effect/ai/McpTest outside tests/",
        "error: [oxlint] src/samples/case-52.ts:1:1: sshkeda(no-re-exports): export from effect/chat/ChatTest re-exports another module",
        "error: [oxlint] src/samples/case-53.ts:1:15: sshkeda(no-testing-helpers): uses Effect's testing helper effect/rpc/RpcTest outside tests/",
        "error: [oxlint] src/samples/case-8.ts:1:1: sshkeda(no-re-exports): export * from effect/Schema re-exports another module",
        "error: [oxlint] src/samples/case-9.ts:1:1: sshkeda(no-re-exports): export * from effect/rpc re-exports another module",
        TEST_DIAGNOSTIC,
      ],
    });
  }),
});

export const onlyScriptsImportTestHome = Task.make({
  name: "only scripts/ and tests/ files import tests, while src imports are TestImported",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "tests/console.ts":
          'export { TestConsole } from "effect/testing";\nexport const HELPER = 1;\n',
        "tests/uses-console.ts":
          'import { HELPER } from "./console.ts";\nexport const USED = HELPER;\n',
        "scripts/ci.ts":
          'import { HELPER } from "../tests/console.ts";\nexport const RUN = HELPER;\n',
        "scripts/shared/helpers.ts":
          'export { TestConsole } from "../../tests/console.ts";\nexport const SHARED = 1;\n',
        [SOURCE_FILE]:
          'import { HELPER } from "../tests/console.ts";\nexport const USED = HELPER;\n',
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
        "error: [checker-queries] src/console.ts:1: import-boundaries TestImported: imports tests/console.ts, but only scripts/ and tests/ may import tests/",
        "error: [checker-queries] tests/uses-console.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] scripts/shared/helpers.ts:1: export-placement UnusedExport: export TestConsole is used by nothing",
        "error: [checker-queries] scripts/shared/helpers.ts:2: export-placement UnusedExport: export SHARED is used by nothing",
        "error: [checker-queries] src/console.ts:2: export-placement UnusedExport: export USED is used by nothing",
      ],
    });
  }),
});
