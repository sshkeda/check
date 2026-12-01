import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { declaredMembersBan, effectMembersBan } from "./describe-permission-ban-patterns.ts";
import { TRUSTS_UNVERIFIED_TYPES, HANDLES_EVERY_FAILURE } from "./register-permission-grants.ts";

export const SCHEMA_DECLARATION_OPERATIONS = ["declare", "declareConstructor"] as const;

const CATCH_ALLS = ["catch", "catchCause", "catchDefect"] as const;
const PREDICATE_CATCHES = ["catchIf", "catchFilter", "catchCauseIf", "catchCauseFilter"] as const;
const IGNORES = ["ignore", "ignoreCause"] as const;
const FIBER_COLLECTION_RUNNERS = [
  "makeRuntime",
  "makeRuntimePromise",
  "run",
  "runtime",
  "runtimePromise",
] as const;

export const OPERATIONS_THAT_HANDLE_UNNAMED_FAILURES = {
  Effect: [
    ...CATCH_ALLS,
    ...PREDICATE_CATCHES,
    ...IGNORES,
    "catchEager",
    "eventually",
    "exit",
    "firstSuccessOf",
    "flip",
    "forkChild",
    "forkIn",
    "forkScoped",
    "isFailure",
    "isSuccess",
    "match",
    "matchCause",
    "matchCauseEager",
    "matchCauseEffect",
    "matchCauseEffectEager",
    "matchEager",
    "matchEffect",
    "option",
    "orElseSucceed",
    "partition",
    "race",
    "raceAll",
    "repeatOrElse",
    "result",
    "retryOrElse",
    "runCallback",
    "runCallbackWith",
    "runFork",
    "runForkWith",
    "runPromise",
    "runPromiseExit",
    "runPromiseExitWith",
    "runPromiseWith",
    "runSync",
    "runSyncExit",
    "runSyncExitWith",
    "runSyncWith",
    "sandbox",
    "validate",
  ],
  Stream: [
    ...CATCH_ALLS,
    ...PREDICATE_CATCHES,
    ...IGNORES,
    "orElseSucceed",
    "race",
    "raceAll",
    "result",
    "callback",
    "runIntoPubSub",
    "runIntoQueue",
    "toAsyncIterable",
    "toAsyncIterableEffect",
    "toAsyncIterableWith",
    "toPubSub",
    "toPubSubTake",
    "toQueue",
    "toReadableStream",
    "toReadableStreamEffect",
    "toReadableStreamWith",
  ],
  Channel: [
    ...CATCH_ALLS,
    ...PREDICATE_CATCHES,
    ...IGNORES,
    "callback",
    "callbackArray",
    "runIntoPubSub",
    "runIntoPubSubArray",
    "runIntoQueue",
    "runIntoQueueArray",
    "toPubSub",
    "toPubSubArray",
    "toPubSubTake",
    "toQueue",
    "toQueueArray",
  ],
  Layer: ["catch", "catchCause"],
  Sink: ["catch", "catchCause", "orElse"],
  Fiber: ["await", "awaitAll"],
  Pull: ["matchEffect"],
  Deferred: ["complete", "into"],
  Queue: ["into", "poll", "takeUnsafe"],
  FiberSet: FIBER_COLLECTION_RUNNERS,
  FiberMap: FIBER_COLLECTION_RUNNERS,
  FiberHandle: FIBER_COLLECTION_RUNNERS,
  Pool: ["make", "makeWithStrategy", "makeWithTTL"],
  Runtime: ["makeRunMain"],
  Result: ["getOrElse", "getOrNull", "getOrUndefined", "getSuccess", "orElse"],
  Exit: ["getSuccess"],
  Option: ["getSuccess", "liftThrowable"],
  UndefinedOr: ["liftThrowable"],
} as const;

const PLATFORM_RUNNER = "runMain";

const OUTCOME_MEMBERS = [
  "runCallback",
  "runFork",
  "runPromise",
  "runPromiseExit",
  "runSync",
  "runSyncExit",
] as const;

export const RECOVERY_BANS = {
  [TRUSTS_UNVERIFIED_TYPES]: describePluginRule("no-unverified-types", {
    grant: { name: TRUSTS_UNVERIFIED_TYPES, setting: () => "off" as const },
    message: `{{usage}} declares a type nothing verifies`,
    bans: [
      effectMembersBan(
        SCHEMA_DECLARATION_OPERATIONS.map((operation) => ["Schema", operation] as const),
      ),
    ],
  }),
  [HANDLES_EVERY_FAILURE]: describePluginRule("no-unnamed-recovery", {
    grant: { name: HANDLES_EVERY_FAILURE, setting: () => "off" as const },
    message: "{{usage}} handles failures it does not name",
    bans: [
      effectMembersBan(
        Object.entries(OPERATIONS_THAT_HANDLE_UNNAMED_FAILURES).flatMap(
          ([moduleName, operations]) =>
            operations.map((operation) => [moduleName, operation] as const),
        ),
      ),
      declaredMembersBan(OUTCOME_MEMBERS, /^effect\/dist\/(?:effect|managedruntime)\.d\.ts$/u),
      declaredMembersBan(["addObserver", "pollUnsafe"], /^effect\/dist\/fiber\.d\.ts$/u),
      declaredMembersBan(
        [PLATFORM_RUNNER],
        /^@effect\/platform-[^/]+\/dist\/(?:bun|node|deno|browser)runtime\.d\.ts$/u,
        {
          directImports: [
            "@effect/platform-bun/BunRuntime",
            "@effect/platform-node/NodeRuntime",
            "@effect/platform-deno/DenoRuntime",
          ],
          namesTheImport: true,
        },
      ),
    ],
  }),
} as const;
