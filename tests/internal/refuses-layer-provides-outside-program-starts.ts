import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { STRICT_COMPILER_OPTIONS, checkOutput } from "../shared/check-output.ts";
import { FORMAT_CONFIG_TEXT, makeProject } from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const SERVICES = `import { Context, Effect, Layer } from "effect";
export class Clock extends Context.Service<Clock, { readonly now: Effect.Effect<number> }>()("Clock") {}
export const clockServices = Layer.succeed(Clock)({ now: Effect.succeed(0) });
export const clockServicesFor = (start: number) => Layer.succeed(Clock)({ now: Effect.succeed(start) });
export const buildClockServices = (start: number) => Layer.build(clockServicesFor(start));
export const work = Effect.flatMap(Clock.asEffect(), (clock) => clock.now);
export const builtClockServices = Layer.build(clockServices);
export const buildInGenerator = () => Effect.gen(function* () { return yield* Layer.build(clockServices); });
`;

const TASK_SCRIPT = `import { Task } from "@sshkeda/task";
import { Task as Tasks } from "@sshkeda/task";
import { Effect, Schema } from "effect";
import { clockServices, work } from "../src/services.ts";
export const main = Task.make({ name: "main", output: Schema.Finite, run: work.pipe(Effect.provide(clockServices)) });
const provided = work.pipe(Effect.provide(clockServices));
export default Tasks.make({ name: "provided", output: Schema.Finite, run: provided });
export const helper = work.pipe(Effect.provide(clockServices));
`;

const layerPackage = (
  name: string,
  files: Parameters<typeof nestedCheckFiles>[1],
  options: Parameters<typeof nestedCheckFiles>[2] = {},
) =>
  nestedCheckFiles(
    name,
    {
      "package.json": { name, type: "module", exports: { "./*": "./src/*.ts" } },
      "src/services.ts": SERVICES,
      ...files,
    },
    options,
  );

const EFFECT_DECLARATIONS = "build/esm/types";

const linkRelocatedEffect = (directory: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const effect = path.join(directory, "cases/relocated/node_modules/effect");
    const declarations = path.join(effect, EFFECT_DECLARATIONS);
    yield* fileSystem.makeDirectory(path.dirname(declarations), { recursive: true });
    yield* fileSystem.symlink(path.resolve("node_modules/effect/dist"), declarations);
    const manifest = yield* fileSystem.readFileString(
      path.resolve("node_modules/effect/package.json"),
    );
    yield* fileSystem.writeFileString(
      path.join(effect, "package.json"),
      manifest.replaceAll("./dist/", `./${EFFECT_DECLARATIONS}/`),
    );
  });

const makeLayerProject = (files: Parameters<typeof makeProject>[1]) =>
  makeProject(
    { target: "ES2024", ...STRICT_COMPILER_OPTIONS },
    {
      ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
      "package.json": { name: "checked", type: "module", exports: { "./*": "./src/*.ts" } },
      "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
      "src/services.ts": SERVICES,
      ...files,
    },
    undefined,
    { exclude: ["node_modules", "oxlint.config.ts", "oxfmt.config.ts"] },
  );

const checkProjectUnderTaskPackage = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fileSystem.makeTempDirectoryScoped();
  const directory = path.join(root, "node_modules/@sshkeda/task");
  yield* fileSystem.makeDirectory(path.dirname(directory), { recursive: true });
  const project = yield* makeLayerProject({
    "src/main.ts": `import { Effect } from "effect";
import { clockServices, work } from "./services.ts";
export const run = (program: Effect.Effect<number>) => program;
run(work.pipe(Effect.provide(clockServices)));
`,
  });
  yield* fileSystem.rename(project.directory, directory);
  return yield* checkOutput({ ...project, directory, selectors: ["checker-queries"] });
});

