import { Schema } from "effect";
import type { Layer } from "effect";

import {
  TASK_NAMESPACE_EXPORT,
  TASK_PACKAGE,
  TASK_MAKE_MEMBER,
} from "../../../shared/bans-each-permission-lifts.ts";
import { listedViolations } from "../../../shared/format-reported-failures.ts";

const LAYER_TYPE_ID = "~effect/Layer" satisfies keyof Layer.Any;
const SERVICE_TYPE_ID = "~effect/Context/Service";
const EFFECT_PACKAGE = "effect";
const PLATFORM_PACKAGES = "@effect/platform-";
const NO_MEMBERS = [] as const;
const PACKAGE_ROOT = "";
const EFFECT_MODULE = "Effect";
const LAYER_MODULE = "Layer";
const STREAM_MODULE = "Stream";
const MANAGED_RUNTIME = "ManagedRuntime";
const RUNTIME_MODULE = "Runtime";
const MAKE_RUN_MAIN = "makeRunMain";
const RUN_MAIN = "runMain";
const RUNNERS = [
  "runFork",
  "runCallback",
  "runPromise",
  "runPromiseExit",
  "runSync",
  "runSyncExit",
] as const;
const RUNNERS_WITH_SERVICES = RUNNERS.map((runner) => `${runner}With`);
const DIRECT_CALLS: ReadonlySet<boolean> = new Set([false]);
const RETURNED_CALLS: ReadonlySet<boolean> = new Set([true]);
const EVERY_CALL: ReadonlySet<boolean> = new Set([false, true]);

const isEffectPackage = (packageName: string) => packageName === EFFECT_PACKAGE;

const isPlatformPackage = (packageName: string) => packageName.startsWith(PLATFORM_PACKAGES);

const isTaskPackage = (packageName: string) => packageName === TASK_PACKAGE;

const PROGRAM_STARTS = [
  {
    isPackage: isEffectPackage,
    module: EFFECT_MODULE,
    exports: RUNNERS,
    members: NO_MEMBERS,
    returnedBySignature: DIRECT_CALLS,
  },
  {
    isPackage: isEffectPackage,
    module: EFFECT_MODULE,
    exports: RUNNERS_WITH_SERVICES,
    members: NO_MEMBERS,
    returnedBySignature: RETURNED_CALLS,
  },
  {
    isPackage: isEffectPackage,
    module: MANAGED_RUNTIME,
    exports: [MANAGED_RUNTIME],
    members: RUNNERS,
    returnedBySignature: EVERY_CALL,
  },
  {
    isPackage: isEffectPackage,
    module: RUNTIME_MODULE,
    exports: [MAKE_RUN_MAIN],
    members: NO_MEMBERS,
    returnedBySignature: RETURNED_CALLS,
  },
  {
    isPackage: isPlatformPackage,
    module: undefined,
    exports: [RUN_MAIN],
    members: NO_MEMBERS,
    returnedBySignature: EVERY_CALL,
  },
  {
    isPackage: isTaskPackage,
    module: PACKAGE_ROOT,
    exports: [TASK_NAMESPACE_EXPORT],
    members: [TASK_MAKE_MEMBER],
    returnedBySignature: DIRECT_CALLS,
  },
] as const;

const PROVIDE = "provide";
const PROVIDE_OPERATIONS: ReadonlySet<string> = new Set([PROVIDE, "provideContext"]);
const LAYER_BUILDERS: ReadonlySet<string> = new Set([
  "build",
  "buildWithScope",
  "buildWithMemoMap",
]);
const CONTEXT_KEEPING_OPERATIONS: ReadonlySet<string> = new Set([
  "scoped",
  "orDie",
  "mapError",
  "withSpan",
]);
const SUCCESS_CONTINUATIONS: ReadonlySet<string> = new Set(["flatMap", "andThen", "tap", "map"]);
const EFFECT_OPERATIONS = [
  {
    module: EFFECT_MODULE,
    names: new Set([
      ...PROVIDE_OPERATIONS,
      ...CONTEXT_KEEPING_OPERATIONS,
      ...SUCCESS_CONTINUATIONS,
    ]),
  },
  { module: LAYER_MODULE, names: LAYER_BUILDERS },
  { module: STREAM_MODULE, names: PROVIDE_OPERATIONS },
];
const PROVIDING_MODULES = [EFFECT_MODULE, STREAM_MODULE];
const PROVIDED_ARGUMENTS = 2;

const LAYER_ASSIGNMENTS = [
  "EqualsToken",
  "QuestionQuestionEqualsToken",
  "BarBarEqualsToken",
  "AmpersandAmpersandEqualsToken",
] as const;

const SERVICE_PROPERTIES = [SERVICE_TYPE_ID, "key", "Service", "Identifier"] as const;

