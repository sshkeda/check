import { Schema } from "effect";
import type { Cause, Effect } from "effect";

import { listedViolations } from "../../../shared/format-reported-failures.ts";
import { isDeclaredSync } from "./register-capability-bans.ts";

const THEN = "then";
const CHAINING_METHODS: ReadonlySet<string> = new Set([THEN, "catch", "finally"]);
const FAILURE_VARIANCE = "_E";
const EFFECT_DECLARATION_FILE = "effect/dist/effect.d.ts";
const EFFECT_TYPE_ID = "~effect/Effect" satisfies keyof Effect.Effect<unknown>;
const RUN_FORK = "runFork";
const RUN_FORK_WITH = "runForkWith";
const FIBER_FORKS: ReadonlySet<string> = new Set([RUN_FORK, RUN_FORK_WITH]);
const EFFECT_FORK_NAMES = ["forkChild", "forkScoped", "forkIn", "forkDetach"] as const;
const EFFECT_FORKS: ReadonlySet<string> = new Set(EFFECT_FORK_NAMES);
const BARE_FORKS: ReadonlySet<string> = new Set([RUN_FORK, ...EFFECT_FORK_NAMES]);
const FAILURE_HIDING_NAMES = ["exit", "result", "option"] as const;
const FAILURE_HIDING_STEPS: ReadonlySet<string> = new Set(FAILURE_HIDING_NAMES);
const VALUE_DISCARD_NAMES = ["asVoid", "as"] as const;
const VALUE_DISCARDS: ReadonlySet<string> = new Set(VALUE_DISCARD_NAMES);
const STEP_NAMES: ReadonlySet<string> = new Set([
  RUN_FORK,
  ...EFFECT_FORK_NAMES,
  ...FAILURE_HIDING_NAMES,
  ...VALUE_DISCARD_NAMES,
]);

const DONE_TYPE_ID = "~effect/Cause/Done" satisfies keyof Cause.Done;
const FAILURE_HANDLER = "onFailure";
const ERROR_MAPPINGS = new Set(["mapError", "mapErrorEager"]);
const BOTH_MAPPINGS = new Set(["mapBoth", "mapBothEager"]);
const RECOVERY_PREFIX = "catch";
const RESERVED_WORD_SUFFIX = /_$/u;
const FAILING_TYPE_IDS = [EFFECT_TYPE_ID, "~effect/Stream"] as const;
const MODULE_OF_DECLARATION_FILE = new Map([
  [EFFECT_DECLARATION_FILE, "Effect"],
  ["effect/dist/stream.d.ts", "Stream"],
  ["effect/dist/channel.d.ts", "Channel"],
  ["effect/dist/sink.d.ts", "Sink"],
]);

class SyncCall extends Schema.TaggedError<SyncCall>()("SyncCall", {
  location: Schema.String,
  api: Schema.String,
}) {
  public override get message() {
    return `${this.api} runs synchronously`;
  }
}

class SchemaUsedOnlyAsType extends Schema.TaggedError<SchemaUsedOnlyAsType>()(
  "SchemaUsedOnlyAsType",
  { location: Schema.String, schemaName: Schema.String },
) {
  public override get message() {
    return `${this.schemaName} is a schema used only as a type`;
  }
}

const STATE_CONSTRUCTOR_MODULES = [
  "Deferred",
  "Latch",
  "PartitionedSemaphore",
  "Ref",
  "Scope",
  "Semaphore",
  "SynchronizedRef",
  "TxChunk",
  "TxRef",
] as const;

class UnsafeStateConstructor extends Schema.TaggedError<UnsafeStateConstructor>()(
  "UnsafeStateConstructor",
  {
    location: Schema.String,
    module: Schema.String,
    isUsedAsAValue: Schema.optionalKey(Schema.Boolean),
  },
) {
  public override get message() {
    return this.isUsedAsAValue === true
      ? `${this.module}.makeUnsafe is used as a value, and each call of it makes a ${this.module} directly, not as an Effect`
      : `${this.module}.makeUnsafe makes the ${this.module} directly, not as an Effect`;
  }
}