const SELF_IMPORTING_TASK_PACKAGE = {
  "package.json": { name: "@sshkeda/task", type: "module", exports: { ".": "./src/index.ts" } },
  "src/index.ts": 'export * as Task from "./lib/task/index.ts";\n',
  "src/lib/task/index.ts": 'export { make } from "./internal/make.ts";\n',
  "src/lib/task/internal/make.ts": `import type { Effect } from "effect";
export const make = (definition: { readonly name: string; readonly run: Effect.Effect<number> }) => definition;
`,
  "tests/clock.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
export const clockTest = Task.make({ name: "clock", run: work.pipe(Effect.provide(clockServices)) });
export const outsideStart = work.pipe(Effect.provide(clockServices));
`,
} as const;

const checkSelfImportingTaskPackage = (linkTo?: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeLayerProject(SELF_IMPORTING_TASK_PACKAGE);
    const installed = path.join(project.directory, "node_modules/@sshkeda/task");
    yield* fileSystem.remove(installed);
    if (linkTo !== undefined) {
      yield* fileSystem.symlink(linkTo, installed);
    }
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    return output.diagnostics.filter((line) => line.includes("layer-provides"));
  });

export const countsASelfImportedTaskMakeAsAProgramStart = Task.make({
  name: "Check counts Task.make as a program start in the package that defines it, whether it imports itself through a link to its own directory or by its own name",
  run: Effect.gen(function* () {
    const outsideStart =
      "error: [checker-queries] tests/clock.ts:5:39: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program";
    expect(yield* checkSelfImportingTaskPackage("../..")).toEqual([outsideStart]);
    expect(yield* checkSelfImportingTaskPackage()).toEqual([outsideStart]);
  }).pipe(Effect.scoped),
});

export const acceptsAHelperThatBuildsTheWholeRunOfEveryTask = Task.make({
  name: "Check allows a layer provided on the whole result of a local helper only when every use of the helper is the whole run of a task, through a local wrapper, a helper that returns it or a pipe step",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "tests/clock.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
const makeTest = (name: string, body: typeof work) => Task.make({ name, run: body, timeout: "1 minute" });
const withClock = (steps: typeof work) => Effect.gen(function* () { return yield* steps; }).pipe(Effect.provide(clockServices));
function caseOf(steps: typeof work) { return withClock(steps); }
const provideClock = (effect: typeof work) => effect.pipe(Effect.provide(clockServices));
export const first = makeTest("first", withClock(work));
export const second = Task.make({ name: "second", run: withClock(work) });
export const third = makeTest("third", caseOf(work));
export const fourth = Task.make({ name: "fourth", run: work.pipe(provideClock) });
export const direct = makeTest("direct", work.pipe(Effect.provide(clockServices)));
const partOfARun = (steps: typeof work) => steps.pipe(Effect.provide(clockServices));
export const fifth = Task.make({ name: "fifth", run: partOfARun(work) });
export const sixth = Task.make({ name: "sixth", run: Effect.gen(function* () { yield* partOfARun(work); return yield* work; }) });
const innerProvide = (steps: typeof work) => Effect.gen(function* () { return yield* steps.pipe(Effect.provide(clockServices)); });
export const seventh = Task.make({ name: "seventh", run: innerProvide(work) });
export const sharedWithClock = (steps: typeof work) => steps.pipe(Effect.provide(clockServices));
export const eighth = Task.make({ name: "eighth", run: sharedWithClock(work) });
const stepBeforeMore = (effect: typeof work) => effect.pipe(Effect.provide(clockServices));
export const ninth = Task.make({ name: "ninth", run: work.pipe(stepBeforeMore, Effect.andThen(work)) });
`,
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output.diagnostics.filter((line) => line.includes("layer-provides"))).toEqual(
      ["13:55", "16:97", "18:67", "20:61"].map(
        (position) =>
          `error: [checker-queries] tests/clock.ts:${position}: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program`,
      ),
    );
  }).pipe(Effect.scoped),
});

export const reportsAHelperThatProvidesBeforeALaterStep = Task.make({
  name: "Check reports a layer a local helper provides before a later step of the result it returns, since that step runs without the layer, and allows one provided as the last step",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "tests/clock.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
const makeRun = () => work.pipe(Effect.provide(clockServices), Effect.andThen(work));
export const first = Task.make({ name: "first", run: makeRun() });
const provideFirst = (steps: typeof work) => steps.pipe(Effect.provide(clockServices)).pipe(Effect.andThen(work));
export const second = Task.make({ name: "second", run: provideFirst(work) });
const provideLast = () => work.pipe(Effect.andThen(work), Effect.provide(clockServices));
export const third = Task.make({ name: "third", run: provideLast() });
`,
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output.diagnostics.filter((line) => line.includes("layer-provides"))).toEqual(
      ["4:33", "6:57"].map(
        (position) =>
          `error: [checker-queries] tests/clock.ts:${position}: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program`,
      ),
    );
  }).pipe(Effect.scoped),
});

export const acceptsAWholeRunHeldInALocalConstant = Task.make({
  name: "Check allows a layer provided on a run held in a local constant whose only use is the whole run of a task, written as run or as run: name, and reports one whose constant is read again",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "tests/clock.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
const makeRun = () => work.pipe(Effect.provide(clockServices));
const run = makeRun();
export const first = Task.make({ name: "first", run });
const named = makeRun();
export const second = Task.make({ name: "second", run: named });
const sharedRun = () => work.pipe(Effect.provide(clockServices));
const shared = sharedRun();
export const third = Task.make({ name: "third", run: shared });
export const reused = Effect.andThen(shared, work);
`,
      "tests/direct.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
const run = work.pipe(Effect.provide(clockServices));
export const fourth = Task.make({ name: "fourth", run });
`,
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output.diagnostics.filter((line) => line.includes("layer-provides"))).toEqual(
      ["tests/clock.ts:9:35"].map(
        (position) =>
          `error: [checker-queries] ${position}: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program`,
      ),
    );
  }).pipe(Effect.scoped),
});

export const reportsALayerBuiltFromTheCallsOwnInput = Task.make({
  name: "Check reports a layer built from a call's input, such as a database layer made from a filename parameter, a layer read from an options parameter or a fixed layer merged with one made from a parameter, in src/ and tests/ alike",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "src/database.ts": `import { Context, Effect, Layer } from "effect";
export class SqlClient extends Context.Service<SqlClient, { readonly names: Effect.Effect<ReadonlyArray<string>> }>()("SqlClient") {}
export const layer = (options: { readonly filename: string; readonly readonly: boolean }) => Layer.succeed(SqlClient)({ names: Effect.succeed([options.filename]) });
`,
      "src/configured.ts": `import { ConfigProvider, Effect, FileSystem, Layer } from "effect";
import { layer as sqliteLayer, SqlClient } from "./database.ts";
import { clockServicesFor, work } from "./services.ts";
const readUsers = Effect.flatMap(SqlClient.asEffect(), (sql) => sql.names);
const read = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.readFileString("message.txt"); });
const liveFiles = FileSystem.layerNoop({ readFileString: () => Effect.succeed("fixed provider") });
export const query = (filename: string) => readUsers.pipe(Effect.provide(sqliteLayer({ filename, readonly: true })));
export const fromOptions = (options: { readonly files: Layer.Layer<FileSystem.FileSystem> }) => read.pipe(Effect.provide(options.files));
export const merged = (home: string) => read.pipe(Effect.provide(Layer.merge(liveFiles, ConfigProvider.layer(ConfigProvider.fromEnvRecord({ HOME: home })))));
export const readWith = (text: string) => read.pipe(Effect.provide(FileSystem.layerNoop({ readFileString: () => Effect.succeed(text) })));
export const startingAt = (start: number) => work.pipe(Effect.provide(clockServicesFor(start)));
export const fromYield = Effect.gen(function* () { const start = yield* Effect.succeed(2); return yield* work.pipe(Effect.provide(clockServicesFor(start))); });
`,
      "tests/doubles.ts": `import { Effect, FileSystem } from "effect";
