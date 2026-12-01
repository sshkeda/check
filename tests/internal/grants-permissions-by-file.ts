import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { CHECK_PACKAGE_TYPE_FILES, lintConfigSource } from "../shared/checked-project.ts";
import { MALFORMED_GRANT_DIAGNOSTICS, MALFORMED_GRANTS } from "../shared/malformed-grant-cases.ts";

const PERMITTED = `import { Config, Context, Effect, Schedule, Schema } from "effect";
import { ChildProcess } from "effect/process";
import { SqlClient } from "effect/sql/SqlClient";
import { constants } from "node:fs";
import { open } from "node:fs/promises";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

export class Store extends Context.Service<Store, { readonly value: string }>()("Store") {}
export const database = Effect.map(SqlClient, (client) => client);
export const load = (specifier: string) => import(specifier);
export const opened = () => open("trace.log", constants.O_RDONLY);
export const poll = (work: Effect.Effect<void>) =>
  work.pipe(Effect.repeat(Schedule.spaced("1 second")), Effect.timeout("30 seconds"));
export const port = Config.Int("PORT");
export const home = process.env.HOME;
export const commandLine = () => process.argv;
export const start = () => [spawn, Bun.spawn(["git"])];
export const stop = () => process.exit(1);
export const listing = ChildProcess.make("ls");
export const resolved = createRequire(import.meta.url).resolve("effect");
export const Port = Schema.declare((input): input is number => typeof input === "number");
export const outcome = (work: Effect.Effect<void, string>) => Effect.exit(work);
export const settled = (works: readonly Effect.Effect<void, string>[]) => Effect.all(works, { mode: "result" });
`;

const STILL_BANNED = `${PERMITTED}import { join } from "node:path";
import { appendFileSync } from "node:fs";
export const append = (line: string) => appendFileSync("trace.log", line);
export const isPort = (value: number): value is 1 => value === 1;
export const joined = () => join("trace", "log");
export const decoded = JSON.parse("1");
export const unbounded = (work: Effect.Effect<void>) => work.pipe(Effect.retry(Schedule.spaced("1 second")));
`;

const ALL_PERMISSIONS =
  '{ permissions: ["pollsWithADeadline", "readsConfig", "importsDynamically", "exitsTheProcess", "spawnsCommands", "usesSqlDatabases", "opensFileHandles", "writesToTheTerminal", "trustsUnverifiedTypes", "handlesEveryFailure"], declaresServices: ["Store"] }';

const CODE_GRANTS = [
  "handlesEveryFailure",
  "waitsOnTimers",
  "pollsWithADeadline",
  "usesAbbreviations",
  "trustsUnverifiedTypes",
  "replacesTheConsole",
] as const;

const RUNTIME_NAMES = `export const env = new Map([["HOME", "/"]]);
export const cwd = (directory: string) => directory;
export const stdin = (input: ReadableStream) => input;
`;

const READS_RAW_ARGUMENTS = `import { parseArgs } from "node:util";

const FIRST_ARGUMENT_AFTER_THE_SCRIPT = 2;
export const commandLine = () => [
  process.argv.slice(FIRST_ARGUMENT_AFTER_THE_SCRIPT),
  Bun.argv,
  parseArgs({}),
];
`;

const POLLS_WITH_A_DEADLINE = `import { Effect, Schedule } from "effect";

export const poll = (work: Effect.Effect<void>) =>
  work.pipe(Effect.repeat(Schedule.spaced("1 second")), Effect.timeout("30 seconds"));
`;

const RETRIES_WITH_A_DEADLINE = `import { Effect, Schedule } from "effect";

export const retried = (work: Effect.Effect<void>) =>
  Effect.retry(work, Schedule.spaced("1 second")).pipe(Effect.timeout("30 seconds"));
`;

const RETRIES_WITHOUT_A_DEADLINE = `import { Effect, Schedule } from "effect";

export const retried = (work: Effect.Effect<void>) => Effect.retry(work, Schedule.spaced("1 second"));
`;

const RETRIES_AT_ONCE = `import { Effect, Schedule } from "effect";

export const retried = (work: Effect.Effect<void>) =>
  Effect.retry(work, Schedule.recurs(3)).pipe(Effect.timeout("30 seconds"));
`;

const MOVES_VIRTUAL_TIME = `import { TestClock } from "effect/testing";

export const advanced = () => TestClock.adjust("1 minute");
`;

const POLLS_WITHOUT_A_DEADLINE = `import { Effect, Schedule } from "effect";

export const poll = (work: Effect.Effect<void>) => work.pipe(Effect.repeat(Schedule.spaced("1 second")));
`;

const EXPONENTIAL_WITH_A_DEADLINE = `import { Effect, Schedule } from "effect";

export const retried = (work: Effect.Effect<void>) =>
  work.pipe(Effect.retry(Schedule.exponential("1 second")), Effect.timeout("30 seconds"));
export const repeated = (work: Effect.Effect<void>) =>
  work.pipe(Effect.repeat(Schedule.exponential("1 second")), Effect.timeout("30 seconds"));
export const retriedWithJitter = (work: Effect.Effect<void>) =>
  work.pipe(Effect.retry(Schedule.jittered(Schedule.exponential("1 second"))), Effect.timeout("30 seconds"));
export const repeatedWithJitter = (work: Effect.Effect<void>) =>
  work.pipe(Effect.repeat(Schedule.exponential("1 second").pipe(Schedule.jittered)), Effect.timeout("30 seconds"));
`;

const EXPONENTIAL_WITHOUT_A_DEADLINE = `import { Effect, Schedule } from "effect";

export const retried = (work: Effect.Effect<void>) => Effect.retry(work, Schedule.exponential("1 second"));
export const repeated = (work: Effect.Effect<void>) => Effect.repeat(work, Schedule.exponential("1 second"));
`;

const EXPONENTIAL_IN_A_TIMEOUT_FALLBACK = `import { Effect, Schedule } from "effect";

export const retried = (work: Effect.Effect<void>) =>
  Effect.timeoutOrElse(work, { duration: "30 seconds", orElse: () => Effect.retry(work, Schedule.exponential("1 second")) });
export const repeated = (work: Effect.Effect<void>) =>
  work.pipe(Effect.timeoutOrElse({ duration: "30 seconds", orElse: () => Effect.repeat(work, Schedule.exponential("1 second")) }));
`;

