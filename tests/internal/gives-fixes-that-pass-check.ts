import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";

const FORK_JOIN = "yield* Fiber.join(fiber)";
const TIMED_RETRY = 'Schedule.spaced("100 millis")';
const DEADLINE = 'Effect.timeout("5 seconds")';
const NAMED_FALLBACK = 'Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(""))';
const INLINE_MODULE_URL = 'new URL("module.ts", import.meta.url)';

const readFiles = (name: string, steps: string, imports = "Effect, FileSystem") =>
  `import { ${imports} } from "effect";

export const ${name} = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  ${steps}
});
`;

const FILES = {
  "tests/fork-before.ts": readFiles(
    "removeLater",
    'yield* Effect.forkScoped(fileSystem.remove("stale"));',
  ),
  "tests/fork-after.ts": readFiles(
    "removeLater",
    `const fiber = yield* Effect.forkScoped(fileSystem.remove("stale"));
  ${FORK_JOIN};`,
    "Effect, Fiber, FileSystem",
  ),
  "tests/retry-before.ts": readFiles(
    "readEventually",
    'return yield* fileSystem.readFileString("ready").pipe(Effect.retry({ times: 3 }));',
  ),
  "tests/retry-after.ts": readFiles(
    "readEventually",
    `return yield* fileSystem
    .readFileString("ready")
    .pipe(Effect.retry({ schedule: ${TIMED_RETRY}, times: 3 }), ${DEADLINE});`,
    "Effect, FileSystem, Schedule",
  ),
  "tests/fallback-before.ts": readFiles(
    "readOrEmpty",
    'return yield* fileSystem.readFileString("notes").pipe(Effect.catchTag("PlatformError", () => Effect.succeed("")));',
  ),
  "tests/fallback-after.ts": readFiles(
    "readOrEmpty",
    `return yield* fileSystem.readFileString("notes").pipe(${NAMED_FALLBACK});`,
  ),
  "tests/module-before.ts": "export const source = new URL(import.meta.path);\n",
  "tests/module-after.ts": `export const source = ${INLINE_MODULE_URL.replace("module.ts", "module-after.ts")};\n`,
  "oxlint.config.ts": lintConfigSource(
    `{
  "tests/fork-before.ts": { permissions: ["handlesEveryFailure"] },
  "tests/fork-after.ts": { permissions: ["handlesEveryFailure"] },
  "tests/retry-after.ts": { permissions: ["pollsWithADeadline"] },
}`,
  ),
};

const REPORTED = /^(?:error|warning): \[[^\]]+\] (?<file>tests\/[^:]+):\S* (?<rule>\S+)/u;

export const givesFixesThatPassCheck = Task.make({
  name: "the docs and messages name a fix for a fork that drops its failures, an instant retry, a fixed fallback and a module path built from import.meta.path that Check passes, where the fix each reader reached for got a finding from another rule",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const docs = yield* fileSystem.readFileString("docs/how-to-make-check-pass.md");
    expect(docs).toContain(INLINE_MODULE_URL.replace("module.ts", "worker.ts"));
    expect(
      [FORK_JOIN, TIMED_RETRY, DEADLINE, NAMED_FALLBACK].filter((fix) => !docs.includes(fix)),
    ).toEqual([]);
    const output = yield* checkOutput({
      selectors: ["oxlint", "checker-queries", "effect-tsgo"],
      files: FILES,
    });
    const reported = output.diagnostics.flatMap((line) => {
      const groups = REPORTED.exec(line)?.groups;
      const isReported =
        groups !== undefined && !(groups["rule"] ?? "").startsWith("export-placement");
      return isReported ? [`${groups["file"] ?? ""} ${groups["rule"] ?? ""}`] : [];
    });
    expect(reported.toSorted()).toEqual([
      "tests/fallback-before.ts sshkeda(no-fixed-fallbacks):",
      "tests/fork-before.ts fork-failures",
      "tests/module-before.ts import-boundaries",
      "tests/retry-before.ts sshkeda(no-instant-retries):",
    ]);
    expect(
      output.diagnostics.filter(
        (line) => line.includes("tests/module-before.ts") && !line.includes("export-placement"),
      ),
    ).toEqual([
      `error: [checker-queries] tests/module-before.ts:1: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task. Write the URL inline as ${INLINE_MODULE_URL.replace("module.ts", "module-before.ts")}.`,
    ]);
  }).pipe(Effect.scoped),
});

const LOGGED_CLEANUP =
  'Effect.catchTag("PlatformError", (error) => Effect.logWarning("cleanup failed", error))';

const cleanUpWith = (handling: string) =>
  readFiles(
    "withScratch",
    `yield* Effect.addFinalizer(() => fileSystem.remove("scratch")${handling});`,
  );