export const readWith = (text: string) => Effect.void.pipe(Effect.provide(FileSystem.layerNoop({ readFileString: () => Effect.succeed(text) })));
`,
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output.diagnostics.filter((line) => line.includes("layer-provides"))).toEqual(
      [
        "src/configured.ts:7:59",
        "src/configured.ts:8:107",
        "src/configured.ts:9:51",
        "src/configured.ts:10:53",
        "src/configured.ts:11:56",
        "src/configured.ts:12:116",
        "tests/doubles.ts:2:60",
      ].map(
        (position) =>
          `error: [checker-queries] ${position}: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program`,
      ),
    );
  }).pipe(Effect.scoped),
});

export const acceptsOnlyTheOuterEffectOfALocalRunner = Task.make({
  name: "Check allows the outside layer on an effect forwarded once to a known runner",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "src/start.ts": `import { BunRuntime } from "@effect/platform-bun";
import { Effect } from "effect";
export const runTestScript = <Failure>(script: Effect.Effect<number, Failure>) => {
  BunRuntime.runMain(script.pipe(Effect.tapCause(Effect.logError)), { disableErrorReporting: true });
};
export const twice = (script: Effect.Effect<number>) => {
  BunRuntime.runMain(script);
  BunRuntime.runMain(script);
};
`,
      "src/use.ts": `import { Effect } from "effect";
import { clockServices, work } from "./services.ts";
import { runTestScript as run, twice } from "./start.ts";
run(work.pipe(Effect.provide(clockServices)));
run(Effect.gen(function* () { return yield* work.pipe(Effect.provide(clockServices)); }));
run(Effect.suspend(() => work.pipe(Effect.provide(clockServices))));
twice(work.pipe(Effect.provide(clockServices)));
const unrelated = { pipe: (_ignored: unknown) => Effect.succeed(1) };
run(unrelated.pipe(Effect.provide(work, clockServices)));
`,
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output.diagnostics.filter((line) => line.includes("layer-provides"))).toEqual([
      "error: [checker-queries] src/use.ts:5:55: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
      "error: [checker-queries] src/use.ts:6:36: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
      "error: [checker-queries] src/use.ts:7:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
      "error: [checker-queries] src/use.ts:9:20: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
    ]);
  }).pipe(Effect.scoped),
});

export const checkReportsLayersOutsideProgramStarts = Task.make({
  name: "Check reports layer-backed Effect and Stream provides outside program starts",
  run: Effect.gen(function* () {
    const shapes = {
      ts: {
        "index.ts":
          'import { Effect } from "effect"; export const Task = { make: (definition: { readonly run: Effect.Effect<number> }) => definition };',
      },
      "d.ts": {
        "index.d.ts":
          'import { Effect } from "effect"; export declare const Task: { make: (definition: { readonly run: Effect.Effect<number> }) => void };',
      },
      namespace: {
        "index.ts": 'export * as Task from "./task/index.ts";',
        "task/index.ts": 'export { make } from "./internal/make.ts";',
        "task/internal/make.ts":
          'import { Effect } from "effect"; export const make = (definition: { readonly run: Effect.Effect<number> }) => definition;',
      },
    };
    const taskVariants = Object.entries(shapes).flatMap(([shape, files]) => {
      const entry = shape === "d.ts" ? "index.d.ts" : "index.ts";
      return Object.entries(
        layerPackage(`task-${shape === "d.ts" ? "types" : shape}`, {
          "node_modules/@sshkeda/task/package.json": {
            name: "@sshkeda/task",
            exports: `./${entry}`,
          },
          ...Object.fromEntries(
            Object.entries(files).map(([file, source]) => [
              `node_modules/@sshkeda/task/${file}`,
              source,
            ]),
          ),
          "scripts/main.ts": TASK_SCRIPT,
        }),
      );
    });
    const project = yield* makeLayerProject({
      "src/main.ts": `import { runMain as start } from "@effect/platform-bun/BunRuntime";
import { BunRuntime } from "@effect/platform-bun";
import { Effect, ManagedRuntime, Runtime } from "effect";
import { clockServices, work } from "./services.ts";
BunRuntime.runMain(work.pipe(Effect.provide(clockServices)));
start(Effect.gen(function* () { return yield* work.pipe(Effect.provide(clockServices)); }));
Effect.runFork(work.pipe(Effect.provide(clockServices)));
Effect.runPromiseWith(Effect.context<never>())(Effect.provide(work, [clockServices]));
const program = work.pipe(Effect.provide(clockServices));
BunRuntime.runMain(program);
const runMain = Runtime.makeRunMain(({ fiber }) => fiber);
runMain(work.pipe(Effect.provide(clockServices)));
ManagedRuntime.make(clockServices).runPromise(work.pipe(Effect.provide(clockServices)));
const run = Effect.runSync;
run(work.pipe(Effect.provide(clockServices)));
const wrapped = work.pipe(Effect.provide(clockServices));
Effect.runPromise((wrapped satisfies typeof work));
`,
      "src/helpers.ts": `import { BunRuntime } from "@effect/platform-bun";
