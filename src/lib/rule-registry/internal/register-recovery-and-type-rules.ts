import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { unusedGrantMessage } from "./describe-permission-ban-patterns.ts";
import {
  PERMISSION_GRANTS,
  HANDLES_EVERY_FAILURE,
  TRUSTS_UNVERIFIED_TYPES,
} from "./register-permission-grants.ts";

const SHORT_NAMES = PERMISSION_GRANTS.usesAbbreviations.name;
const FIXED_FALLBACKS = PERMISSION_GRANTS.fallsBackToFixedValues.name;
export const FIXED_FALLBACKS_GRANTED = "granted";
export const SCHEMA_DECLARATIONS_ALLOWED = "allowed";

const ABBREVIATIONS = [
  ["arg", "argument"],
  ["args", "arguments"],
  ["arr", "array"],
  ["attr", "attribute"],
  ["btn", "button"],
  ["calc", "calculate"],
  ["cb", "callback"],
  ["cfg", "config"],
  ["cnt", "count"],
  ["col", "column"],
  ["conf", "config"],
  ["coord", "coordinate"],
  ["ctx", "context"],
  ["cur", "current"],
  ["curr", "current"],
  ["cwd", "workingDirectory"],
  ["db", "database"],
  ["decl", "declaration"],
  ["def", "definition"],
  ["dep", "dependency"],
  ["dest", "destination"],
  ["dir", "directory"],
  ["dst", "destination"],
  ["el", "element"],
  ["elem", "element"],
  ["env", "environment"],
  ["err", "error"],
  ["evt", "event"],
  ["expr", "expression"],
  ["fmt", "format"],
  ["fn", "function"],
  ["fs", "fileSystem"],
  ["idx", "index"],
  ["img", "image"],
  ["impl", "implementation"],
  ["info", "information"],
  ["init", "initialize"],
  ["len", "length"],
  ["lib", "library"],
  ["mgr", "manager"],
  ["msg", "message"],
  ["num", "number"],
  ["obj", "object"],
  ["opt", "option"],
  ["opts", "options"],
  ["param", "parameter"],
  ["params", "parameters"],
  ["pkg", "package"],
  ["pos", "position"],
  ["prev", "previous"],
  ["prop", "property"],
  ["props", "properties"],
  ["pt", "point"],
  ["rect", "rectangle"],
  ["repo", "repository"],
  ["req", "request"],
  ["res", "response"],
  ["resp", "response"],
  ["ret", "result"],
  ["src", "source"],
  ["stderr", "standardError"],
  ["stdin", "standardInput"],
  ["stdout", "standardOutput"],
  ["str", "string"],
  ["temp", "temporary"],
  ["tmp", "temporary"],
  ["util", "utility"],
  ["utils", "utilities"],
  ["val", "value"],
] as const;

export const UNUSED_CODE_GRANTS = describePluginRule("no-unused-code-grants", {
  meta: {
    type: "problem",
    messages: { unusedGrant: unusedGrantMessage("{{permission}}") },
  },
  insideTestsOption: "inside",
});

export const RECOVERY_AND_TYPE_RULES = {
  abbreviations: describePluginRule("no-abbreviations", {
    words: ABBREVIATIONS,
    meta: {
      type: "suggestion",
      messages: {
        abbreviation: "`{{name}}` contains {{abbreviations}} of {{fullWords}}",
      },
    },
    grant: { name: SHORT_NAMES, setting: () => "off" as const },
  }),
  failuresAsResults: describePluginRule("no-failures-as-results", {
    meta: {
      type: "problem",
      messages: {
        results: "Effect.all turns each failure into a result",
        opaqueOptions: "Effect.all is given options that are not written inline",
      },
    },
    grant: { name: HANDLES_EVERY_FAILURE, setting: () => "off" as const },
  }),
  unnamedFallbacks: describePluginRule("no-unnamed-fallbacks", {
    meta: {
      type: "problem",
      messages: {
        fallback: "{{member}} is given a fallback for failures it does not name",
      },
    },
    grant: { name: HANDLES_EVERY_FAILURE, setting: () => "off" as const },
  }),
  fixedFallbacks: describePluginRule("no-fixed-fallbacks", {
    libraryErrors: {
      operations: new Set(["catchTag", "catchTags"]),
      tagProperty: "_tag",
      commandError: "CommandFailed",
      commandPackage: "@sshkeda/task",
      failureVariance: new Map([
        ["Effect", ["~effect/Effect", "_E"]],
        ["Stream", ["~effect/Stream", "_E"]],
        ["Channel", ["~effect/Channel", "_OutErr"]],
      ]),
    },
    meta: {
      type: "problem",
      messages: {
        fixed:
          "{{operation}} answers {{failure}} with the fixed value {{value}} and never reads the failure",
        unusedGrant: unusedGrantMessage(FIXED_FALLBACKS),
      },
    },
    grant: {
      name: FIXED_FALLBACKS,
      setting: () => ["error", { fixedFallbacks: FIXED_FALLBACKS_GRANTED }] as const,
    },
  }),
  typePredicates: describePluginRule("no-type-predicates", {
    meta: {
      type: "problem",
      messages: {
        typePredicate: "`{{predicate}}` is an unchecked type predicate",
      },
    },
    grant: {
      name: TRUSTS_UNVERIFIED_TYPES,
      setting: () => ["error", { schemaDeclarations: SCHEMA_DECLARATIONS_ALLOWED }] as const,
    },
  }),
} as const;
