import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { OPERATIONS_THAT_HANDLE_UNNAMED_FAILURES } from "./register-recovery-bans.ts";
import { TIMING_RULES } from "./register-timing-rules.ts";

const SERVICE_FACTORIES = new Set(["Service", "Reference"]);
const NUMBER_PARSERS = new Set(["parseInt", "parseFloat"]);

const RECOVERY_PREFIX = "catch";
const ERROR_MAPPING = "mapError";

const COLLECTING_OPERATION = "all";

const isBannedRecovery = (moduleName: "Channel" | "Effect" | "Stream", operation: string) =>
  OPERATIONS_THAT_HANDLE_UNNAMED_FAILURES[moduleName].some(
    (banned: string) => banned === operation,
  );

const isRecoveryCheckedAtItsCall = (
  moduleName: "Channel" | "Effect" | "Stream",
  operation: string,
) =>
  (operation.startsWith(RECOVERY_PREFIX) || operation === ERROR_MAPPING) &&
  !isBannedRecovery(moduleName, operation);

const STREAM_RETRY = "retry";

const EFFECT_MEMBERS_CHECKED_AT_THEIR_CALLS: ReadonlyMap<string, (operation: string) => boolean> =
  new Map([
    [
      "Effect",
      (operation: string) =>
        isRecoveryCheckedAtItsCall("Effect", operation) ||
        operation === COLLECTING_OPERATION ||
        TIMING_RULES.schedules.pollingOperations.has(operation) ||
        TIMING_RULES.schedules.deadlineOperations.has(operation),
    ],
    [
      "Stream",
      (operation: string) =>
        isRecoveryCheckedAtItsCall("Stream", operation) || operation === STREAM_RETRY,
    ],
    ["Channel", (operation: string) => isRecoveryCheckedAtItsCall("Channel", operation)],
    ["Context", (operation: string) => SERVICE_FACTORIES.has(operation)],
    ["PlatformError", (operation: string) => operation === "systemError"],
  ]);

const GLOBAL_MEMBERS_CHECKED_AT_THEIR_CALLS: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ["Atomics", TIMING_RULES.clock.timedWaits],
  ["Intl", new Set([TIMING_RULES.clock.dateTimeFormat])],
  ["Number", NUMBER_PARSERS],
]);

const EFFECT_PACKAGE = /^(?:effect|@effect\/[^/]+)(?:\/|$)/u;
const MODULE_FILE = /\/[A-Z]\w*$/u;
const MODULE_NAME = /^[A-Z]/u;
const LINE_BREAKS = /\s*(?:\r\n|[\n\r])\s*/gu;

const EXISTS = "exists";

const PLATFORM_ERROR = "PlatformError";

const OPERATIONS_THAT_KEEP_THE_FAILURES = new Set(["map", "as"]);

const SUCCEEDING_OPERATIONS = new Set(["succeed", "succeedSome"]);

const SUCCEEDING_VALUES = new Set(["void", "succeedNone"]);

const RADIX_PARSER = "parseInt";
const SCHEMA_DECODED_RADIX = 10;
const SMALLEST_RADIX = 2;
const LARGEST_RADIX = 36;
const UNCHECKED_SCHEMAS = new Set(["Schema.Any"]);
const JSON_BODY_READ = "json";
const PROMISE_OPERATIONS = new Set(["promise", "tryPromise"]);
const PROMISE_THUNK_KEY = "try";
const PIPE = "pipe";
const FLAT_MAP_OPERATION = "flatMap";
const SCHEMA_DECODERS = new Set([
  "decodeEffect",
  "decodeExit",
  "decodeOption",
  "decodePromise",
  "decodeResult",
  "decodeSync",
  "decodeUnknownEffect",
  "decodeUnknownExit",
  "decodeUnknownOption",
  "decodeUnknownPromise",
  "decodeUnknownResult",
  "decodeUnknownSync",
]);

const GUARD_WITH_TAG_ARITY = 2;

export const API_RULES = {
  uncalledMembers: describePluginRule("no-uncalled-members", {
    meta: {
      type: "problem",
      messages: {
        uncalled: "{{member}} is used as a value instead of being called where it is named",
      },
    },
    effectMembers: EFFECT_MEMBERS_CHECKED_AT_THEIR_CALLS,
    globalMembers: GLOBAL_MEMBERS_CHECKED_AT_THEIR_CALLS,
    serviceFactories: SERVICE_FACTORIES,
  }),
  namespaceAliases: describePluginRule("no-namespace-aliases", {
    meta: {
      type: "problem",
      messages: {
        wholeNamespace:
          "{{name}} is used without naming a member, so the bans on its members can't see which one runs",
      },
    },
    namespaces: { EFFECT_PACKAGE, MODULE_FILE, MODULE_NAME, LINE_BREAKS },
  }),
  existsRecovery: describePluginRule("no-exists-recovery", {
    meta: {
      type: "problem",
      messages: {
        recovered:
          "Effect.{{recovery}} turns a real failure of exists into an answer; exists already answers false for a missing path",
      },
    },
    patterns: {
      EXISTS,
      PLATFORM_ERROR,
      OPERATIONS_THAT_KEEP_THE_FAILURES,
      SUCCEEDING_OPERATIONS,
      SUCCEEDING_VALUES,
    },
    recoveries: {
      catchTag: { arity: GUARD_WITH_TAG_ARITY, handler: "tag" },
      catchTags: { arity: 1, handler: "tags" },
      catch: { arity: 1, handler: "success" },
      catchEager: { arity: 1, handler: "success" },
      catchCause: { arity: 1, handler: "success" },
      orElse: { arity: 1, handler: "success" },
      orElseSucceed: { arity: 1, handler: "always" },
      option: { arity: 0, handler: "always" },
    },
  }),
  uncheckedParsing: describePluginRule("no-unchecked-parsing", {
    meta: {
      type: "problem",
      messages: {
        jsonBody: "json() parses JSON without a Schema",
        numberParse: "{{usage}} parses a number without a Schema",
        uncheckedSchema: "{{usage}} accepts any value without a check",
      },
    },
    patterns: {
      NUMBER_PARSERS,
      RADIX_PARSER,
      SCHEMA_DECODED_RADIX,
      SMALLEST_RADIX,
      LARGEST_RADIX,
      UNCHECKED_SCHEMAS,
      JSON_BODY_READ,
      PROMISE_OPERATIONS,
      PROMISE_THUNK_KEY,
      PIPE,
      FLAT_MAP_OPERATION,
      SCHEMA_DECODERS,
    },
  }),
} as const;