import { Effect } from "effect";
import { provide as supply } from "effect/Effect";
import { clockServices, work } from "./services.ts";
export const helper = work.pipe(Effect.provide(clockServices));
export const exported = work.pipe(supply(clockServices));
BunRuntime.runMain(exported);
const twice = Effect.provide(work, clockServices);
BunRuntime.runMain(twice);
BunRuntime.runMain(twice);
export const both = (effect: typeof work) => Effect.provide(effect, [clockServices, clockServices]);
export const later = () => Effect.runPromise(work.pipe(Effect.provide(clockServices))).then(() => work.pipe(Effect.provide(clockServices)));
`,
      "src/streams.ts": `import { Effect, Stream } from "effect";
import { provide as supply } from "effect/Stream";
import { clockServices, work } from "./services.ts";
export const now = Stream.fromEffect(work).pipe(Stream.provide(clockServices));
export const supplied = Stream.fromEffect(work).pipe(supply(clockServices));
export const started = () => Effect.runPromise(Stream.runCollect(Stream.fromEffect(work).pipe(Stream.provide(clockServices))));
`,
      "src/imported.ts": `import { Effect } from "effect";
import { clockServices as services, clockServicesFor, work } from "./services.ts";
export const named = work.pipe(Effect.provide(services));
export const made = Effect.provide(work, clockServicesFor(3));
`,
      "src/built.ts": `import { Effect, Layer } from "effect";
import { buildClockServices, clockServices, work } from "./services.ts";
import * as Services from "./services.ts";
export const yielded = Effect.gen(function* () {
  const services = yield* Layer.build(clockServices);
  return yield* work.pipe(Effect.provideContext(services));
});
export const imported = Effect.gen(function* () {
  return yield* Effect.provideContext(work, yield* buildClockServices(1));
});
export const scoped = Effect.scopedWith((scope) =>
  Layer.buildWithScope(clockServices, scope).pipe(
    Effect.flatMap((services) => Effect.provideContext(work, services)),
  ),
);
export const namespaced = Effect.gen(function* () {
  return yield* Effect.provide(work, yield* Services.builtClockServices);
});
export const generated = Effect.gen(function* () {
  const services = yield* Services.buildInGenerator();
  return yield* Effect.provideContext(work, services);
});
export const scopedFirst = Effect.gen(function* () {
  const services = yield* Effect.scoped(Layer.build(clockServices));
  return yield* Effect.provideContext(work, services);
});
`,
      "src/cycle.ts": `import { Context, Effect, Layer } from "effect";
import type { Scope } from "effect";
import { Clock, clockServices, work } from "./services.ts";
function first(count: number): Effect.Effect<Context.Context<Clock>, never, Scope.Scope> {
  return count > 0 ? second(count - 1) : Layer.build(clockServices);
}
function second(count: number): Effect.Effect<Context.Context<Clock>, never, Scope.Scope> {
  return first(count);
}
export const fromFirst = Effect.gen(function* () {
  return yield* Effect.provideContext(work, yield* first(1));
});
export const fromSecond = Effect.gen(function* () {
  return yield* Effect.provideContext(work, yield* second(1));
});
`,
      "src/contexts.ts": `import { Context, Effect, Layer } from "effect";
import { Clock, clockServices, work } from "./services.ts";
const clockLive = Context.make(Clock, { now: Effect.succeed(1) });
export const single = work.pipe(Effect.provideService(Clock, { now: Effect.succeed(1) }));
export const made = work.pipe(Effect.provideContext(clockLive));
export const inherited = Effect.gen(function* () {
  const services = yield* Effect.context<Clock>();
  return yield* work.pipe(Effect.provide(services));
});
export const composed = clockServices.pipe(Layer.provide(clockServices));
const plain = Context.empty();
export const recovery = Layer.build(Layer.effectContext(Effect.fail(plain))).pipe(
  Effect.catch((failure) => Effect.provideContext(Effect.void, failure)),
);
const marshal = { pipe: <A>(value: A, ignored: unknown) => (ignored === undefined ? value : value) };
export const marshalled = Effect.gen(function* () {
  const services = yield* marshal.pipe(Effect.context<Clock>(), Layer.build(clockServices));
  return yield* Effect.provideContext(work, services);
});
`,
      "src/tasks.ts": `import { Task } from "@sshkeda/task";
import { Effect, Schema } from "effect";
import { clockServices, work } from "./services.ts";
export const measure = Task.make({ name: "measure", output: Schema.Finite, run: work.pipe(Effect.provide(clockServices)) });
export const helper = work.pipe(Effect.provide(clockServices));
`,
      "scripts/run-measure.ts": `import { measure } from "../src/tasks.ts";