class DeclaredUsesRefused extends Schema.TaggedError<DeclaredUsesRefused>()("DeclaredUsesRefused", {
  violations: Schema.Array(Schema.Union([SyncCall, SchemaUsedOnlyAsType, UnsafeStateConstructor])),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class PromiseChained extends Schema.TaggedError<PromiseChained>()("PromiseChained", {
  location: Schema.String,
  method: Schema.String,
}) {
  public override get message() {
    return `${this.method} is called on a Promise`;
  }
}

class PromiseChainsRefused extends Schema.TaggedError<PromiseChainsRefused>()(
  "PromiseChainsRefused",
  { violations: Schema.Array(PromiseChained) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const joinedWithOr = (names: readonly string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1) ?? ""}` : names.join("");

class ForkFailureUnobserved extends Schema.TaggedError<ForkFailureUnobserved>()(
  "ForkFailureUnobserved",
  {
    location: Schema.String,
    fork: Schema.String,
    failures: Schema.Array(Schema.String),
  },
) {
  public override get message() {
    return `${this.fork} forks an effect that can still fail with ${joinedWithOr(this.failures)}, and its fiber is dropped where it is made.`;
  }
}

class UnobservedForkFailuresRefused extends Schema.TaggedError<UnobservedForkFailuresRefused>()(
  "UnobservedForkFailuresRefused",
  { violations: Schema.Array(ForkFailureUnobserved) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class ErrorMappedToDone extends Schema.TaggedError<ErrorMappedToDone>()("ErrorMappedToDone", {
  location: Schema.String,
  operation: Schema.String,
}) {
  public override get message() {
    return `${this.operation} can map a failure to Cause.Done, which ends a stream as if it completed`;
  }
}

class ErrorMappingsRefused extends Schema.TaggedError<ErrorMappingsRefused>()(
  "ErrorMappingsRefused",
  { violations: Schema.Array(ErrorMappedToDone) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

export const DECLARED_USE_AND_FAILURE_RULES = {
  unsafeStateConstructors: {
    constructor: "makeUnsafe",
    modulesByDeclaration: new Map(
      STATE_CONSTRUCTOR_MODULES.map((module) => [
        `effect/dist/${module.toLowerCase()}.d.ts`,
        module,
      ]),
    ),
    UnsafeStateConstructor,
  },
  declaredUses: {
    check: "declared-uses",
    schemaTypeId: "~effect/Schema/Schema" satisfies keyof Schema.Top,
    isDeclaredSync,
    SyncCall,
    SchemaUsedOnlyAsType,
    DeclaredUsesRefused,
  },
  promiseChains: {
    check: "promise-chains",
    thenMethod: THEN,
    methods: CHAINING_METHODS,
    PromiseChained,
    PromiseChainsRefused,
  },
  forkFailures: {
    check: "fork-failures",
    effectTypeId: EFFECT_TYPE_ID,
    failureVariance: FAILURE_VARIANCE,
    declarationFile: EFFECT_DECLARATION_FILE,
    runForkName: RUN_FORK,
    runForkWithName: RUN_FORK_WITH,
    fiberForks: FIBER_FORKS,
    effectForks: EFFECT_FORKS,
    bareForks: BARE_FORKS,
    failureHidingSteps: FAILURE_HIDING_STEPS,
    valueDiscards: VALUE_DISCARDS,
    stepNames: STEP_NAMES,
    ForkFailureUnobserved,
    UnobservedForkFailuresRefused,
  },
  errorMappings: {
    check: "error-mappings",
    doneTypeId: DONE_TYPE_ID,
    failureHandler: FAILURE_HANDLER,
    errorMappings: ERROR_MAPPINGS,
    bothMappings: BOTH_MAPPINGS,
    recoveryPrefix: RECOVERY_PREFIX,
    reservedWordSuffix: RESERVED_WORD_SUFFIX,
    failingTypeIds: FAILING_TYPE_IDS,
    failureVariance: FAILURE_VARIANCE,
    moduleOfDeclarationFile: MODULE_OF_DECLARATION_FILE,
    ErrorMappedToDone,
    ErrorMappingsRefused,
  },
} as const;