const WAITS_ON_TIMERS = `import { Clock, Effect, Stream } from "effect";

export const paused = Effect.sleep("1 second");
export const pausedByTheClock = Effect.gen(function* () {
  const clock = yield* Clock.Clock;
  yield* clock.sleep("1 second");
});
export const later = Effect.void.pipe(Effect.delay("1 second"));
export const ticks = Stream.tick("1 second");
export const settled = Stream.make("a", "b").pipe(Stream.debounce("1 second"));
export const paced = Stream.make("a", "b").pipe(
  Stream.throttle({ cost: (items) => items.length, units: 1, duration: "1 second" }),
);
export const pacedByEffect = Stream.make("a", "b").pipe(
  Stream.throttleEffect({ cost: (items) => Effect.succeed(items.length), units: 1, duration: "1 second" }),
);
`;

const OPENS_A_FILE = `import { constants, readFileSync, writeFileSync } from "node:fs";
import { open } from "node:fs/promises";
import { constants as bunConstants } from "bun:fs";
import { open as bunOpen } from "bun:fs/promises";
import { constants as bareConstants } from "fs";
import { open as bareOpen } from "fs/promises";
import { join } from "node:path";
export const opened = () => open("trace.log", constants.O_RDWR);
export const aliased = () => [bunOpen, bunConstants, bareOpen, bareConstants];
export const read = () => readFileSync(join("trace", "log"));
export const write = () => writeFileSync("trace.log", "line");
`;

const REACHES_THE_FILE_SYSTEM_WITHOUT_A_HANDLE = `import { stat } from "node:fs/promises";
import { watch } from "node:fs";
import { open } from "bun:fs";
import { readFile } from "bun:fs/promises";
import { promises } from "fs";
import { mkdir } from "fs/promises";
export const changedAt = async () => (await stat("trace.log", { bigint: true })).ctimeNs;
export const watched = () => [watch("trace.log"), open, readFile, promises, mkdir];
`;

const LOADS_THROUGH_A_CREATED_REQUIRE = `import type * as ChildProcesses from "node:child_process";
import { createRequire } from "node:module";

const load: (id: string) => typeof ChildProcesses = createRequire(import.meta.url);
load("node:child_process").exec("echo hi");
`;

const WRITES_THROUGH_NODE_CONSOLE = `import { log } from "node:console";
import terminal from "console";
import * as bunTerminal from "bun:console";

log("x");
terminal.error("x");
new bunTerminal.Console(stream).log("x");
`;

const BEYOND_EVERY_ALLOW_LIST = `import { Console, Effect, Schedule } from "effect";
import { Database } from "bun:sqlite";
import { execSync } from "node:child_process";
import { parseArgs } from "node:util";
import { Script } from "node:vm";

export const database = () => new Database("store.sqlite");
export const run = () => [execSync("ls"), Bun.spawnSync(["ls"]), Bun.$\`ls\`];
export const commandLine = () => [process.argv0, Bun.env, parseArgs({})];
export const loaded = () => [import.meta.require("./a.ts"), new Script("1")];
export const greet = Console.log("hi");
export const written = () => process.stdout.write("hi");
export const polled = (work: Effect.Effect<void>) =>
  work.pipe(Effect.repeat(Schedule.fibonacci("1 second")), Effect.timeout("30 seconds"));
`;

const DECLARES_A_SCHEMA_FROM_A_GUARD = `import { Schema } from "effect";

export const Port = Schema.declare((input): input is 80 => input === 80);
export const isPort = (value: number): value is 80 => value === 80;
`;

const HANDLES_EVERY_FAILURE = `import { Deferred, Effect, Fiber, Stream } from "effect";
import { exit as outcome } from "effect/Effect";
export const settled = (work: Effect.Effect<number, string>) => Effect.exit(work);
export const recovered = (work: Effect.Effect<number, string>) => work.pipe(Effect.catch(() => Effect.succeed(0)));
export const matched = (work: Effect.Effect<number, string>) => work.pipe(Effect.matchEffect({ onFailure: () => Effect.succeed(0), onSuccess: Effect.succeed }));
export const all = (works: readonly Effect.Effect<number, string>[]) => Effect.all(works, { mode: "result" });
export const awaited = (fiber: Fiber.Fiber<number, string>) => Fiber.await(fiber);
export const results = (stream: Stream.Stream<number, string>) => stream.pipe(Stream.result);
export const aliased = outcome;
export const flipped = (work: Effect.Effect<number, string>) => work.pipe(Effect.flip);
export const stored = (deferred: Deferred.Deferred<number, string>, work: Effect.Effect<number, string>) => Deferred.complete(deferred, work);
export const observed = (fiber: Fiber.Fiber<number, string>) => fiber.addObserver(() => undefined);
export const fallenBack = (work: Effect.Effect<number, string>) => Effect.catchTags(work, {}, () => Effect.succeed(0));
`;

const FALLS_BACK_TO_FIXED_VALUES = `import { Effect } from "effect";
import type { PlatformError } from "effect/PlatformError";

export const listed = (work: Effect.Effect<readonly string[], PlatformError>) =>
  work.pipe(Effect.catchTag("PlatformError", () => Effect.succeed([])));
`;

const REPLACES_THE_CONSOLE_SOURCE = `import { Console } from "node:console";

const originalLog = console.log;
export const formatter = (stream: NodeJS.WritableStream) => new Console(stream);
export const replace = () => {
  console.log = (...values: unknown[]) => {
    originalLog(...values);
  };
};
`;

const REPLACES_ONLY_THE_METHODS_SOURCE = `const originalWarn = console.warn;
export const replace = () => {
  console.warn = originalWarn;
};
`;

const FORMATS_ONLY_THROUGH_NODE_CONSOLE_SOURCE = `import { Console } from "node:console";

export const formatter = (stream: NodeJS.WritableStream) => new Console(stream);
`;

const REACHES_THE_STREAM_SOURCE = `import { Console as Terminal } from "effect";
import { log } from "node:console";

const terminal = console;
export const stream: unknown = console._stdout;
export const named: unknown = console["_stderr"];
export const listed = () => [terminal, log];
export const greet = Terminal.log("hi");
export const written = () => process.stdout.write("hi");
`;

const permissionList = (...permissions: string[]) =>
  `{ permissions: ["${permissions.join('", "')}"] }`;

const DATABASE =
  'import { Effect } from "effect";\nimport { SqlClient } from "effect/sql/SqlClient";\n\nexport const DATABASE = Effect.map(SqlClient, (client) => client);\n';

const STOP = "export const stop = () => process.exit(1);\n";