export default measure;
`,
      "tests/clock.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
export const clockTest = Task.make({ name: "clock", run: work.pipe(Effect.provide(clockServices)) });
export const outsideStart = work.pipe(Effect.provide(clockServices));
import "./shared/clock-services.ts";
`,
      "tests/shared/clock-services.ts": `import { Effect } from "effect";
import { clockServices, work } from "../../src/services.ts";
export const withClock = work.pipe(Effect.provide(clockServices));
`,
      "scripts/measure.ts": `import { Effect } from "effect";
import { clockServices, work } from "../src/services.ts";
export const measured = work.pipe(Effect.provide(clockServices));
`,
      "scripts/run-clock.ts": 'import "../tests/clock.ts";\n',
      ...layerPackage("task-declarations", { "scripts/main.ts": TASK_SCRIPT }),
      ...layerPackage(
        "task-source",
        { "scripts/main.ts": TASK_SCRIPT },
        {
          compilerOptions: { customConditions: ["@sshkeda/task-source"] },
        },
      ),
      ...layerPackage(
        "relocated",
        {
          "src/main.ts": `import { BunRuntime } from "@effect/platform-bun";
import { Effect, Layer, ManagedRuntime, Runtime } from "effect";
import { provide as supply } from "effect/Effect";
import { clockServices, work } from "./services.ts";
BunRuntime.runMain(work.pipe(Effect.provide(clockServices)));
Effect.runPromiseWith(Effect.context<never>())(Effect.provide(work, [clockServices]));
const runMain = Runtime.makeRunMain(({ fiber }) => fiber);
runMain(work.pipe(supply(clockServices)));
ManagedRuntime.make(clockServices).runPromise(work.pipe(Effect.provide(clockServices)));
export const helper = work.pipe(Effect.provide(clockServices));
export const built = Effect.gen(function* () {
  return yield* Effect.provide(work, yield* Effect.scoped(Layer.build(clockServices)));
});
export const piped = Effect.scopedWith((scope) =>
  Layer.buildWithScope(clockServices, scope).pipe(
    Effect.flatMap((services) => Effect.provideContext(work, services)),
  ),
);
`,
        },
        {
          compilerOptions: { preserveSymlinks: true },
        },
      ),
      ...Object.fromEntries(taskVariants),
    });
    yield* linkRelocatedEffect(project.directory);
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] scripts/measure.ts:3:35: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/built.ts:6:27: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/built.ts:9:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/built.ts:13:34: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/built.ts:17:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/built.ts:21:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/built.ts:25:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/cycle.ts:11:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/cycle.ts:14:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/helpers.ts:5:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/helpers.ts:6:35: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/helpers.ts:8:15: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/helpers.ts:11:46: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/helpers.ts:12:109: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/imported.ts:3:32: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/imported.ts:4:21: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/streams.ts:4:49: layer-provides LayerProvidedOutsideProgramStart: Stream.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/streams.ts:5:54: layer-provides LayerProvidedOutsideProgramStart: Stream.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/tasks.ts:5:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] tests/clock.ts:5:39: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] tests/shared/clock-services.ts:3:36: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] src/helpers.ts:12:88: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] cases/relocated/src/main.ts:10:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/relocated/src/main.ts:12:17: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/relocated/src/main.ts:16:34: layer-provides LayerProvidedOutsideProgramStart: Effect.provideContext with a context built from a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/task-declarations/scripts/main.ts:8:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/task-namespace/scripts/main.ts:8:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/task-source/scripts/main.ts:8:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/task-ts/scripts/main.ts:8:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
        "error: [checker-queries] cases/task-types/scripts/main.ts:8:33: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
      ],
    });

    const localTaskPackageOutput = yield* checkProjectUnderTaskPackage;
    expect(localTaskPackageOutput).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] src/main.ts:4:15: layer-provides LayerProvidedOutsideProgramStart: Effect.provide with a layer outside a task's run or the call that starts the program",
      ],
    });
  }).pipe(Effect.scoped),
});

const STEPS_WITH_THEIR_OWN_FAKES =
  "run: Effect.gen(function* () { const start = yield* work.pipe(Effect.provide(clockAt(0))); const later = yield* work.pipe(Effect.provide(clockAt(LATER_TIME))); return later - start; })";

export const allowsProvidesOnStepsInsideATaskRun = Task.make({
  name: "Check allows a layer provided on one step written inside a task's run, so two steps in one task can each get their own fake, and reports a helper outside the task that provides for one step, as the docs say",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "tests/clock.ts": `import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import { clockServicesFor as clockAt, work } from "../src/services.ts";
const LATER_TIME = 5;
export const elapsed = Task.make({ name: "elapsed", ${STEPS_WITH_THEIR_OWN_FAKES} });
const withClockAt = (start: number) => work.pipe(Effect.provide(clockAt(start)));
export const outside = Task.make({ name: "outside", run: Effect.gen(function* () { const start = yield* withClockAt(0); const later = yield* withClockAt(5); return later - start; }) });
`,
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(
      output.diagnostics
        .filter((line) => line.includes("layer-provides"))
        .map((line) => line.replace(/:\d+: layer-provides.*/u, "")),
    ).toEqual(["error: [checker-queries] tests/clock.ts:6"]);
  }).pipe(Effect.scoped),
});

const SERVICES_IMPORT =
  'import { Effect } from "effect";\nimport { clockServices, work } from "../../src/services.ts";\n';

const taskUsing = (request: string, imported: string, name: string, run: string) =>
  `import { Task } from "@sshkeda/task";\nimport { Effect } from "effect";\nimport { ${imported} } from "${request}";\nimport { work } from "../src/services.ts";\nexport const ${name} = Task.make({ name: "${name}", run: ${run} });\nexport const ${name}Steps = Effect.succeed(work);\n`;

