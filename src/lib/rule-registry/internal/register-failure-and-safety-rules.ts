import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { PROCESS_TERMINAL_STREAMS } from "./register-capability-bans.ts";
import { CONSOLE_REPLACED } from "./register-console-rules.ts";
import { CONSOLE_METHODS, PERMISSION_GRANTS } from "./register-permission-grants.ts";

const FAILING_TYPES = new Set([
  "Effect.Effect",
  "Effect.fn.Return",
  "Effect.gen.Return",
  "Exit.Exit",
  "Stream.Stream",
  "Layer.Layer",
]);

const FAILURE_TYPE_ARGUMENT = 1;

const GLOBAL_ERROR = "Error";

const GLOBAL_OBJECT = "globalThis";

const UNNAMED = "this type";

const SCANNING_METHODS = new Set(["scan", "scanSync"]);

const PROMISE = "Promise";

const COMBINATORS: ReadonlySet<string> = new Set(["all", "allSettled", "race", "any"]);

const OBJECT = "Object";

const ERROR = "Error";

const REFLECT = "Reflect";

const PROTOTYPE = "prototype";

const PARENT_PROTOTYPE = "__proto__";

const OBJECT_ASSIGN = "Object.assign";

const REFLECT_SET = "Reflect.set";

const NODE_PROCESS_DECLARATION = /^@types\/node\/(?:[^/]+\/)?process\.d\.ts$/u;

const CONSTRUCTORS_UNDER_OBJECT = [
  "Array",
  "ArrayBuffer",
  "BigInt",
  "Boolean",
  "AsyncDisposableStack",
  "DataView",
  "Date",
  "DisposableStack",
  "Error",
  "FinalizationRegistry",
  "Function",
  "Iterator",
  "Map",
  "Number",
  "Promise",
  "RegExp",
  "Set",
  "SharedArrayBuffer",
  "String",
  "Symbol",
  "WeakMap",
  "WeakRef",
  "WeakSet",
] as const;

const ERROR_SUBCLASSES = [
  "AggregateError",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SuppressedError",
  "SyntaxError",
  "TypeError",
  "URIError",
] as const;

const TYPED_ARRAYS = [
  "BigInt64Array",
  "BigUint64Array",
  "Float16Array",
  "Float32Array",
  "Float64Array",
  "Int16Array",
  "Int32Array",
  "Int8Array",
  "Uint16Array",
  "Uint32Array",
  "Uint8Array",
  "Uint8ClampedArray",
] as const;

const PARENT_PROTOTYPES = new Map<string, string | undefined>([
  [OBJECT, undefined],
  ...CONSTRUCTORS_UNDER_OBJECT.map((name) => [name, OBJECT] as const),
  ...ERROR_SUBCLASSES.map((name) => [name, ERROR] as const),
  ...TYPED_ARRAYS.map((name) => [name, undefined] as const),
]);

const OBJECT_WRITES: ReadonlySet<string> = new Set([
  "assign",
  "defineProperties",
  "defineProperty",
  "setPrototypeOf",
]);

const REFLECT_WRITES: ReadonlySet<string> = new Set([
  "defineProperty",
  "deleteProperty",
  "set",
  "setPrototypeOf",
]);

const COMPARISONS: ReadonlySet<string> = new Set(["===", "!==", "==", "!="]);
const SAME_VALUE = "is";
const MEMBERSHIP = "includes";

export const FAILURE_AND_SAFETY_RULES = {
  plainErrorFailures: describePluginRule("no-plain-error-failures", {
    meta: {
      type: "problem",
      messages: {
        plainError: "{{name}} fails with Error",
      },
    },
    patterns: { FAILING_TYPES, FAILURE_TYPE_ARGUMENT, GLOBAL_ERROR, GLOBAL_OBJECT, UNNAMED },
  }),
  errorInstanceof: describePluginRule("no-error-instanceof", {
    meta: {
      type: "problem",
      messages: {
        tagged: "instanceof tests a value reached from the parameter of Effect.{{operation}}",
      },
    },
  }),
  globScan: describePluginRule("no-glob-scan", {
    meta: {
      type: "problem",
      messages: {
        scan: "Bun.Glob.{{method}} reads the disk outside Effect's FileSystem service",
      },
    },
    patterns: { SCANNING_METHODS },
    bunGlobal: "Bun",
    bunModule: "bun",
    globClass: "Glob",
  }),
  promiseCombinators: describePluginRule("no-promise-combinators", {
    meta: {
      type: "problem",
      messages: {
        combinator: "Promise.{{member}} is used",
        exported: "the Promise constructor is exported",
      },
    },
    patterns: { PROMISE, COMBINATORS },
  }),
  nativePrototypeWrites: describePluginRule("no-native-prototype-writes", {
    meta: {
      type: "problem",
      messages: {
        nativePrototype: "the {{name}} prototype is changed",
      },
    },
    patterns: {
      OBJECT,
      REFLECT,
      PROTOTYPE,
      PARENT_PROTOTYPE,
      OBJECT_ASSIGN,
      REFLECT_SET,
      PARENT_PROTOTYPES,
      OBJECT_WRITES,
      REFLECT_WRITES,
    },
  }),
  dependencyMembers: describePluginRule("no-dependency-member-bypass", {
    meta: {
      type: "problem",
      messages: {
        privateRead: "brackets read the private dependency member {{member}}",
        replacement: "this code replaces the dependency method {{member}}",
      },
    },
    grant: {
      name: PERMISSION_GRANTS.replacesTheConsole.name,
      setting: () => ["error", { console: CONSOLE_REPLACED }] as const,
    },
    consoleMethods: new Set<string>(CONSOLE_METHODS),
    terminalStreams: {
      globalObject: "process",
      names: new Set<string>(PROCESS_TERMINAL_STREAMS),
      declaration: NODE_PROCESS_DECLARATION,
    },
  }),
  rawProcessSignals: describePluginRule("no-raw-process-signals", {
    meta: {
      type: "problem",
      messages: {
        rawSignal:
          "process.kill signals a raw process ID, which needs the sendsRawProcessSignals grant",
        groupSignal:
          "process.kill with a negative process ID signals every process in a group, or with -1 every process it is allowed to signal, which needs the sendsRawProcessSignals grant",
        selfSignal:
          "process.kill on process.pid signals this process, which no process handle can signal and which needs the sendsRawProcessSignals grant",
      },
    },
    grant: {
      name: PERMISSION_GRANTS.sendsRawProcessSignals.name,
      setting: () => "off" as const,
    },
    declaration: NODE_PROCESS_DECLARATION,
    member: "kill",
    ownProcessId: "pid",
  }),
  manualTag: describePluginRule("no-manual-tag", {
    meta: {
      type: "problem",
      messages: {
        construction: "`_tag` is written by hand",
      },
    },
    tagKey: "_tag",
  }),
  tagBranching: describePluginRule("no-tag-branching", {
    meta: {
      type: "problem",
      messages: {
        comparison: "`_tag` is compared",
        switch: "`_tag` is switched on",
        catchTag: "`_tag` is branched on inside an Effect catch",
      },
    },
    patterns: { COMPARISONS, SAME_VALUE, MEMBERSHIP },
  }),
} as const;