const DEFAULT_EXPORTS_A_TASK = 'import { tests } from "./tests.ts";\nexport default tests;\n';

const SAMPLES = {
  "permitted.ts": [PERMITTED, ALL_PERMISSIONS],
  "still-banned.ts": [STILL_BANNED, ALL_PERMISSIONS],
  "unpermitted.ts": [PERMITTED.replace("Config.Int", "Config.int")],
  ".github/dir-only/run.ts": [STOP],
  ".github/dir-only/other.ts": [STOP],
  ".github/file-grant/run.ts": [STOP, permissionList("exitsTheProcess")],
  ".github/file-grant/other.ts": [STOP],
  "stop.ts": [
    STOP,
    permissionList("exitsTheProcess", "spawnsCommands", "usesSqlDatabases", "readsConfig"),
  ],
  "src/idle.ts": ["export const IDLE = 1;\n", permissionList(...CODE_GRANTS)],
  "src/catches.ts": [
    'import { Effect } from "effect";\n\nexport const quiet = (work: Effect.Effect<void>) => work.pipe(Effect.catch(() => Effect.void));\n',
    permissionList("handlesEveryFailure"),
  ],
  "tests/bounded.ts": [
    'import { Effect } from "effect";\n\nexport const bounded = (work: Effect.Effect<void>) => work.pipe(Effect.timeout("1 minute"));\n',
    permissionList("pollsWithADeadline"),
  ],
  "tests/idle.ts": ["export const IDLE = 1;\n", permissionList("pollsWithADeadline")],
  "src/runtime.ts": [RUNTIME_NAMES, permissionList("usesAbbreviations")],
  "src/neighbour.ts": [RUNTIME_NAMES],
  "src/ungranted-runtime.ts": [RUNTIME_NAMES],
  "reads.ts": [READS_RAW_ARGUMENTS],
  "reads-with-grant.ts": [READS_RAW_ARGUMENTS, permissionList("readsConfig")],
  "tests/polls.ts": [POLLS_WITH_A_DEADLINE],
  "tests/virtual-time.ts": [MOVES_VIRTUAL_TIME],
  "tests/bounded-polls.ts": [POLLS_WITH_A_DEADLINE, permissionList("pollsWithADeadline")],
  "tests/unbounded-polls.ts": [POLLS_WITHOUT_A_DEADLINE, permissionList("pollsWithADeadline")],
  "tests/bounded-retries.ts": [RETRIES_WITH_A_DEADLINE, permissionList("pollsWithADeadline")],
  "tests/instant-retries.ts": [RETRIES_AT_ONCE],
  "tests/granted-instant-retries.ts": [RETRIES_AT_ONCE, permissionList("pollsWithADeadline")],
  "bounded-retries.ts": [RETRIES_WITH_A_DEADLINE, permissionList("pollsWithADeadline")],
  "unbounded-retries.ts": [RETRIES_WITHOUT_A_DEADLINE, permissionList("pollsWithADeadline")],
  "instant-retries.ts": [RETRIES_AT_ONCE, permissionList("pollsWithADeadline")],
  "ungranted-retries.ts": [RETRIES_WITH_A_DEADLINE],
  "bounded-exponential.ts": [EXPONENTIAL_WITH_A_DEADLINE, permissionList("pollsWithADeadline")],
  "unbounded-exponential.ts": [
    EXPONENTIAL_WITHOUT_A_DEADLINE,
    permissionList("pollsWithADeadline"),
  ],
  "fallback-exponential.ts": [
    EXPONENTIAL_IN_A_TIMEOUT_FALLBACK,
    permissionList("pollsWithADeadline"),
  ],
  "ungranted-exponential.ts": [EXPONENTIAL_WITH_A_DEADLINE],
  "src/timers.ts": [WAITS_ON_TIMERS],
  "src/granted-timers.ts": [WAITS_ON_TIMERS, permissionList("waitsOnTimers")],
  "src/timers-and-polls.ts": [
    `import { Schedule } from "effect";
${WAITS_ON_TIMERS}export const now = new Date();
export const polled = Effect.void.pipe(Effect.repeat(Schedule.spaced("1 second")));
`,
    permissionList("waitsOnTimers"),
  ],
  "db.ts": [DATABASE, permissionList("usesSqlDatabases")],
  "src/db.ts": [DATABASE],
  "src/[slug]/output.ts": [STOP, permissionList("exitsTheProcess")],
  "src/[slug]/ungranted.ts": [STOP],
  "src/s/output.ts": [STOP],
  "src/store.ts": [
    'import { Schema } from "effect";\n\nexport class Missing extends Schema.TaggedError<Missing>()("Missing", {}) {}\n',
  ],
  "open.ts": [OPENS_A_FILE],
  "open-with-grant.ts": [OPENS_A_FILE, permissionList("opensFileHandles")],
  "watcher.ts": [REACHES_THE_FILE_SYSTEM_WITHOUT_A_HANDLE, permissionList("opensFileHandles")],
  "load.ts": [LOADS_THROUGH_A_CREATED_REQUIRE, ALL_PERMISSIONS],
  "write.ts": [WRITES_THROUGH_NODE_CONSOLE],
  "write-with-permissions.ts": [WRITES_THROUGH_NODE_CONSOLE, ALL_PERMISSIONS],
  "write-with-console-grant.ts": [
    WRITES_THROUGH_NODE_CONSOLE,
    permissionList("replacesTheConsole"),
  ],
  "beyond.ts": [BEYOND_EVERY_ALLOW_LIST, ALL_PERMISSIONS],
  "wrong-service.ts": [PERMITTED, '{ declaresServices: ["Cache"] }'],
  "two-services.ts": [
    `${PERMITTED}export class Cache extends Context.Reference<Cache>()("Cache", { defaultValue: () => 1 }) {}\n`,
    ALL_PERMISSIONS.replace('["Store"]', '["Store", "Cache"]'),
  ],
  "scripts/ci.ts": [DEFAULT_EXPORTS_A_TASK],
  "scripts/shared/helper.ts": [DEFAULT_EXPORTS_A_TASK],
  "src/main.ts": [DEFAULT_EXPORTS_A_TASK],
  "scripts/build.ts": ['import { tests } from "./tests.ts";\nexport { tests };\n'],
  "port.ts": [DECLARES_A_SCHEMA_FROM_A_GUARD],
  "port-with-grant.ts": [DECLARES_A_SCHEMA_FROM_A_GUARD, permissionList("trustsUnverifiedTypes")],
  "edge.ts": [HANDLES_EVERY_FAILURE],
  "edge-with-grant.ts": [
    `${HANDLES_EVERY_FAILURE}export const crashed = Effect.orDie(Effect.fail(1));\n`,
    permissionList("handlesEveryFailure"),
  ],
  "src/listed.ts": [FALLS_BACK_TO_FIXED_VALUES],
  "tests/listed.ts": [FALLS_BACK_TO_FIXED_VALUES],
  "src/granted-listed.ts": [FALLS_BACK_TO_FIXED_VALUES, permissionList("fallsBackToFixedValues")],
  "tests/granted-listed.ts": [FALLS_BACK_TO_FIXED_VALUES, permissionList("fallsBackToFixedValues")],
  "src/unused-fallback-grant.ts": [
    'import { Effect } from "effect";\n\nexport const listed = Effect.succeed([]);\n',
    permissionList("fallsBackToFixedValues"),
  ],
  "src/replace-console.ts": [REPLACES_THE_CONSOLE_SOURCE],
  "src/granted-replace-console.ts": [
    REPLACES_THE_CONSOLE_SOURCE,
    permissionList("replacesTheConsole"),
  ],
  "src/replace-methods.ts": [
    REPLACES_ONLY_THE_METHODS_SOURCE,
    permissionList("replacesTheConsole"),
  ],
  "src/format-text.ts": [
    FORMATS_ONLY_THROUGH_NODE_CONSOLE_SOURCE,
    permissionList("replacesTheConsole"),
  ],
  "src/reach-the-stream.ts": [REACHES_THE_STREAM_SOURCE, permissionList("replacesTheConsole")],
  "src/unused-console-grant.ts": ["export const IDLE = 1;\n", permissionList("replacesTheConsole")],
  "src/mix-imports.ts": [
    'import { Console, log } from "node:console";\n\nexport const formatter = (stream: NodeJS.WritableStream) => [new Console(stream), log];\n',
    permissionList("replacesTheConsole"),
  ],
} as const;