export const followsHelpersIntoOtherFiles = Task.make({
  name: "Check follows a helper that provides a layer into every file that uses it, through renamed imports and index re-exports, allows it when every use is a task's whole run with the provide as the last step, and reports it when any use in any file is not",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "tests/internal/scenario.ts": `${SERVICES_IMPORT}export const runScenario = Effect.gen(function* () { return yield* work; }).pipe(Effect.scoped, Effect.provide(clockServices));\n`,
      "scripts/e2e.ts": `import { Task } from "@sshkeda/task";\nimport { runScenario } from "../tests/internal/scenario.ts";\nexport default Task.make({ name: "e2e", run: runScenario });\n`,
      "tests/internal/scenario-function.ts": `${SERVICES_IMPORT}export const makeScenario = () => Effect.gen(function* () { return yield* work; }).pipe(Effect.scoped, Effect.provide(clockServices));\n`,
      "scripts/e2e-function.ts": `import { Task } from "@sshkeda/task";\nimport { makeScenario } from "../tests/internal/scenario-function.ts";\nexport default Task.make({ name: "e2e-function", run: makeScenario() });\n`,
      "tests/internal/renamed.ts": `${SERVICES_IMPORT}export const renamedRun = work.pipe(Effect.provide(clockServices));\n`,
      "tests/renamed-task.ts": taskUsing(
        "./internal/renamed.ts",
        "renamedRun as run",
        "renamed",
        "run",
      ),
      "tests/internal/barreled.ts": `${SERVICES_IMPORT}export const barreledRun = work.pipe(Effect.provide(clockServices));\n`,
      "tests/index.ts": 'export { barreledRun } from "./internal/barreled.ts";\n',
      "tests/barrel-task.ts": taskUsing("./index.ts", "barreledRun", "barreled", "barreledRun"),
      "tests/internal/namespaced.ts": `${SERVICES_IMPORT}export const namespacedRun = work.pipe(Effect.provide(clockServices));\nexport const makeNamespaced = () => work.pipe(Effect.provide(clockServices));\n`,
      "tests/namespaced-task.ts": `import { Task } from "@sshkeda/task";\nimport * as scenario from "./internal/namespaced.ts";\nexport const namespacedConst = Task.make({ name: "namespacedConst", run: scenario.namespacedRun });\n`,
      "tests/namespaced-function-task.ts": `import { Task } from "@sshkeda/task";\nimport * as scenario from "./internal/namespaced.ts";\nexport const namespacedFunction = Task.make({ name: "namespacedFunction", run: scenario.makeNamespaced() });\n`,
      "tests/internal/listed.ts": `import { Task } from "@sshkeda/task";\n${SERVICES_IMPORT}const listedRun = () => work.pipe(Effect.provide(clockServices));\nexport { listedRun };\nexport const listedWhole = Task.make({ name: "listedWhole", run: listedRun() });\n`,
      "tests/listed-step.ts": taskUsing(
        "./internal/listed.ts",
        "listedRun",
        "listedStep",
        "Effect.gen(function* () { yield* listedRun(); return yield* work; })",
      ),
      "tests/internal/listed-renamed.ts": `import { Task } from "@sshkeda/task";\n${SERVICES_IMPORT}const makeListed = () => work.pipe(Effect.provide(clockServices));\nexport { makeListed as otherRun };\nexport const listedRenamedWhole = Task.make({ name: "listedRenamedWhole", run: makeListed() });\n`,
      "tests/listed-renamed-step.ts": taskUsing(
        "./internal/listed-renamed.ts",
        "otherRun",
        "listedRenamedStep",
        "Effect.gen(function* () { yield* otherRun(); return yield* work; })",
      ),
      "tests/internal/defaulted.ts": `import { Task } from "@sshkeda/task";\n${SERVICES_IMPORT}const makeDefaulted = () => work.pipe(Effect.provide(clockServices));\nexport default makeDefaulted;\nexport const defaultedWhole = Task.make({ name: "defaultedWhole", run: makeDefaulted() });\n`,
      "tests/defaulted-step.ts": `import { Task } from "@sshkeda/task";\nimport { Effect } from "effect";\nimport makeDefaulted from "./internal/defaulted.ts";\nimport { work } from "../src/services.ts";\nexport const defaultedStep = Task.make({ name: "defaultedStep", run: Effect.gen(function* () { yield* makeDefaulted(); return yield* work; }) });\n`,
      "tests/internal/listed-const.ts": `${SERVICES_IMPORT}const listedConst = work.pipe(Effect.provide(clockServices));\nexport { listedConst };\n`,
      "tests/listed-const-task.ts": taskUsing(
        "./internal/listed-const.ts",
        "listedConst",
        "listedConstWhole",
        "listedConst",
      ),
      "tests/internal/make-run.ts": `${SERVICES_IMPORT}export const makeRun = () => work.pipe(Effect.provide(clockServices));\n`,
      "tests/first-task.ts": taskUsing("./internal/make-run.ts", "makeRun", "first", "makeRun()"),
      "tests/second-task.ts": taskUsing("./internal/make-run.ts", "makeRun", "second", "makeRun()"),
      "tests/internal/mixed.ts": `${SERVICES_IMPORT}export const mixedRun = work.pipe(Effect.provide(clockServices));\n`,
      "tests/mixed-whole.ts": taskUsing(
        "./internal/mixed.ts",
        "mixedRun",
        "mixedWhole",
        "mixedRun",
      ),
      "tests/mixed-step.ts": taskUsing(
        "./internal/mixed.ts",
        "mixedRun",
        "mixedStep",
        "Effect.gen(function* () { yield* mixedRun; return yield* work; })",
      ),
      "tests/internal/escaping.ts": `${SERVICES_IMPORT}export const escapingRun = work.pipe(Effect.provide(clockServices));\n`,
      "tests/escaping-task.ts": taskUsing(
        "./internal/escaping.ts",
        "escapingRun",
        "escaping",
        "escapingRun",
      ),
      "tests/escaping-list.ts":
        'import { escapingRun } from "./internal/escaping.ts";\nexport const runs = [escapingRun];\n',
      "tests/internal/early.ts": `${SERVICES_IMPORT}export const earlyRun = work.pipe(Effect.provide(clockServices), Effect.andThen(work));\n`,
      "tests/early-task.ts": taskUsing("./internal/early.ts", "earlyRun", "early", "earlyRun"),
      "tests/internal/with-clock.ts": `${SERVICES_IMPORT}export const withClock = (effect: typeof work) => effect.pipe(Effect.provide(clockServices));\n`,
      "tests/with-clock-task.ts": taskUsing(
        "./internal/with-clock.ts",
        "withClock",
        "withClockFirst",
        "work.pipe(withClock, Effect.andThen(work))",
      ),
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(
      output.diagnostics
        .filter((line) => line.includes("layer-provides"))
        .map((line) =>
          line.replace(
            /^error: \[checker-queries\] (?<file>[^:]+):\d+:\d+: layer-provides.*/u,
            "$<file>",
          ),
        )
        .toSorted(),
    ).toEqual([
      "tests/internal/defaulted.ts",
      "tests/internal/early.ts",
      "tests/internal/escaping.ts",
      "tests/internal/listed-renamed.ts",
      "tests/internal/listed.ts",
      "tests/internal/mixed.ts",
      "tests/internal/with-clock.ts",
    ]);
  }).pipe(Effect.scoped),
});

