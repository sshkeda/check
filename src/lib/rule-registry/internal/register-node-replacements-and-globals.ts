import { describePluginRule } from "./describe-check-plugin-rules.ts";

const NODE_BUILTIN_META = {
  type: "problem",
  messages: { builtin: "importing {{source}} is banned" },
} as const;

export const NODE_BUILTIN_RULES = [
  describePluginRule("no-node-path", {
    meta: NODE_BUILTIN_META,
    modules: ["path", "path/posix", "path/win32"],
    allowedImports: [],
  }),
  describePluginRule("no-node-crypto", {
    meta: NODE_BUILTIN_META,
    modules: ["crypto"],
    allowedImports: [],
  }),
  describePluginRule("no-node-os", {
    meta: NODE_BUILTIN_META,
    modules: ["os"],
    allowedImports: ["constants"],
  }),
  describePluginRule("no-node-http", {
    meta: NODE_BUILTIN_META,
    modules: ["http", "https"],
    allowedImports: [],
  }),
  describePluginRule("no-node-stream", {
    meta: NODE_BUILTIN_META,
    modules: ["stream"],
    allowedImports: [],
  }),
  describePluginRule("no-node-timers", {
    meta: NODE_BUILTIN_META,
    modules: ["timers", "timers/promises", "perf_hooks"],
    allowedImports: [],
  }),
] as const;

const GLOBAL_META = {
  type: "problem",
  messages: { global: "global {{name}} is used" },
} as const;

export const GLOBAL_RULES = [
  describePluginRule("no-timer-globals", {
    meta: GLOBAL_META,
    globals: ["setTimeout", "setInterval", "performance"],
  }),
  describePluginRule("no-global-object", {
    meta: GLOBAL_META,
    globals: ["globalThis", "global", "self"],
  }),
] as const;