const PRIMITIVE_CONVERSIONS = new Set(["Boolean", "Number", "String", "BigInt", "Symbol"]);

const PRIMITIVE_VALUE_NAMES = new Set(["undefined", "Infinity", "NaN"]);

const PROVIDED_VALUES = ["a layer", "a context built from a layer"] as const;

class LayerProvidedOutsideProgramStart extends Schema.TaggedError<LayerProvidedOutsideProgramStart>()(
  "LayerProvidedOutsideProgramStart",
  {
    location: Schema.String,
    module: Schema.String,
    operation: Schema.String,
    provided: Schema.Literals(PROVIDED_VALUES),
  },
) {
  public override get message() {
    return `${this.module}.${this.operation} with ${this.provided} outside a task's run or the call that starts the program`;
  }
}

class LayerProvidesOutsideProgramStarts extends Schema.TaggedError<LayerProvidesOutsideProgramStarts>()(
  "LayerProvidesOutsideProgramStarts",
  { violations: Schema.Array(LayerProvidedOutsideProgramStart) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class ServiceLayerNotSeparate extends Schema.TaggedError<ServiceLayerNotSeparate>()(
  "ServiceLayerNotSeparate",
  { location: Schema.String, service: Schema.String },
) {
  public override get message() {
    return `${this.service}'s layer is inside the service class`;
  }
}

class ServiceLayersRefused extends Schema.TaggedError<ServiceLayersRefused>()(
  "ServiceLayersRefused",
  { violations: Schema.Array(ServiceLayerNotSeparate) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class RepeatedServiceYield extends Schema.TaggedError<RepeatedServiceYield>()(
  "RepeatedServiceYield",
  {
    location: Schema.String,
    service: Schema.String,
    firstYield: Schema.String,
  },
) {
  public override get message() {
    return `service ${this.service} was already yielded at ${this.firstYield}`;
  }
}

class RepeatedServiceYields extends Schema.TaggedError<RepeatedServiceYields>()(
  "RepeatedServiceYields",
  { violations: Schema.Array(RepeatedServiceYield) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class InferrableTypeAnnotation extends Schema.TaggedError<InferrableTypeAnnotation>()(
  "InferrableTypeAnnotation",
  {
    location: Schema.String,
    fact: Schema.String,
  },
) {
  public override get message() {
    return this.fact;
  }
}

class InferrableTypeAnnotations extends Schema.TaggedError<InferrableTypeAnnotations>()(
  "InferrableTypeAnnotations",
  { violations: Schema.Array(InferrableTypeAnnotation) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class SourceOverlayNotApplied extends Schema.TaggedError<SourceOverlayNotApplied>()(
  "SourceOverlayNotApplied",
  { fileName: Schema.String },
) {
  public override get message() {
    return `the TypeScript API checked ${this.fileName} without its type annotations removed`;
  }
}

export const LAYER_AND_INFERENCE_RULES = {
  layerProvides: {
    check: "layer-provides",
    layerTypeId: LAYER_TYPE_ID,
    provideName: PROVIDE,
    provideOperations: PROVIDE_OPERATIONS,
    layerBuilders: LAYER_BUILDERS,
    contextKeepingOperations: CONTEXT_KEEPING_OPERATIONS,
    successContinuations: SUCCESS_CONTINUATIONS,
    effectOperations: EFFECT_OPERATIONS,
    providingModules: PROVIDING_MODULES,
    providedArgumentCount: PROVIDED_ARGUMENTS,
    effectModule: EFFECT_MODULE,
    layerModule: LAYER_MODULE,
    providedValues: PROVIDED_VALUES,
    programStarts: PROGRAM_STARTS,
    packageRoot: PACKAGE_ROOT,
    isEffectPackage,
    LayerProvidedOutsideProgramStart,
    LayerProvidesOutsideProgramStarts,
  },
  serviceLayers: {
    check: "service-layers",
    layerTypeId: LAYER_TYPE_ID,
    serviceTypeId: SERVICE_TYPE_ID,
    assignmentKinds: LAYER_ASSIGNMENTS,
    ServiceLayerNotSeparate,
    ServiceLayersRefused,
  },
  serviceYields: {
    check: "service-yields",
    serviceProperties: SERVICE_PROPERTIES,
    RepeatedServiceYield,
    RepeatedServiceYields,
  },
  inferrableAnnotations: {
    check: "inferrable-annotations",
    primitiveConversions: PRIMITIVE_CONVERSIONS,
    primitiveValueNames: PRIMITIVE_VALUE_NAMES,
    InferrableTypeAnnotation,
    InferrableTypeAnnotations,
    SourceOverlayNotApplied,
  },
} as const;
