import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const LOOKALIKE_METHODS = [
  "runSync",
  "runSyncExit",
  "runPromise",
  "runPromiseExit",
  "runFork",
  "runCallback",
  "addObserver",
  "pollUnsafe",
  "runMain",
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
  "appendFileSync",
  "writeFileSync",
  "writeSync",
  "writevSync",
  "fsyncSync",
  "fdatasyncSync",
  "openSync",
  "closeSync",
] as const;

export const rejectsBannedMembersByDeclaration = Task.make({
  name: "banned members require an Effect or filesystem receiver and declaration",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint", "checker-queries"],
      groupDiagnosticsByTask: true,
      files: {
        "src/forward.ts":
          'export { runSync as start } from "effect/Effect";\nexport { readFileSync as read } from "node:fs";',
        "src/real.ts": `import { Effect } from "effect";
import type { Fiber } from "effect";
import { BunRuntime } from "@effect/platform-bun";
import { start, read } from "./forward.ts";
import { readFileSync as readFromDisk } from "node:fs";
import type * as FileSystem from "node:fs";

const runner = Effect;
const { runCallback: callback } = runner;
export const outcomes = [start, read, runner.runSyncExit, runner.runPromise, runner.runPromiseExit, runner.runFork, callback, readFromDisk];
export const observers = (fiber: Fiber.Fiber<void>) => {
  const { addObserver: observe } = fiber;
  return [observe, fiber["pollUnsafe"]];
};
const platform = BunRuntime;
export const runProgram = platform.runMain;
export const readDisk = (files: typeof FileSystem) => files.readFileSync("source.ts");
`,
        "src/lookalikes.ts": `const email = {
  ${LOOKALIKE_METHODS.map((member) => `${member}: () => 1`).join(",\n")}
};
export const outcomes = [${LOOKALIKE_METHODS.map((member) => `email.${member}()`).join(", ")}];
`,
      },
    });
    const got = diagnostics.filter((line) =>
      /sshkeda\(no-(?:node-file-system|sync-file-access|unnamed-recovery)\)|SyncCall:/u.test(line),
    );
    expect(got).toEqual([
      "error: [oxlint] src/real.ts:4:10: sshkeda(no-unnamed-recovery): runSync handles failures it does not name",
      "error: [oxlint] src/real.ts:4:17: sshkeda(no-sync-file-access): readFileSync reaches the file system synchronously",
      "error: [oxlint] src/real.ts:5:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously",
      "error: [oxlint] src/real.ts:9:9: sshkeda(no-unnamed-recovery): runCallback handles failures it does not name",
      "error: [oxlint] src/real.ts:10:39: sshkeda(no-unnamed-recovery): runSyncExit handles failures it does not name",
      "error: [oxlint] src/real.ts:10:59: sshkeda(no-unnamed-recovery): runPromise handles failures it does not name",
      "error: [oxlint] src/real.ts:10:78: sshkeda(no-unnamed-recovery): runPromiseExit handles failures it does not name",
      "error: [oxlint] src/real.ts:10:101: sshkeda(no-unnamed-recovery): runFork handles failures it does not name",
      "error: [oxlint] src/real.ts:12:11: sshkeda(no-unnamed-recovery): addObserver handles failures it does not name",
      "error: [oxlint] src/real.ts:13:20: sshkeda(no-unnamed-recovery): pollUnsafe handles failures it does not name",
      "error: [oxlint] src/real.ts:16:27: sshkeda(no-unnamed-recovery): runMain handles failures it does not name",
      "error: [oxlint] src/real.ts:17:55: sshkeda(no-sync-file-access): readFileSync reaches the file system synchronously",
    ]);
  }),
});
