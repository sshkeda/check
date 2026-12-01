import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { PERMISSION_GRANTS } from "./register-permission-grants.ts";

const EFFECT_OPERATION_META = {
  type: "problem",
  messages: { operation: "{{moduleName}}.{{operation}} is banned" },
} as const;

export const EFFECT_OPERATION_RULES = {
  droppedFailures: describePluginRule("no-dropped-failures", {
    meta: EFFECT_OPERATION_META,
    operations: {
      Effect: ["orDie", "orDieWith"],
      Layer: ["orDie"],
      Stream: ["orDie"],
      Channel: ["orDie"],
      Option: ["getOrThrow", "getOrThrowWith"],
      Result: ["getOrThrow", "getOrThrowWith"],
      UndefinedOr: ["getOrThrow", "getOrThrowWith"],
    },
  }),
  detachedFibers: describePluginRule("no-detached-fibers", {
    meta: EFFECT_OPERATION_META,
    operations: { Effect: ["forkDetach"] },
  }),
  sleep: describePluginRule("no-sleep", {
    meta: EFFECT_OPERATION_META,
    operations: {
      Effect: ["sleep", "delay"],
      Stream: ["tick", "debounce", "throttle", "throttleEffect"],
    },
    grant: { name: PERMISSION_GRANTS.waitsOnTimers.name, setting: () => "off" as const },
  }),
  untracedFunctions: describePluginRule("no-untraced-functions", {
    meta: EFFECT_OPERATION_META,
    operations: { Effect: ["fnUntraced", "fnUntracedEager"] },
  }),
} as const;
