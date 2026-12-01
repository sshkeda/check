import { IMPORT_META } from "../../../shared/bans-each-permission-lifts.ts";
import { describePluginRule } from "./describe-check-plugin-rules.ts";
import {
  createdRequireBan,
  declaredMembersBan,
  DYNAMIC_IMPORT_BAN,
  effectMembersBan,
  globalMembersBan,
  importsBan,
  moduleBan,
  BANS_NO_GRANT_LIFTS,
  UNUSED_GRANT_REPORTED,
} from "./describe-permission-ban-patterns.ts";
import {
  READS_CONFIG,
  WRITES_TO_THE_TERMINAL,
  PERMISSION_GRANTS,
} from "./register-permission-grants.ts";

const OPENS_FILE_HANDLES = PERMISSION_GRANTS.opensFileHandles.name;

const GRANTED = ["error", { bans: BANS_NO_GRANT_LIFTS }] as const;
const GRANTED_UNLESS_UNUSED = [
  "error",
  { bans: BANS_NO_GRANT_LIFTS, unusedGrant: UNUSED_GRANT_REPORTED },
] as const;
const CREATE_REQUIRE_IMPORTS = ["createRequire", "Module.createRequire"] as const;

const SYNC_WRITES = [
  "appendFileSync",
  "writeFileSync",
  "writeSync",
  "writevSync",
  "fsyncSync",
  "fdatasyncSync",
  "openSync",
  "closeSync",
] as const;

const SYNC_READS = [
  "accessSync",
  "existsSync",
  "fstatSync",
  "lstatSync",
  "opendirSync",
  "readFileSync",
  "readSync",
  "readdirSync",
  "readlinkSync",
  "readvSync",
  "realpathSync",
  "statSync",
  "statfsSync",
] as const;

const IN_MEMORY_SYNC = [
  "parseSync",
  "decodeSync",
  "decodeUnknownSync",
  "encodeSync",
  "encodeUnknownSync",
  "failSync",
  "failCauseSync",
  "dieSync",
  "endSync",
] as const;

const EFFECT_RUNNERS = ["runSync", "runSyncExit"] as const;

const SYNC_NAME = /.Sync$/u;

const NAMES_OUTSIDE_THE_SYNC_CALL_CHECK: ReadonlySet<string> = new Set([
  ...IN_MEMORY_SYNC,
  ...EFFECT_RUNNERS,
  ...SYNC_WRITES,
  ...SYNC_READS,
]);

const DENO_SYNC_FILE_FUNCTIONS = [
  "chmodSync",
  "chownSync",
  "copyFileSync",
  "createSync",
  "linkSync",
  "lstatSync",
  "makeTempDirSync",
  "makeTempFileSync",
  "mkdirSync",
  "openSync",
  "readDirSync",
  "readFileSync",
  "readLinkSync",
  "readTextFileSync",
  "realPathSync",
  "removeSync",
  "renameSync",
  "statSync",
  "symlinkSync",
  "truncateSync",
  "utimeSync",
  "writeFileSync",
  "writeTextFileSync",
] as const;

const BUN_SYNC_FILE_FUNCTIONS = ["mmap"] as const;

const SYNC_FILE_DECLARATIONS = [
  declaredMembersBan([...SYNC_READS, ...SYNC_WRITES], /^@types\/node\/(?:ts[\d.]+\/)?fs\.d\.ts$/u, {
    directImports: ["node:fs"],
    namesTheImport: true,
  }),
  declaredMembersBan(DENO_SYNC_FILE_FUNCTIONS, /^@types\/deno\/(?:ts[\d.]+\/)?index\.d\.ts$/u),
  declaredMembersBan(BUN_SYNC_FILE_FUNCTIONS, /^bun-types\/bun\.d\.ts$/u),
] as const;

const isSyncFileDeclaration = (name: string, declarationFile: string) =>
  SYNC_FILE_DECLARATIONS.some(
    ({ memberNames, declarationFile: declarations }) =>
      memberNames.includes(name) && declarations.test(declarationFile),
  );

export const isDeclaredSync = (name: string, declarationFile: string) =>
  SYNC_NAME.test(name) &&
  !NAMES_OUTSIDE_THE_SYNC_CALL_CHECK.has(name) &&
  !isSyncFileDeclaration(name, declarationFile);

export const PROCESS_CONFIG_BAN = globalMembersBan("process", ["env", "argv"]);

export const PROCESS_TERMINAL_STREAMS = ["stdout", "stderr"] as const;

