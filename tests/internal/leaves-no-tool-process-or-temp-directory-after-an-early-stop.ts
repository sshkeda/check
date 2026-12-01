import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Clock, Duration, Effect, FileSystem, Path, Schema } from "effect";

import { stagedCheckModule } from "../shared/checked-project.ts";
import { consumerCheckout } from "../shared/consumer-checkout.ts";

const MILLISECONDS_AFTER_THE_RUN_LINE = "0 100 200".split(" ");

const EARLY_STOP_POINTS = [
  "at-once",
  "run-process",
  ...MILLISECONDS_AFTER_THE_RUN_LINE.map((milliseconds) => `run-line-and-${milliseconds}ms`),
];

const LIVE_TOOL_STOP_POINTS = [
  "live-tool-and-0ms",
  "live-tool-and-100ms",
  "live-tool-and-200ms",
] as const;
const LEAST_STOPS_WITH_A_LIVE_TOOL = 3;
const STOP_ATTEMPT_BUDGET = "6 minutes";
const LIVE_TOOL_PASSES = 10;

const SOURCES = {
  "src/index.ts":
    'import { schema } from "./internal/schema.ts";\n\nexport const VALUE = schema.catch("fallback");\n',
  "src/internal/schema.ts": "export const schema = { catch: (fallback: string) => fallback };\n",
} as const;