const TASK_IMPORTS =
  'import { Task } from "@sshkeda/task";\nimport { Effect, Schema } from "effect";\nimport { work } from "../src/services.ts";\n';

export const followsHelpersThroughEveryKindOfUse = Task.make({
  name: "Check reports every exported helper of a module that a namespace import passes whole, allows a helper given as a task's run function or forwarded its flags, follows default exports to their importers and skips type-only references",
  run: Effect.gen(function* () {
    const project = yield* makeLayerProject({
      "tests/internal/suite.ts": `${SERVICES_IMPORT}export const suiteRun = work.pipe(Effect.provide(clockServices));\nexport const suiteOther = work;\n`,
      "tests/suite-whole.ts": taskUsing(
        "./internal/suite.ts",
        "suiteRun",
        "suiteWhole",
        "suiteRun",
      ),
      "tests/suite-batch.ts": `${TASK_IMPORTS}import * as suite from "./internal/suite.ts";\nexport const suiteBatch = Task.make({ name: "suiteBatch", run: Effect.all(Object.values(suite), { discard: true }) });\nexport const suiteSchema = Schema.String;\n`,
      "tests/internal/suite-named.ts": `${SERVICES_IMPORT}export const namedRun = work.pipe(Effect.provide(clockServices));\nexport const namedOther = work;\n`,
      "tests/suite-named-whole.ts": taskUsing(
        "./internal/suite-named.ts",
        "namedRun",
        "namedWhole",
        "namedRun",
      ),
      "tests/suite-named-batch.ts": `${TASK_IMPORTS}import { namedOther, namedRun } from "./internal/suite-named.ts";\nexport const namedBatch = Task.make({ name: "namedBatch", run: Effect.all([namedRun, namedOther], { discard: true }) });\nexport const namedSchema = Schema.String;\n`,
      "tests/internal/callback.ts": `${SERVICES_IMPORT}export const buildRun = ({ path }: { readonly path: string }) => work.pipe(Effect.as(path), Effect.provide(clockServices));\nexport const forwardRun = ({ path }: { readonly path: string }) => work.pipe(Effect.as(path), Effect.provide(clockServices));\nexport const partialRun = ({ path }: { readonly path: string }) => work.pipe(Effect.as(path), Effect.provide(clockServices));\n`,
      "tests/callback-task.ts": `${TASK_IMPORTS}import { buildRun, forwardRun, partialRun } from "./internal/callback.ts";\nconst flags = Schema.Struct({ path: Schema.String });\nexport const callback = Task.make({ name: "callback", flags, run: buildRun });\nexport const callbackForward = Task.make({ name: "callbackForward", flags, run: (input) => forwardRun(input) });\nexport const callbackPartial = Task.make({ name: "callbackPartial", flags, run: (input) => partialRun(input).pipe(Effect.andThen(work)) });\n`,
      "tests/internal/default-variable.ts": `${SERVICES_IMPORT}const buildDefault = (path: string) => work.pipe(Effect.as(path), Effect.provide(clockServices));\nexport default buildDefault;\n`,
      "tests/default-variable-task.ts": `${TASK_IMPORTS}import buildDefault from "./internal/default-variable.ts";\nexport const defaultVariable = Task.make({ name: "defaultVariable", run: buildDefault("config.json") });\nexport const defaultSchema = Schema.String;\nexport const defaultWork = work;\n`,
      "tests/internal/direct-default.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/direct-default-task.ts": `${TASK_IMPORTS}import directRun from "./internal/direct-default.ts";\nexport const directDefault = Task.make({ name: "directDefault", run: directRun });\nexport const directSchema = Schema.String;\nexport const directWork = work;\n`,
      "tests/internal/direct-default-mixed.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/direct-default-mixed-task.ts": `${TASK_IMPORTS}import mixedDefault from "./internal/direct-default-mixed.ts";\nexport const mixedDefaultWhole = Task.make({ name: "mixedDefaultWhole", run: mixedDefault });\nexport const mixedDefaultStep = Task.make({ name: "mixedDefaultStep", run: Effect.gen(function* () { yield* mixedDefault; return yield* work; }) });\nexport const mixedSchema = Schema.String;\n`,
      "tests/internal/both.ts": `${SERVICES_IMPORT}export const bothNamed = work.pipe(Effect.provide(clockServices));\nexport default work;\n`,
      "tests/both-index.ts": 'export { default as bothDefault } from "./internal/both.ts";\n',
      "tests/both-task.ts": taskUsing("./internal/both.ts", "bothNamed", "bothWhole", "bothNamed"),
      "tests/internal/direct-reexported.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/direct-index.ts":
        'export { default as directReexported } from "./internal/direct-reexported.ts";\n',
      "tests/direct-reexported-task.ts": `${TASK_IMPORTS}import directWhole from "./internal/direct-reexported.ts";\nimport { directReexported } from "./direct-index.ts";\nexport const directReexportedWhole = Task.make({ name: "directReexportedWhole", run: directWhole });\nexport const directReexportedStep = Task.make({ name: "directReexportedStep", run: Effect.gen(function* () { yield* directReexported; return yield* work; }) });\nexport const directReexportedSchema = Schema.String;\n`,
      "tests/internal/aliased-default.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/aliased-default-task.ts": taskUsing(
        "./internal/aliased-default.ts",
        "default as aliasedRun",
        "aliasedDefault",
        "aliasedRun",
      ),
      "tests/internal/aliased-default-mixed.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/aliased-default-mixed-task.ts": `${TASK_IMPORTS}import { default as aliasedMixed } from "./internal/aliased-default-mixed.ts";\nexport const aliasedMixedWhole = Task.make({ name: "aliasedMixedWhole", run: aliasedMixed });\nexport const aliasedMixedStep = Task.make({ name: "aliasedMixedStep", run: Effect.gen(function* () { yield* aliasedMixed; return yield* work; }) });\nexport const aliasedMixedSchema = Schema.String;\n`,
      "tests/internal/namespace-default.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/namespace-default-task.ts": `${TASK_IMPORTS}import namespaceWhole from "./internal/namespace-default.ts";\nimport * as namespaceModule from "./internal/namespace-default.ts";\nexport const namespaceDefaultWhole = Task.make({ name: "namespaceDefaultWhole", run: namespaceWhole });\nexport const namespaceDefaultStep = Task.make({ name: "namespaceDefaultStep", run: Effect.gen(function* () { yield* namespaceModule.default; return yield* work; }) });\nexport const namespaceDefaultSchema = Schema.String;\n`,
      "tests/internal/barrel-suite.ts": `${SERVICES_IMPORT}export const barrelSuiteRun = work.pipe(Effect.provide(clockServices));\n`,
      "tests/barrel-suite-index.ts":
        'export { barrelSuiteRun } from "./internal/barrel-suite.ts";\n',
      "tests/barrel-suite-whole.ts": taskUsing(
        "./internal/barrel-suite.ts",
        "barrelSuiteRun",
        "barrelSuiteWhole",
        "barrelSuiteRun",
      ),
      "tests/barrel-suite-batch.ts": `${TASK_IMPORTS}import * as everything from "./barrel-suite-index.ts";\nexport const barrelSuiteBatch = Task.make({ name: "barrelSuiteBatch", run: Effect.all(Object.values(everything), { discard: true }) });\nexport const barrelSuiteSchema = Schema.String;\nexport const barrelSuiteWork = work;\n`,
      "tests/internal/task-scenario.ts": `import { Task } from "@sshkeda/task";\n${SERVICES_IMPORT}export const taskScenario = work.pipe(Effect.provide(clockServices));\nexport const verifyTask = Task.make({ name: "verifyTask", run: work });\n`,
      "tests/read-task.ts": taskUsing(
        "./internal/task-scenario.ts",
        "taskScenario",
        "readTask",
        "taskScenario",
      ),
      "tests/task-index.ts":
        'export { verifyTask } from "./internal/task-scenario.ts";\nexport { readTask } from "./read-task.ts";\n',
      "tests/task-batch.ts":
        'import { Task } from "@sshkeda/task";\nimport * as checks from "./task-index.ts";\nexport const taskBatch = Task.make({ name: "taskBatch", run: Task.all(Object.values(checks)) });\n',
      "tests/internal/lazy.ts": `${SERVICES_IMPORT}export default work.pipe(Effect.provide(clockServices));\n`,
      "tests/lazy-task.ts": `${TASK_IMPORTS}import lazyWhole from "./internal/lazy.ts";\nexport const lazyWholeTask = Task.make({ name: "lazyWholeTask", run: lazyWhole });\nexport const lazyStep = Task.make({ name: "lazyStep", run: Effect.gen(function* () { const { default: lazy } = yield* Effect.promise(() => import("./internal/lazy.ts")); yield* lazy; return yield* work; }) });\nexport const lazySchema = Schema.String;\n`,
      "tests/internal/typed.ts": `${SERVICES_IMPORT}export const makeTyped = (path: string) => work.pipe(Effect.as(path), Effect.provide(clockServices));\n`,
      "tests/typed-task.ts": taskUsing(
        "./internal/typed.ts",
        "makeTyped",
        "typed",
        'makeTyped("config.json")',
      ),
      "tests/internal/typed-registry.ts":
        'import type { makeTyped } from "./typed.ts";\nexport const makeRegistry = () => new Map<string, ReturnType<typeof makeTyped>>();\n',
    });
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(
      output.diagnostics
        .filter((line) => line.includes("layer-provides"))
        .map((line) =>
          line.replace(
            /^error: \[checker-queries\] (?<file>[^:]+):\d+:\d+: layer-provides.*/u,
            "$<file>",
          ),
        )
        .toSorted(),
    ).toEqual([
      "tests/internal/aliased-default-mixed.ts",
      "tests/internal/barrel-suite.ts",
      "tests/internal/callback.ts",
      "tests/internal/direct-default-mixed.ts",
      "tests/internal/direct-reexported.ts",
      "tests/internal/lazy.ts",
      "tests/internal/namespace-default.ts",
      "tests/internal/suite-named.ts",
      "tests/internal/suite.ts",
    ]);
  }).pipe(Effect.scoped),
});