export const grantsApplyToEachFile = Task.make({
  name: "check reports file-specific permission bans, surplus grants and APIs no grant allows",
  run: Effect.gen(function* () {
    const samples = Object.entries(SAMPLES);
    const grants = [
      '".github": { permissions: ["isAnUnlistedDirectory"] }',
      '"src/fixture-globals.d.ts": { permissions: ["isGeneratedByATool"] }',
      ...samples.flatMap(([file, [, grant]]) =>
        grant === undefined ? [] : [`"${file}": ${grant}`],
      ),
    ];
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ...Object.fromEntries(samples.map(([file, [code]]) => [file, code])),
        "oxlint.config.ts": lintConfigSource(`{ ${grants.join(", ")} }`),
        "scripts/tests.ts": "export const tests = () => undefined;\n",
        "scripts/shared/tests.ts": "export const tests = () => undefined;\n",
        "src/tests.ts": "export const tests = () => undefined;\n",
        "src/fixture-globals.d.ts": "declare const stream: NodeJS.WritableStream;\n",
        "tsconfig.json": {
          compilerOptions: {
            ...STRICT_COMPILER_OPTIONS,
            module: "Preserve",
            moduleResolution: "Bundler",
            target: "ES2024",
            noEmit: true,
            skipLibCheck: true,
            types: ["bun"],
          },
          files: [
            ...Object.keys(SAMPLES),
            "scripts/tests.ts",
            "scripts/shared/tests.ts",
            "src/tests.ts",
            "src/fixture-globals.d.ts",
          ],
        },
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] .github/dir-only/other.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] .github/dir-only/run.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] .github/file-grant/other.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-command-spawn): this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-dynamic-import): this file is granted importsDynamically, but uses nothing importsDynamically allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-node-file-system): this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-process-exit): this file is granted exitsTheProcess, but uses nothing exitsTheProcess allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-sql-clients): this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-unused-code-grants): this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows",
        "error: [oxlint] beyond.ts:1:1: sshkeda(no-unused-service-grants): granted service Store is not declared here",
        "error: [oxlint] beyond.ts:2:26: sshkeda(no-sql-clients): bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        "error: [oxlint] beyond.ts:3:26: sshkeda(no-command-spawn): node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        "error: [oxlint] beyond.ts:4:10: sshkeda(no-config-reads): parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] beyond.ts:5:24: sshkeda(no-dynamic-import): node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        "error: [oxlint] beyond.ts:8:43: sshkeda(no-command-spawn): Bun.spawnSync starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        "error: [oxlint] beyond.ts:8:66: sshkeda(no-command-spawn): Bun.$ starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        "error: [oxlint] beyond.ts:9:35: sshkeda(no-config-reads): process.argv0 reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] beyond.ts:9:50: sshkeda(no-config-reads): Bun.env reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] beyond.ts:10:29: typescript(no-unsafe-return): Unsafe return of a value of type `any[]`.",
        "error: [oxlint] beyond.ts:10:30: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
        "error: [oxlint] beyond.ts:11:22: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] beyond.ts:12:30: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] beyond.ts:14:27: sshkeda(no-schedules): Schedule.fibonacci is a timed schedule no file may use",
        "error: [oxlint] edge-with-grant.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] edge-with-grant.ts:4:96: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value 0 and never reads the failure",
        "error: [oxlint] edge-with-grant.ts:5:113: sshkeda(no-fixed-fallbacks): Effect.matchEffect answers every failure with the fixed value 0 and never reads the failure",
        "error: [oxlint] edge-with-grant.ts:9:14: sshkeda(no-re-exports): export aliased is initialized to outcome, imported from effect/Effect",
        "error: [oxlint] edge-with-grant.ts:12:89: unicorn(no-useless-undefined): Do not use useless `undefined`.",
        "error: [oxlint] edge-with-grant.ts:13:101: sshkeda(no-fixed-fallbacks): Effect.catchTags answers the failures it does not name with the fixed value 0 and never reads the failure",
        "error: [oxlint] edge-with-grant.ts:14:24: sshkeda(no-dropped-failures): Effect.orDie is banned",
        "error: [oxlint] edge.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] edge.ts:3:65: sshkeda(no-unnamed-recovery): Effect.exit handles failures it does not name",
        "error: [oxlint] edge.ts:4:77: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
        "error: [oxlint] edge.ts:4:96: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value 0 and never reads the failure",
        "error: [oxlint] edge.ts:5:75: sshkeda(no-unnamed-recovery): Effect.matchEffect handles failures it does not name",
        "error: [oxlint] edge.ts:5:113: sshkeda(no-fixed-fallbacks): Effect.matchEffect answers every failure with the fixed value 0 and never reads the failure",
        "error: [oxlint] edge.ts:6:91: sshkeda(no-failures-as-results): Effect.all turns each failure into a result",
        "error: [oxlint] edge.ts:7:64: sshkeda(no-unnamed-recovery): Fiber.await handles failures it does not name",
        "error: [oxlint] edge.ts:8:79: sshkeda(no-unnamed-recovery): Stream.result handles failures it does not name",
        "error: [oxlint] edge.ts:9:14: sshkeda(no-re-exports): export aliased is initialized to outcome, imported from effect/Effect",
        "error: [oxlint] edge.ts:9:24: sshkeda(no-unnamed-recovery): Effect.exit handles failures it does not name",
        "error: [oxlint] edge.ts:10:75: sshkeda(no-unnamed-recovery): Effect.flip handles failures it does not name",
        "error: [oxlint] edge.ts:11:109: sshkeda(no-unnamed-recovery): Deferred.complete handles failures it does not name",
        "error: [oxlint] edge.ts:12:65: sshkeda(no-unnamed-recovery): addObserver handles failures it does not name",
        "error: [oxlint] edge.ts:12:89: unicorn(no-useless-undefined): Do not use useless `undefined`.",
        "error: [oxlint] edge.ts:13:68: sshkeda(no-unnamed-fallbacks): Effect.catchTags is given a fallback for failures it does not name",
        "error: [oxlint] edge.ts:13:101: sshkeda(no-fixed-fallbacks): Effect.catchTags answers the failures it does not name with the fixed value 0 and never reads the failure",
        "error: [oxlint] fallback-exponential.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] fallback-exponential.ts:4:89: sshkeda(no-schedules): Schedule.exponential polls without a deadline",
        "error: [oxlint] fallback-exponential.ts:6:94: sshkeda(no-schedules): Schedule.exponential polls without a deadline",
        "error: [oxlint] instant-retries.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] instant-retries.ts:4:22: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts",
        "error: [oxlint] instant-retries.ts:4:38: eslint(no-magic-numbers): No magic number: 3",
        "error: [oxlint] load.ts:1:1: sshkeda(no-command-spawn): this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-node-file-system): this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-process-exit): this file is granted exitsTheProcess, but uses nothing exitsTheProcess allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-sql-clients): this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-unused-code-grants): this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows",
        "error: [oxlint] load.ts:1:1: sshkeda(no-unused-service-grants): granted service Store is not declared here",
        "error: [oxlint] load.ts:4:53: sshkeda(no-dynamic-import): a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        "error: [oxlint] open-with-grant.ts:1:21: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously",
        "error: [oxlint] open-with-grant.ts:1:35: sshkeda(no-sync-file-access): writeFileSync from node:fs reaches the file system synchronously",
        "error: [oxlint] open-with-grant.ts:5:44: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] open-with-grant.ts:6:34: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] open-with-grant.ts:7:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] open-with-grant.ts:7:22: sshkeda(no-node-path): importing node:path is banned",
        "error: [oxlint] open-with-grant.ts:9:30: typescript(no-unsafe-return): Unsafe return of a value of type `any[]`.",
        "error: [oxlint] open-with-grant.ts:11:28: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.",
        "error: [oxlint] open.ts:1:10: sshkeda(no-node-file-system): constants from node:fs reaches the file system directly",
        "error: [oxlint] open.ts:1:21: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously",
        "error: [oxlint] open.ts:1:35: sshkeda(no-sync-file-access): writeFileSync from node:fs reaches the file system synchronously",
        "error: [oxlint] open.ts:2:10: sshkeda(no-node-file-system): open from node:fs/promises reaches the file system directly",
        "error: [oxlint] open.ts:3:10: sshkeda(no-node-file-system): constants from bun:fs reaches the file system directly",
        "error: [oxlint] open.ts:4:10: sshkeda(no-node-file-system): open from bun:fs/promises reaches the file system directly",
        "error: [oxlint] open.ts:5:10: sshkeda(no-node-file-system): constants from fs reaches the file system directly",
        "error: [oxlint] open.ts:5:44: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] open.ts:6:10: sshkeda(no-node-file-system): open from fs/promises reaches the file system directly",
        "error: [oxlint] open.ts:6:34: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] open.ts:7:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] open.ts:7:22: sshkeda(no-node-path): importing node:path is banned",
        "error: [oxlint] open.ts:9:30: typescript(no-unsafe-return): Unsafe return of a value of type `any[]`.",
        "error: [oxlint] open.ts:11:28: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.",
        "error: [oxlint] port-with-grant.ts:3:54: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port-with-grant.ts:3:70: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port-with-grant.ts:4:40: sshkeda(no-type-predicates): `value is 80` is an unchecked type predicate",
        "error: [oxlint] port-with-grant.ts:4:49: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port-with-grant.ts:4:65: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port.ts:3:21: sshkeda(no-unverified-types): Schema.declare declares a type nothing verifies",
        "error: [oxlint] port.ts:3:45: sshkeda(no-type-predicates): `input is 80` is an unchecked type predicate",
        "error: [oxlint] port.ts:3:54: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port.ts:3:70: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port.ts:4:40: sshkeda(no-type-predicates): `value is 80` is an unchecked type predicate",
        "error: [oxlint] port.ts:4:49: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] port.ts:4:65: eslint(no-magic-numbers): No magic number: 80",
        "error: [oxlint] reads-with-grant.ts:1:10: sshkeda(no-config-reads): parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] reads-with-grant.ts:6:3: sshkeda(no-config-reads): Bun.argv reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] reads.ts:1:10: sshkeda(no-config-reads): parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] reads.ts:5:3: sshkeda(no-config-reads): process.argv reads configuration",
        "error: [oxlint] reads.ts:6:3: sshkeda(no-config-reads): Bun.argv reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        "error: [oxlint] scripts/build.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] scripts/build.ts:2:10: sshkeda(no-re-exports): export tests re-exports tests, imported from ./tests.ts",
        "error: [oxlint] scripts/ci.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] scripts/shared/helper.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] scripts/shared/helper.ts:2:1: sshkeda(no-re-exports): export default re-exports tests, imported from ./tests.ts",
        "error: [oxlint] scripts/shared/tests.ts:1:28: unicorn(no-useless-undefined): Do not use useless `undefined`.",
        "error: [oxlint] scripts/tests.ts:1:28: unicorn(no-useless-undefined): Do not use useless `undefined`.",
        "error: [oxlint] src/[slug]/ungranted.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] src/catches.ts:3:82: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value Effect.void and never reads the failure",
        "error: [oxlint] src/db.ts:2:27: sshkeda(no-sql-clients): effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
        "error: [oxlint] src/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
        "error: [oxlint] src/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] src/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
        "error: [oxlint] src/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows",
        "error: [oxlint] src/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted usesAbbreviations, but uses nothing usesAbbreviations allows",
        "error: [oxlint] src/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted waitsOnTimers, but uses nothing waitsOnTimers allows",
        "error: [oxlint] src/listed.ts:5:52: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value [] and never reads the failure",
        "error: [oxlint] src/main.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] src/main.ts:2:1: sshkeda(no-re-exports): export default re-exports tests, imported from ./tests.ts",
        "error: [oxlint] src/mix-imports.ts:1:1: sshkeda(no-unused-code-grants): this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
        "error: [oxlint] src/mix-imports.ts:1:30: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] src/neighbour.ts:1:14: sshkeda(no-abbreviations): `env` contains an abbreviation of environment",
        "error: [oxlint] src/neighbour.ts:2:14: sshkeda(no-abbreviations): `cwd` contains an abbreviation of working directory",
        "error: [oxlint] src/neighbour.ts:3:14: sshkeda(no-abbreviations): `stdin` contains an abbreviation of standard input",
        "error: [oxlint] src/reach-the-stream.ts:1:1: sshkeda(no-unused-code-grants): this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
        "error: [oxlint] src/reach-the-stream.ts:2:21: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] src/reach-the-stream.ts:4:18: sshkeda(no-namespace-aliases): console is used without naming a member, so the bans on its members can't see which one runs",
        "error: [oxlint] src/reach-the-stream.ts:5:32: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] src/reach-the-stream.ts:6:31: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] src/reach-the-stream.ts:8:22: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] src/reach-the-stream.ts:9:30: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] src/replace-console.ts:1:25: sshkeda(no-node-console): Console from node:console is used outside a file allowed replacesTheConsole",
        "error: [oxlint] src/replace-console.ts:3:21: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] src/replace-console.ts:6:3: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] src/replace-console.ts:6:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method log",
        "error: [oxlint] src/s/output.ts:1:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] src/tests.ts:1:28: unicorn(no-useless-undefined): Do not use useless `undefined`.",
        "error: [oxlint] src/timers-and-polls.ts:1:26: import(no-duplicates): Module 'effect' is imported more than once in this file",
        "error: [oxlint] src/timers-and-polls.ts:2:39: eslint(no-duplicate-imports): 'effect' import is duplicated",
        "error: [oxlint] src/timers-and-polls.ts:18:20: sshkeda(no-clock-reads-and-sleeps): new Date() reads the current time",
        "error: [oxlint] src/timers-and-polls.ts:19:54: sshkeda(no-schedules): Schedule.spaced polls on a timer",
        "error: [oxlint] src/timers.ts:3:23: sshkeda(no-sleep): Effect.sleep is banned",
        "error: [oxlint] src/timers.ts:6:10: sshkeda(no-clock-reads-and-sleeps): Clock.sleep is banned",
        "error: [oxlint] src/timers.ts:8:39: sshkeda(no-sleep): Effect.delay is banned",
        "error: [oxlint] src/timers.ts:9:22: sshkeda(no-sleep): Stream.tick is banned",
        "error: [oxlint] src/timers.ts:10:51: sshkeda(no-sleep): Stream.debounce is banned",
        "error: [oxlint] src/timers.ts:12:3: sshkeda(no-sleep): Stream.throttle is banned",
        "error: [oxlint] src/timers.ts:15:3: sshkeda(no-sleep): Stream.throttleEffect is banned",
        "error: [oxlint] src/ungranted-runtime.ts:1:14: sshkeda(no-abbreviations): `env` contains an abbreviation of environment",
        "error: [oxlint] src/ungranted-runtime.ts:2:14: sshkeda(no-abbreviations): `cwd` contains an abbreviation of working directory",
        "error: [oxlint] src/ungranted-runtime.ts:3:14: sshkeda(no-abbreviations): `stdin` contains an abbreviation of standard input",
        "error: [oxlint] src/unused-console-grant.ts:1:1: sshkeda(no-unused-code-grants): this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
        "error: [oxlint] src/unused-fallback-grant.ts:1:1: sshkeda(no-fixed-fallbacks): this file is granted fallsBackToFixedValues, but uses nothing fallsBackToFixedValues allows",
        "error: [oxlint] still-banned.ts:4:27: import(no-duplicates): Module 'node:fs' is imported more than once in this file",
        "error: [oxlint] still-banned.ts:25:1: import(first): Import statements must come first",
        "error: [oxlint] still-banned.ts:25:22: sshkeda(no-node-path): importing node:path is banned",
        "error: [oxlint] still-banned.ts:26:1: import(first): Import statements must come first",
        "error: [oxlint] still-banned.ts:26:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] still-banned.ts:26:10: sshkeda(no-sync-file-access): appendFileSync from node:fs reaches the file system synchronously",
        "error: [oxlint] still-banned.ts:26:32: eslint(no-duplicate-imports): 'node:fs' import is duplicated",
        "error: [oxlint] still-banned.ts:27:41: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.",
        "error: [oxlint] still-banned.ts:28:40: sshkeda(no-type-predicates): `value is 1` is an unchecked type predicate",
        "error: [oxlint] still-banned.ts:30:14: typescript(no-unsafe-assignment): Unsafe assignment of an any value.",
        "error: [oxlint] still-banned.ts:30:24: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] still-banned.ts:31:80: sshkeda(no-schedules): Schedule.spaced polls without a deadline",
        "error: [oxlint] stop.ts:1:1: sshkeda(no-command-spawn): this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        "error: [oxlint] stop.ts:1:1: sshkeda(no-sql-clients): this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        "error: [oxlint] tests/granted-instant-retries.ts:4:22: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts",
        "error: [oxlint] tests/granted-instant-retries.ts:4:38: eslint(no-magic-numbers): No magic number: 3",
        "error: [oxlint] tests/idle.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] tests/instant-retries.ts:4:22: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts",
        "error: [oxlint] tests/instant-retries.ts:4:38: eslint(no-magic-numbers): No magic number: 3",
        "error: [oxlint] tests/instant-retries.ts:4:47: sshkeda(no-test-timeouts): Effect.timeout sets a deadline inside a test",
        "error: [oxlint] tests/listed.ts:5:52: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value [] and never reads the failure",
        "error: [oxlint] tests/polls.ts:4:27: sshkeda(no-test-timeouts): Schedule.spaced polls on a timer",
        "error: [oxlint] tests/polls.ts:4:57: sshkeda(no-test-timeouts): Effect.timeout sets a deadline inside a test",
        "error: [oxlint] tests/unbounded-polls.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] tests/unbounded-polls.ts:3:76: sshkeda(no-schedules): Schedule.spaced polls without a deadline",
        "error: [oxlint] unbounded-exponential.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] unbounded-exponential.ts:3:74: sshkeda(no-schedules): Schedule.exponential polls without a deadline",
        "error: [oxlint] unbounded-exponential.ts:4:76: sshkeda(no-schedules): Schedule.exponential polls without a deadline",
        "error: [oxlint] unbounded-retries.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] unbounded-retries.ts:3:74: sshkeda(no-schedules): Schedule.spaced polls without a deadline",
        "error: [oxlint] ungranted-exponential.ts:4:26: sshkeda(no-schedules): Schedule.exponential retries on a timer",
        "error: [oxlint] ungranted-exponential.ts:6:27: sshkeda(no-schedules): Schedule.exponential polls on a timer",
        "error: [oxlint] ungranted-exponential.ts:8:26: sshkeda(no-schedules): Schedule.jittered retries on a timer",
        "error: [oxlint] ungranted-exponential.ts:8:44: sshkeda(no-schedules): Schedule.exponential retries on a timer",
        "error: [oxlint] ungranted-exponential.ts:10:27: sshkeda(no-schedules): Schedule.exponential polls on a timer",
        "error: [oxlint] ungranted-exponential.ts:10:65: sshkeda(no-schedules): Schedule.jittered polls on a timer",
        "error: [oxlint] ungranted-retries.ts:4:22: sshkeda(no-schedules): Schedule.spaced retries on a timer",
        "error: [oxlint] unpermitted.ts:2:10: sshkeda(no-command-spawn): ChildProcess from effect/process starts a command directly",
        "error: [oxlint] unpermitted.ts:3:27: sshkeda(no-sql-clients): effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
        "error: [oxlint] unpermitted.ts:4:10: sshkeda(no-node-file-system): constants from node:fs reaches the file system directly",
        "error: [oxlint] unpermitted.ts:5:10: sshkeda(no-node-file-system): open from node:fs/promises reaches the file system directly",
        "error: [oxlint] unpermitted.ts:6:10: sshkeda(no-dynamic-import): createRequire from node:module is banned",
        "error: [oxlint] unpermitted.ts:7:10: sshkeda(no-command-spawn): spawn from node:child_process starts a command directly",
        'error: [oxlint] unpermitted.ts:9:28: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] unpermitted.ts:11:44: sshkeda(no-dynamic-import): dynamic import() is banned",
        "error: [oxlint] unpermitted.ts:14:27: sshkeda(no-schedules): Schedule.spaced polls on a timer",
        "error: [oxlint] unpermitted.ts:15:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.",
        "error: [oxlint] unpermitted.ts:15:21: sshkeda(no-config-reads): Config.int reads configuration",
        "error: [oxlint] unpermitted.ts:15:21: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        'error: [oxlint] unpermitted.ts:15:28: import(namespace): "int" not found in imported namespace "./Config.js".',
        "error: [oxlint] unpermitted.ts:16:21: sshkeda(no-config-reads): process.env reads configuration",
        "error: [oxlint] unpermitted.ts:17:34: sshkeda(no-config-reads): process.argv reads configuration",
        "error: [oxlint] unpermitted.ts:18:36: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] unpermitted.ts:19:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] unpermitted.ts:22:21: sshkeda(no-unverified-types): Schema.declare declares a type nothing verifies",
        "error: [oxlint] unpermitted.ts:22:45: sshkeda(no-type-predicates): `input is number` is an unchecked type predicate",
        "error: [oxlint] unpermitted.ts:23:63: sshkeda(no-unnamed-recovery): Effect.exit handles failures it does not name",
        "error: [oxlint] unpermitted.ts:24:93: sshkeda(no-failures-as-results): Effect.all turns each failure into a result",
        "error: [oxlint] watcher.ts:1:1: sshkeda(no-node-file-system): this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        "error: [oxlint] watcher.ts:1:22: sshkeda(no-node-file-system): node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        "error: [oxlint] watcher.ts:2:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        "error: [oxlint] watcher.ts:3:22: sshkeda(no-node-file-system): bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        "error: [oxlint] watcher.ts:4:26: sshkeda(no-node-file-system): bun:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        "error: [oxlint] watcher.ts:5:26: sshkeda(no-node-file-system): fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        "error: [oxlint] watcher.ts:5:26: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] watcher.ts:6:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] watcher.ts:6:23: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        "error: [oxlint] watcher.ts:6:23: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] watcher.ts:8:30: typescript(no-unsafe-return): Unsafe return of a value of type `any[]`.",
        "error: [oxlint] write-with-console-grant.ts:1:1: sshkeda(no-unused-code-grants): this file is granted replacesTheConsole, but uses nothing replacesTheConsole allows",
        "error: [oxlint] write-with-console-grant.ts:1:21: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write-with-console-grant.ts:2:22: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write-with-console-grant.ts:2:22: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] write-with-console-grant.ts:3:30: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write-with-console-grant.ts:7:1: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] write-with-console-grant.ts:7:1: typescript(no-unsafe-call): Unsafe construction of a(n) `error` type typed value.",
        "error: [oxlint] write-with-console-grant.ts:7:17: typescript(no-unsafe-member-access): Unsafe member access .Console on an `error` typed value.",
        "error: [oxlint] write-with-console-grant.ts:7:33: typescript(no-unsafe-member-access): Unsafe member access .log on an `error` typed value.",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-command-spawn): this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-dynamic-import): this file is granted importsDynamically, but uses nothing importsDynamically allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-node-file-system): this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-process-exit): this file is granted exitsTheProcess, but uses nothing exitsTheProcess allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-sql-clients): this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-unused-code-grants): this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows",
        "error: [oxlint] write-with-permissions.ts:1:1: sshkeda(no-unused-service-grants): granted service Store is not declared here",
        "error: [oxlint] write-with-permissions.ts:1:21: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write-with-permissions.ts:2:22: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write-with-permissions.ts:2:22: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] write-with-permissions.ts:3:30: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write-with-permissions.ts:7:1: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] write-with-permissions.ts:7:1: typescript(no-unsafe-call): Unsafe construction of a(n) `error` type typed value.",
        "error: [oxlint] write-with-permissions.ts:7:17: typescript(no-unsafe-member-access): Unsafe member access .Console on an `error` typed value.",
        "error: [oxlint] write-with-permissions.ts:7:33: typescript(no-unsafe-member-access): Unsafe member access .log on an `error` typed value.",
        "error: [oxlint] write.ts:1:21: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write.ts:2:22: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write.ts:2:22: unicorn(prefer-node-protocol): Prefer using the `node:` protocol when importing Node.js built-in modules.",
        "error: [oxlint] write.ts:3:30: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] write.ts:7:1: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] write.ts:7:1: typescript(no-unsafe-call): Unsafe construction of a(n) `error` type typed value.",
        "error: [oxlint] write.ts:7:17: typescript(no-unsafe-member-access): Unsafe member access .Console on an `error` typed value.",
        "error: [oxlint] write.ts:7:33: typescript(no-unsafe-member-access): Unsafe member access .log on an `error` typed value.",
        "error: [oxlint] wrong-service.ts:1:1: sshkeda(no-unused-service-grants): granted service Cache is not declared here",
        "error: [oxlint] wrong-service.ts:2:10: sshkeda(no-command-spawn): ChildProcess from effect/process starts a command directly",
        "error: [oxlint] wrong-service.ts:3:27: sshkeda(no-sql-clients): effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
        "error: [oxlint] wrong-service.ts:4:10: sshkeda(no-node-file-system): constants from node:fs reaches the file system directly",
        "error: [oxlint] wrong-service.ts:5:10: sshkeda(no-node-file-system): open from node:fs/promises reaches the file system directly",
        "error: [oxlint] wrong-service.ts:6:10: sshkeda(no-dynamic-import): createRequire from node:module is banned",
        "error: [oxlint] wrong-service.ts:7:10: sshkeda(no-command-spawn): spawn from node:child_process starts a command directly",
        "error: [oxlint] wrong-service.ts:9:28: sshkeda(no-service-declarations): Context.Service declares unlisted service Store",
        "error: [oxlint] wrong-service.ts:11:44: sshkeda(no-dynamic-import): dynamic import() is banned",
        "error: [oxlint] wrong-service.ts:14:27: sshkeda(no-schedules): Schedule.spaced polls on a timer",
        "error: [oxlint] wrong-service.ts:15:21: sshkeda(no-config-reads): Config.Int reads configuration",
        "error: [oxlint] wrong-service.ts:16:21: sshkeda(no-config-reads): process.env reads configuration",
        "error: [oxlint] wrong-service.ts:17:34: sshkeda(no-config-reads): process.argv reads configuration",
        "error: [oxlint] wrong-service.ts:18:36: sshkeda(no-command-spawn): Bun.spawn starts a command directly",
        "error: [oxlint] wrong-service.ts:19:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] wrong-service.ts:22:21: sshkeda(no-unverified-types): Schema.declare declares a type nothing verifies",
        "error: [oxlint] wrong-service.ts:22:45: sshkeda(no-type-predicates): `input is number` is an unchecked type predicate",
        "error: [oxlint] wrong-service.ts:23:63: sshkeda(no-unnamed-recovery): Effect.exit handles failures it does not name",
        "error: [oxlint] wrong-service.ts:24:93: sshkeda(no-failures-as-results): Effect.all turns each failure into a result",
      ],
    });
  }),
});