const STOP_PROBE = String.raw`
const { readdirSync } = await import("node:fs");
const [checkScript, cwd, temporary, state, signal, stopPoint] = process.argv.slice(2);
const POLL = 10;
const LIVE_TOOL_POLL = 2;
const STOP_POINT_LIMIT = 20000;
const EXIT_LIMIT = 10000;
const CONTROL_EXIT_LIMIT = 30000;
const LEFTOVER_GRACE = 300;
const READING_LIMIT = 1000;
const started = performance.now();
const elapsed = () => Math.round(performance.now() - started);
const secondsOf = (text) =>
  text
    .replace("-", ":")
    .split(":")
    .map(Number)
    .reduce((total, part, index, parts) => total + part * [86400, 3600, 60, 1].slice(-parts.length)[index], 0);
const list = async () =>
  (await new Response(Bun.spawn(["ps", "-A", "-o", "pid=,ppid=,pgid=,stat=,etime=,lstart="]).stdout).text())
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const [pid, ppid, pgid, stat, etime, ...start] = line.trim().split(/\s+/);
      return {
        pid: Number(pid),
        ppid: Number(ppid),
        pgid: Number(pgid),
        isZombie: stat.startsWith("Z"),
        startedSecondsAgo: secondsOf(etime),
        startTime: start.join(" "),
      };
    });
const child = Bun.spawn([process.execPath, checkScript], {
  cwd,
  env: { ...process.env, TMPDIR: temporary, SSHKEDA_TASK_STATE_DIRECTORY: state },
  detached: true,
  stdout: "pipe",
  stderr: "pipe",
});
const root = child.pid;
const isRoot = (row) => row.pid === root && row.ppid === process.pid && row.pgid === root;
const stillTheSame = (previous, row) =>
  !row.isZombie && row.pid === previous.pid && row.pgid === previous.pgid && row.startTime === previous.startTime;
const descendants = new Map();
const groups = new Set([root]);
let runProcessAt = null;
let firstToolAt = null;
const depthOf = (row) => {
  if (isRoot(row)) return 0;
  const known = descendants.get(row.pid);
  return known && stillTheSame(known, row) ? known.depth : undefined;
};
const record = (rows) => {
  const byPid = new Map(rows.map((row) => [row.pid, row]));
  let grew = true;
  while (grew) {
    grew = false;
    for (const row of rows) {
      const parent = byPid.get(row.ppid);
      const parentDepth = parent && depthOf(parent);
      if (!row.isZombie && depthOf(row) === undefined && parentDepth !== undefined) {
        descendants.set(row.pid, { ...row, depth: parentDepth + 1 });
        groups.add(row.pgid);
        runProcessAt ??= elapsed();
        grew = true;
      }
    }
  }
  const liveTools = rows.filter((row) => (depthOf(row) ?? 0) >= 2).length;
  if (liveTools > 0) firstToolAt ??= elapsed();
  return liveTools;
};
let printed = "";
let runLineAt = null;
const collect = async (stream) => {
  const decoder = new TextDecoder();
  for await (const chunk of stream) {
    printed += decoder.decode(chunk);
    if (runLineAt === null && printed.includes("run: ")) {
      runLineAt = elapsed();
    }
  }
};
const reading = Promise.all([collect(child.stdout), collect(child.stderr)]);
let exited = false;
child.exited.then(() => {
  exited = true;
});
const after = (mark, prefix) => {
  const delay = Number(new RegExp("^" + prefix + "-and-(\\d+)ms$").exec(stopPoint)?.[1] ?? Number.NaN);
  return Number.isNaN(delay) ? null : () => mark() !== null && elapsed() >= mark() + delay;
};
const liveToolDelayReached = after(() => firstToolAt, "live-tool");
const isReached =
  after(() => runLineAt, "run-line") ??
  (liveToolDelayReached && ((liveTools) => liveToolDelayReached() && liveTools > 0)) ??
  { "at-once": () => true, "run-process": () => runProcessAt !== null }[stopPoint] ??
  (() => true);
const signalRoot = (rows, stopSignal) => {
  if (exited || !rows.some((row) => isRoot(row) && !row.isZombie)) return false;
  try {
    process.kill(root, stopSignal);
    return true;
  } catch {
    return false;
  }
};
let signalledAt = null;
let reachedStopPoint = false;
let liveToolsAtSignal = 0;
if (signal !== "none") {
  while (!exited) {
    const rows = await list();
    const liveTools = record(rows);
    reachedStopPoint = isReached(liveTools);
    const outOfTime = elapsed() >= STOP_POINT_LIMIT;
    // Use the same process list to choose the stop and count the live tools.
    if ((reachedStopPoint || outOfTime) && signalRoot(rows, signal)) {
      liveToolsAtSignal = liveTools;
      signalledAt = elapsed();
      break;
    }
    if (outOfTime) break;
    await Bun.sleep(liveToolDelayReached && runLineAt !== null ? LIVE_TOOL_POLL : POLL);
  }
}
let polling = true;
const poller = (async () => {
  while (polling && !exited) {
    record(await list());
    await Bun.sleep(POLL);
  }
})();
const exitedInTime = await Promise.race([
  child.exited.then(() => true),
  Bun.sleep(signal === "none" ? CONTROL_EXIT_LIMIT : EXIT_LIMIT).then(() => false),
]);
if (!exitedInTime) {
  signalRoot(await list(), "SIGKILL");
  await child.exited;
}
const exitedAt = elapsed();
polling = false;
await poller;
const traced = new Set();
const walk = (directory, depth) => {
  let names = [];
  try {
    names = readdirSync(directory);
  } catch {
    return [];
  }
  return names.flatMap((name) =>
    name === "trace.jsonl" ? [directory + "/" + name] : depth < 3 ? walk(directory + "/" + name, depth + 1) : [],
  );
};
for (const file of walk(state + "/runs", 0)) {
  for (const match of (await Bun.file(file).text()).matchAll(/"process\.pid","value":\{"intValue":"?(\d+)/g)) {
    traced.add(Number(match[1]));
  }
}
const runSeconds = Math.ceil((performance.now() - started) / 1000) + 1;
const isLeftover = (row) =>
  !row.isZombie &&
  row.pid !== root &&
  (groups.has(row.pgid) || depthOf(row) !== undefined || traced.has(row.pgid)) &&
  row.startedSecondsAgo <= runSeconds;
let survivors = (await list()).filter(isLeftover);
const graceFrom = performance.now();
while (survivors.length > 0 && performance.now() - graceFrom < LEFTOVER_GRACE) {
  await Bun.sleep(20);
  survivors = (await list()).filter(isLeftover);
}
for (const survivor of survivors) {
  if ((await list()).some((row) => stillTheSame(survivor, row))) {
    try {
      process.kill(survivor.pid, "SIGKILL");
    } catch {}
  }
}
await Promise.race([reading, Bun.sleep(READING_LIMIT)]);
console.log(JSON.stringify({
  signal,
  stopPoint,
  reachedStopPoint,
  signalledAt,
  runProcessAt,
  runLineAt,
  firstToolAt,
  liveToolsAtSignal,
  exitedAt,
  exitedInTime,
  exitCode: child.exitCode,
  signalCode: child.signalCode,
  childProcesses: descendants.size,
  tracedProcesses: traced.size,
  survivors: survivors.map((row) => row.pid + " pgid " + row.pgid),
  leftovers: readdirSync(temporary),
  lastLines: printed.trim().split("\n").slice(-2),
}));
process.exit(0);
`;

const StopReport = Schema.fromJsonString(
  Schema.Struct({
    signal: Schema.String,
    stopPoint: Schema.String,
    reachedStopPoint: Schema.Boolean,
    signalledAt: Schema.NullOr(Schema.Int),
    runProcessAt: Schema.NullOr(Schema.Int),
    runLineAt: Schema.NullOr(Schema.Int),
    firstToolAt: Schema.NullOr(Schema.Int),
    liveToolsAtSignal: Schema.Int,
    exitedAt: Schema.Int,
    exitedInTime: Schema.Boolean,
    exitCode: Schema.NullOr(Schema.Int),
    signalCode: Schema.NullOr(Schema.String),
    childProcesses: Schema.Int,
    tracedProcesses: Schema.Int,
    survivors: Schema.Array(Schema.String),
    leftovers: Schema.Array(Schema.String),
    lastLines: Schema.Array(Schema.String),
  }),
);

const decodeStopReport = Schema.decodeEffect(StopReport);

const countLiveToolStops = (reports: readonly (typeof StopReport.Type)[]) =>
  reports.filter(
    ({ reachedStopPoint, signalledAt, liveToolsAtSignal }) =>
      reachedStopPoint && signalledAt !== null && liveToolsAtSignal > 0,
  ).length;

