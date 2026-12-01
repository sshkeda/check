export const EFFECT_TESTING_HELPERS = {
  modules: [
    "effect/ai/McpTest",
    "effect/chat/ChatTest",
    "effect/cluster/TestRunner",
    "effect/http-api/HttpApiTest",
    "effect/rpc/RpcTest",
    "effect/testing",
    "effect/testing/TestClock",
    "effect/testing/TestConsole",
    "effect/testing/TestSchema",
  ],
  exports: {
    "effect/Layer": ["PartialEffectful", "mock"],
    "effect/cluster/Entity": ["makeTestClient"],
    "effect/graphql/GraphQLClient": [
      "TestCallOptions",
      "TestHandler",
      "TestHandlers",
      "layerTest",
      "makeTest",
    ],
    "effect/http/HttpServer": ["layerServices", "layerTestClient", "makeTestClient"],
    "@effect/platform-bun/BunHttpServer": ["layerTest"],
  },
} as const;