export const CAPABILITY_BANS = {
  [READS_CONFIG]: describePluginRule("no-config-reads", {
    grant: { name: PERMISSION_GRANTS.readsConfig.name, setting: () => GRANTED },
    message: `{{usage}} reads configuration`,
    bans: [
      PROCESS_CONFIG_BAN,
      effectMembersBan(
        [["Config"]],
        [
          ["Config", "ConfigError"],
          ["Config", "isConfigError"],
        ],
      ),
    ],
    bannedEvenWhenGranted: {
      message:
        "{{usage}} reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
      bans: [
        globalMembersBan("process", ["argv0"]),
        globalMembersBan("Bun", ["env", "argv"]),
        globalMembersBan(IMPORT_META, ["env"]),
        importsBan("node:util", ["parseArgs"]),
      ],
    },
  }),
  spawnsCommands: describePluginRule("no-command-spawn", {
    grant: { name: PERMISSION_GRANTS.spawnsCommands.name, setting: () => GRANTED_UNLESS_UNUSED },
    message: "{{usage}} starts a command directly",
    bans: [
      moduleBan(["effect/process/ChildProcess", "effect/process/ChildProcessSpawner"]),
      importsBan("effect/process", ["ChildProcess", "ChildProcessSpawner"]),
      globalMembersBan("Bun", ["spawn"]),
      importsBan("node:child_process", ["spawn"]),
    ],
    bannedEvenWhenGranted: {
      message:
        "{{usage}} starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
      bans: [
        moduleBan(["node:child_process"], ["spawn"]),
        moduleBan(["@effect/platform-*/*ChildProcessSpawner"]),
        importsBan("@effect/platform-*", ["BunChildProcessSpawner", "NodeChildProcessSpawner"]),
        globalMembersBan("Bun", ["spawnSync", "$"]),
      ],
    },
  }),
  [OPENS_FILE_HANDLES]: describePluginRule("no-node-file-system", {
    grant: { name: PERMISSION_GRANTS.opensFileHandles.name, setting: () => GRANTED_UNLESS_UNUSED },
    message: "{{usage}} reaches the file system directly",
    bans: [importsBan("node:fs", ["constants"]), importsBan("node:fs/promises", ["open"])],
    bannedEvenWhenGranted: {
      message:
        "{{usage}} reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
      bans: [
        moduleBan(["node:fs"], ["constants", ...SYNC_WRITES, ...SYNC_READS]),
        moduleBan(["node:fs/promises"], ["open"]),
      ],
    },
  }),
  importsDynamically: describePluginRule("no-dynamic-import", {
    grant: {
      name: PERMISSION_GRANTS.importsDynamically.name,
      setting: () => GRANTED_UNLESS_UNUSED,
    },
    message: "{{usage}} is banned",
    bans: [DYNAMIC_IMPORT_BAN, importsBan("node:module", CREATE_REQUIRE_IMPORTS)],
    bannedEvenWhenGranted: {
      message:
        "{{usage}} loads code in a way no file may; use import() in a file allowed importsDynamically",
      bans: [
        globalMembersBan(IMPORT_META, ["require"]),
        moduleBan(["node:vm"]),
        createdRequireBan("node:module", CREATE_REQUIRE_IMPORTS, ["resolve"]),
      ],
    },
  }),
  exitsTheProcess: describePluginRule("no-process-exit", {
    grant: { name: PERMISSION_GRANTS.exitsTheProcess.name, setting: () => GRANTED_UNLESS_UNUSED },
    message: "{{usage}} exits the process directly",
    bans: [globalMembersBan("process", ["exit"])],
  }),
  usesSqlDatabases: describePluginRule("no-sql-clients", {
    grant: { name: PERMISSION_GRANTS.usesSqlDatabases.name, setting: () => GRANTED_UNLESS_UNUSED },
    message: "{{usage}} uses a SQL client outside a usesSqlDatabases file",
    bans: [
      moduleBan(["@effect/sql", "@effect/sql-*", "effect/sql", "effect/sql/*"]),
      declaredMembersBan(
        ["SqlClient"],
        /^(?:effect\/dist\/sql\/sqlclient\.d\.ts|@effect\/sql(?:-[^/]+)?\/.+\/sqlclient(?:\.d)?\.ts)$/u,
        { namesTheImport: true, namesTheModule: true },
      ),
    ],
    bannedEvenWhenGranted: {
      message:
        "{{usage}} is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
      bans: [
        moduleBan([
          "bun:sqlite",
          "node:sqlite",
          "sqlite3",
          "better-sqlite3",
          "pg",
          "pg/*",
          "postgres",
          "mysql2",
          "mysql2/*",
        ]),
        globalMembersBan("Bun", ["SQL", "sql"]),
      ],
    },
  }),
  [WRITES_TO_THE_TERMINAL]: describePluginRule("no-terminal-writes", {
    grant: { name: PERMISSION_GRANTS.writesToTheTerminal.name, setting: () => GRANTED },
    message: "{{usage}} writes to the terminal",
    bans: [],
    bannedEvenWhenGranted: {
      message:
        "{{usage}} writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      bans: [
        effectMembersBan([["Console"]]),
        globalMembersBan("process", PROCESS_TERMINAL_STREAMS),
        globalMembersBan("Bun", ["stdout", "stderr"]),
      ],
    },
  }),
} as const;

export const SYNC_FILE_ACCESS_BAN = describePluginRule("no-sync-file-access", {
  message: "{{usage}} reaches the file system synchronously",
  bans: SYNC_FILE_DECLARATIONS,
});