const stopCheckAt = (probe: string, checkScript: string, signal: string, stopPoint: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    yield* consumerCheckout(directory, "stopped", SOURCES);
    const scratch = yield* fileSystem.makeTempDirectoryScoped();
    const temporary = path.join(scratch, "tmp");
    const state = path.join(scratch, "state");
    yield* fileSystem.makeDirectory(temporary);
    yield* fileSystem.makeDirectory(state);
    const printed = yield* Task.exec("bun", [
      probe,
      checkScript,
      directory,
      temporary,
      state,
      signal,
      stopPoint,
    ]);
    const report = printed.trim().split("\n").at(-1) ?? "";
    yield* Effect.log(`stop probe: ${report}`);
    return yield* decodeStopReport(report);
  }).pipe(Effect.scoped);

const withStopProbe = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const probe = path.join(yield* fileSystem.makeTempDirectoryScoped(), "stop-probe.ts");
  yield* fileSystem.writeFileString(probe, STOP_PROBE);
  const checkScript = yield* path.fromFileUrl(
    stagedCheckModule(new URL("../../scripts/check.ts", import.meta.url)),
  );
  return { probe, checkScript };
});

const leavesNothingAfterEarlyStopsBy = (signal: "SIGINT" | "SIGTERM") =>
  Task.make({
    name: `a full check stopped by ${signal} at once, at its run process, up to 200 ms after its run line or while a tool is running leaves no tool process and no temp directory`,
    timeout: "8 minutes",
    run: Effect.gen(function* () {
      const stopAttemptsEnd =
        (yield* Clock.monotonicTimeNanos) + Duration.toNanosUnsafe(STOP_ATTEMPT_BUDGET);
      const { probe, checkScript } = yield* withStopProbe;
      const earlyReports = yield* Effect.forEach(EARLY_STOP_POINTS, (stopPoint) =>
        stopCheckAt(probe, checkScript, signal, stopPoint),
      );
      const liveToolReports: (typeof StopReport.Type)[] = [];
      const liveToolAttempts = Array.from(
        { length: LIVE_TOOL_PASSES },
        () => LIVE_TOOL_STOP_POINTS,
      ).flat();
      for (const stopPoint of liveToolAttempts) {
        const enoughStops = countLiveToolStops(liveToolReports) >= LEAST_STOPS_WITH_A_LIVE_TOOL;
        const outOfTime = (yield* Clock.monotonicTimeNanos) >= stopAttemptsEnd;
        const done = enoughStops || outOfTime;
        if (done) {
          break;
        }
        const report = yield* stopCheckAt(probe, checkScript, signal, stopPoint);
        liveToolReports.push(report);
      }
      expect(
        earlyReports.map(({ stopPoint, reachedStopPoint, signalledAt }) => ({
          stopPoint,
          reachedStopPoint,
          stoppedBeforeExit: signalledAt !== null,
        })),
      ).toEqual(
        EARLY_STOP_POINTS.map((stopPoint) => ({
          stopPoint,
          reachedStopPoint: true,
          stoppedBeforeExit: true,
        })),
      );
      const reports = [...earlyReports, ...liveToolReports];
      expect(
        reports.map(({ stopPoint, exitedInTime, survivors, leftovers }) => ({
          stopPoint,
          exitedInTime,
          survivors,
          leftovers,
        })),
      ).toEqual(
        reports.map(({ stopPoint }) => ({
          stopPoint,
          exitedInTime: true,
          survivors: [],
          leftovers: [],
        })),
      );
      expect(countLiveToolStops(liveToolReports)).toBeGreaterThanOrEqual(
        LEAST_STOPS_WITH_A_LIVE_TOOL,
      );
    }).pipe(Effect.scoped),
  });

export const leavesNothingAfterAnEarlyInterrupt = leavesNothingAfterEarlyStopsBy("SIGINT");

export const leavesNothingAfterAnEarlyTermination = leavesNothingAfterEarlyStopsBy("SIGTERM");

export const theStopProbeSeesTheToolsOfAPassingRun = Task.make({
  name: "the early-stop probe sees the tool processes of a passing full check that it does not stop, and that run leaves no tool process and no temp directory",
  timeout: "1 minute",
  run: Effect.gen(function* () {
    const { probe, checkScript } = yield* withStopProbe;
    const report = yield* stopCheckAt(probe, checkScript, "none", "at-once");
    expect(report.tracedProcesses).toBeGreaterThan(0);
    expect({
      exitedInTime: report.exitedInTime,
      exitCode: report.exitCode,
      summary: report.lastLines[0]?.replace(/, [\d.]+s$/u, ""),
      survivors: report.survivors,
      leftovers: report.leftovers,
    }).toEqual({
      exitedInTime: true,
      exitCode: 0,
      summary: "passed: 18 tasks",
      survivors: [],
      leftovers: [],
    });
  }).pipe(Effect.scoped),
});