export const malformedGrantsAreRefused = Task.make({
  name: "check identifies invalid file paths, fields, names, lists and import restrictions in lint config",
  run: Effect.gen(function* () {
    const packages = Object.entries(MALFORMED_GRANTS).flatMap(
      ([name, argument]) =>
        [
          [`cases/${name}/package.json`, { name }],
          [`cases/${name}/tsconfig.json`, '{ "files": ["oxlint.config.ts"] }'],
          [`cases/${name}/oxlint.config.ts`, lintConfigSource(argument)],
        ] as const,
    );
    const output = yield* checkOutput({
      selectors: ["lint-config"],
      files: Object.fromEntries<Schema.Json>(packages),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [...MALFORMED_GRANT_DIAGNOSTICS],
    });
  }),
});

export const unknownPermissionsFailTypeChecking = Task.make({
  name: "check type-checks the public lintConfig signature for known and unknown grants and duplicate names",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["type-check"],
      files: {
        ...CHECK_PACKAGE_TYPE_FILES,
        "known.ts": `import { lintConfig } from "@sshkeda/check";
export const fromCode = (names: ReadonlyArray<"usesSqlDatabases" | "writesToTheTerminal">) => lintConfig({ "a.ts": { permissions: names } });
export const known = lintConfig({ "a.ts": { permissions: ["spawnsCommands", "usesSqlDatabases", "writesToTheTerminal", "opensFileHandles", "pollsWithADeadline"], declaresServices: ["Store"] } });
`,
        "unknown.ts": `import { lintConfig } from "@sshkeda/check";
export const unknown = lintConfig({ "a.ts": { permissions: ["everything"] } });
export const unnamedServices = lintConfig({ "a.ts": { permissions: ["services"] } });
export const unknownKey = lintConfig({ "a.ts": { deny: ["usesSqlDatabases"] } });
export const grantsNothing = lintConfig({ "a.ts": {} });
export const grantedTwice = lintConfig({ "a.ts": { permissions: ["usesSqlDatabases"] }, "a.ts": { permissions: ["writesToTheTerminal"] } });
export const retired = lintConfig({ "a.ts": { permissions: ["errors"] } });
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] unknown.ts:2:61: TS2322: Type '\"everything\"' is not assignable to type 'Permission'.",
        "error: [type-check] unknown.ts:3:69: TS2322: Type '\"services\"' is not assignable to type 'Permission'.",
        "error: [type-check] unknown.ts:4:50: TS2353: Object literal may only specify known properties, and 'deny' does not exist in type 'GrantWithAField'.",
        "error: [type-check] unknown.ts:5:43: TS2322: Type '{}' is not assignable to type 'GrantWithAField'.",
        "error: [type-check] unknown.ts:6:89: TS1117: An object literal cannot have multiple properties with the same name.",
        "error: [type-check] unknown.ts:7:61: TS2322: Type '\"errors\"' is not assignable to type 'Permission'.",
      ],
    });
  }),
});