export const givesAFinalizerFixThatPassesCheck = Task.make({
  name: "the docs name a fix for a fixed fallback in a finalizer, which may not fail, that logs the failed cleanup and passes Check and type-check",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const docs = yield* fileSystem.readFileString("docs/how-to-make-check-pass.md");
    expect(docs).toContain(LOGGED_CLEANUP);
    const output = yield* checkOutput({
      selectors: ["oxlint", "checker-queries", "effect-tsgo", "type-check"],
      files: {
        "tests/finalizer-before.ts": cleanUpWith(
          '.pipe(Effect.catchTag("PlatformError", () => Effect.void))',
        ),
        "tests/finalizer-removed.ts": cleanUpWith(""),
        "tests/finalizer-after.ts": cleanUpWith(`.pipe(${LOGGED_CLEANUP})`),
      },
    });
    const reportedFiles = output.diagnostics.flatMap((line) => {
      const file = REPORTED.exec(line)?.groups?.["file"];
      const isReported = file !== undefined && !line.includes("export-placement");
      return isReported ? [file] : [];
    });
    expect([...new Set(reportedFiles)].toSorted()).toEqual([
      "tests/finalizer-before.ts",
      "tests/finalizer-removed.ts",
    ]);
    expect(
      output.diagnostics.some(
        (line) => line.includes("tests/finalizer-before.ts") && line.includes("no-fixed-fallbacks"),
      ),
    ).toBe(true);
    expect(
      output.diagnostics.some((line) => line.includes("[type-check] tests/finalizer-removed.ts")),
    ).toBe(true);
  }).pipe(Effect.scoped),
});

const STEPS_WITH_THEIR_OWN_FAKES =
  "run: Effect.gen(function* () { const start = yield* work.pipe(Effect.provide(clockAt(0))); const later = yield* work.pipe(Effect.provide(clockAt(LATER_TIME))); return later - start; })";

const PREDICTABLE_EXAMPLES = {
  workerUrl: 'new URL("worker.ts", import.meta.url)',
  ref: "yield* Ref.make(0)",
  deferred: "yield* Deferred.make<string>()",
  testClock: "TestClock.layer()",
} as const;

const PREDICTABLE_NAMES = [
  "import.meta.path",
  "import.meta.dir",
  "run",
  "Task.make",
  "BunRuntime.runMain",
] as const;

const codeSpansIn = (text: string) =>
  [...text.matchAll(/`(?<code>[^`]+)`/gu)].map((match) => match.groups?.["code"] ?? "");

export const predictableExamplesPassCheck = Task.make({
  name: "every code example in the Predictable section of the docs is applied with its exact text and passes Check and type-check",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const docs = yield* fileSystem.readFileString("docs/how-to-make-check-pass.md");
    const section = docs.slice(
      docs.indexOf("## Predictable"),
      docs.indexOf("## Decide if a rule is worth it"),
    );
    expect([...new Set(codeSpansIn(section))].toSorted()).toEqual(
      [...Object.values(PREDICTABLE_EXAMPLES), ...PREDICTABLE_NAMES].toSorted(),
    );
    const output = yield* checkOutput({
      selectors: ["oxlint", "checker-queries", "effect-tsgo", "type-check"],
      files: {
        "tests/internal/clock.ts": `import { Task } from "@sshkeda/task";
import { Context, Deferred, Effect, Layer, Ref, Schema } from "effect";
import { TestClock } from "effect/testing";

class Clock extends Context.Service<Clock, { readonly now: number }>()("Clock") {}
const clockAt = (now: number) => Layer.succeed(Clock)({ now });
const work = Clock.use((clock) => Effect.succeed(clock.now));
const LATER_TIME = 5;
export const elapsed = Task.make({ name: "elapsed", output: Schema.Finite, ${STEPS_WITH_THEIR_OWN_FAKES} });
export const advanced = Task.make({ name: "advanced", run: TestClock.adjust("1 second").pipe(Effect.provide(${PREDICTABLE_EXAMPLES.testClock})) });
export const counted = Task.make({
  name: "counted",
  output: Schema.String,
  run: Effect.gen(function* () {
    const count = ${PREDICTABLE_EXAMPLES.ref};
    const ready = ${PREDICTABLE_EXAMPLES.deferred};
    yield* Ref.update(count, (value) => value + 1);
    yield* Deferred.succeed(ready, "ready");
    return yield* Deferred.await(ready);
  }),
});
`,
        "tests/internal/worker-url.ts": `export const workerUrl = () => ${PREDICTABLE_EXAMPLES.workerUrl};\n`,
        "tests/internal/worker.ts": 'export const WORKER_NAME = "worker";\n',
        "oxlint.config.ts": lintConfigSource(
          '{ "tests/internal/clock.ts": { declaresServices: ["Clock"] } }',
        ),
      },
    });
    expect(
      output.diagnostics.filter(
        (line) => REPORTED.test(line) && !line.includes("export-placement"),
      ),
    ).toEqual([]);
    expect(output.tasks["type-check"]).toBe("passed");
  }).pipe(Effect.scoped),
});
