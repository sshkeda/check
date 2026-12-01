export const DIRECTORY = "isAnUnlistedDirectory";
export const GENERATED = "isGeneratedByATool";
export const PATCH = "patchesADependency";
export const FILE_TYPE = "hasAnUnlistedFileType";

export const TRUSTS_UNVERIFIED_TYPES = "trustsUnverifiedTypes";
export const HANDLES_EVERY_FAILURE = "handlesEveryFailure";

export const READS_CONFIG = "readsConfig";
export const WRITES_TO_THE_TERMINAL = "writesToTheTerminal";

export const NODE_CONSOLE = "node:console";
export const CONSOLE_EXPORT = "Console";

export const CONSOLE_METHODS = [
  "log",
  "warn",
  "error",
  "info",
  "debug",
  "dir",
  "dirxml",
  "table",
  "trace",
  "assert",
  "clear",
  "count",
  "countReset",
  "group",
  "groupCollapsed",
  "groupEnd",
  "time",
  "timeEnd",
  "timeLog",
] as const;

const describeGrant = <const Name extends string, const Options>(name: Name, options: Options) =>
  ({ name, ...options }) as const;

export const PERMISSION_GRANTS = {
  readsConfig: describeGrant(READS_CONFIG, {}),
  spawnsCommands: describeGrant("spawnsCommands", {}),
  opensFileHandles: describeGrant("opensFileHandles", {}),
  importsDynamically: describeGrant("importsDynamically", {}),
  exitsTheProcess: describeGrant("exitsTheProcess", {}),
  usesSqlDatabases: describeGrant("usesSqlDatabases", {}),
  writesToTheTerminal: describeGrant(WRITES_TO_THE_TERMINAL, {}),
  usesAbbreviations: describeGrant("usesAbbreviations", { codeReplayOrder: 4 }),
  pollsWithADeadline: describeGrant("pollsWithADeadline", { codeReplayOrder: 3 }),
  waitsOnTimers: describeGrant("waitsOnTimers", { codeReplayOrder: 2 }),
  isAnUnlistedDirectory: describeGrant(DIRECTORY, {}),
  patchesADependency: describeGrant(PATCH, {}),
  hasAnUnlistedFileType: describeGrant(FILE_TYPE, {}),
  trustsUnverifiedTypes: describeGrant(TRUSTS_UNVERIFIED_TYPES, { codeReplayOrder: 5 }),
  handlesEveryFailure: describeGrant(HANDLES_EVERY_FAILURE, { codeReplayOrder: 1 }),
  fallsBackToFixedValues: describeGrant("fallsBackToFixedValues", {}),
  replacesTheConsole: describeGrant("replacesTheConsole", { codeReplayOrder: 6 }),
  sendsRawProcessSignals: describeGrant("sendsRawProcessSignals", { codeReplayOrder: 7 }),
  isGeneratedByATool: describeGrant(GENERATED, {}),
} as const;
