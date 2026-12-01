import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
  OXLINT_PASSED,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import { makeProject, writtenFiles } from "../shared/checked-project.ts";
import { consumerCheckout } from "../shared/consumer-checkout.ts";
import { encodeIndentedJson } from "../shared/indented-json.ts";
import { checkWorkCountsOf, taskWorkersOf, traceFileOf } from "../shared/run-task-files.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const WINDOWS_TOOL_CLEANUPS = 4;

const EXPECTED_CHECK_WORK = new Map(
  Object.entries({
    typescriptSessions: 1,
    typescriptRequests: 20,
    oxlint: 1,
    tsgolint: 1,
    "effect-tsgo": 1,
    "bun check": 1,
    "bun fmt": 1,
    git: 4,
    taskkill: process.platform === "win32" ? WINDOWS_TOOL_CLEANUPS : 0,
  }),
);

const checksWorkCounts = (printed: string) =>
  Task.make({
    name: "the trace counts compiler sessions and external tool starts for a full check",
    run: Effect.gen(function* () {
      const counts = yield* checkWorkCountsOf(printed);
      const mismatches = [...new Set([...EXPECTED_CHECK_WORK.keys(), ...counts.keys()])].flatMap(
        (name) => {
          const expected = EXPECTED_CHECK_WORK.get(name) ?? 0;
          const observed = counts.get(name) ?? 0;
          return observed === expected
            ? []
            : [`${name} expected ${expected}, observed ${observed}`];
        },
      );
      expect(mismatches).toEqual([]);
    }),
  });

export const checksAllTasksInOneConsumer = Task.make({
  name: "one full Check command passes every task for a clean consumer",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const directory = yield* fileSystem.makeTempDirectoryScoped();
      const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
      yield* consumerCheckout(directory, path.basename(directory), {
        "src/index.ts":
          'import { schema } from "./internal/schema.ts";\n\nexport const VALUE = schema.catch("fallback");\n',
        "src/internal/schema.ts":
          "export const schema = { catch: (fallback: string) => fallback };\n",
      });
      const { printed, ...output } = yield* checkOutputWithTranscript({
        directory,
        taskStateDirectory,
      });
      expect(output).toEqual(FULL_CHECK_PASSED);
      yield* checksWorkCounts(printed);
    }),
  ),
});

const FREE_WORKERS = "4";

export const runsEveryCheckOnOneWorker = Task.make({
  name: "a full Check run with free workers runs every check on the worker of the check task and opens one TypeScript session",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const directory = yield* fileSystem.makeTempDirectoryScoped();
      const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
      yield* consumerCheckout(directory, path.basename(directory));
      const { printed, ...output } = yield* checkOutputWithTranscript({
        directory,
        taskStateDirectory,
        environment: { SSHKEDA_TASK_WORKERS: FREE_WORKERS },
      });
      expect(output).toEqual(FULL_CHECK_PASSED);
      const { workers, startedWorkers, workerLimits } = yield* taskWorkersOf(printed);
      const checkWorker = workers.get("check");
      expect(checkWorker).toMatch(/^\d+$/u);
      expect([...workers.keys()].toSorted()).toEqual(Object.keys(FULL_CHECK_PASSED.tasks));
      expect([...new Set(workers.values())]).toEqual([checkWorker]);
      expect(startedWorkers).toEqual(["1"]);
      expect(workerLimits).toEqual([FREE_WORKERS]);
      expect((yield* checkWorkCountsOf(printed)).get("typescriptSessions")).toBe(1);
    }),
  ),
});

const PROJECT_TASK_FILE = `import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import check from "../node_modules/@sshkeda/check-under-test/scripts/check.ts";

export default Task.make({ name: "ci", run: Effect.asVoid(check) });
`;

export const runsEveryCheckOnTheWorkerOfAProjectTask = Task.make({
  name: "a project task that starts Check gets every check on its own worker with free workers, and the run opens one TypeScript session",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const directory = yield* fileSystem.makeTempDirectoryScoped();
      const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
      yield* consumerCheckout(directory, path.basename(directory));
      yield* writtenFiles(directory, {
        ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\nscripts/ci.ts\n",
        "scripts/ci.ts": PROJECT_TASK_FILE,
      });
      const { printed, ...output } = yield* checkOutputWithTranscript({
        directory,
        taskStateDirectory,
        command: "bun scripts/ci.ts",
        environment: { SSHKEDA_TASK_WORKERS: FREE_WORKERS },
      });
      expect(output).toEqual({
        ...FULL_CHECK_PASSED,
        tasks: { ...FULL_CHECK_PASSED.tasks, ci: "passed" },
      });
      const { workers, startedWorkers, workerLimits } = yield* taskWorkersOf(printed);
      const projectTaskWorker = workers.get("ci");
      expect(projectTaskWorker).toMatch(/^\d+$/u);
      expect([...workers.keys()].toSorted()).toEqual(
        [...Object.keys(FULL_CHECK_PASSED.tasks), "ci"].toSorted(),
      );
      expect([...new Set(workers.values())]).toEqual([projectTaskWorker]);
      expect(startedWorkers).toEqual(["1"]);
      expect(workerLimits).toEqual([FREE_WORKERS]);
      expect((yield* checkWorkCountsOf(printed)).get("typescriptSessions")).toBe(1);
    }),
  ),
});

const UNCOMPILED_LINT_CONFIG_IGNORED = {
  ".gitignore": "node_modules\noxlint.config.ts\n",
} as const;

const UNRELATED_CALLS = 24;
const EXPECTED_TYPED_LINT_REQUESTS = 25;

export const countsTypedLintRequests = Task.make({
  name: "the typed lint fixture forwards a fixed number of TypeScript requests",
  run: Effect.scoped(
    Effect.gen(function* () {
      const values = Array.from(
        { length: UNRELATED_CALLS },
        () => '  "value".toUpperCase().toLowerCase(),',
      );
      const project = yield* makeProject(
        STRICT_COMPILER_OPTIONS,
        {
          ...UNCOMPILED_LINT_CONFIG_IGNORED,
          "src/reads.ts": [
            'import { Effect, Schema } from "effect";',
            "",
            "export const read = (input: unknown) => Schema.decodeUnknownEffect(Schema.String)(input).pipe(",
            '  Effect.catchTag("SchemaError", (error) => Effect.fail(error)),',
            ");",
            "",
            "export const VALUES = [",
            ...values,
            "];",
            "",
          ].join("\n"),
        },
        "lintConfig({})",
        { exclude: ["node_modules", "oxlint.config.ts"] },
      );
      const { printed, ...output } = yield* checkOutputWithTranscript({
        ...project,
        selectors: ["oxlint"],
      });
      expect(output).toEqual(OXLINT_PASSED);
      const counts = yield* checkWorkCountsOf(printed);
      expect(counts.get("typescriptRequests")).toBe(EXPECTED_TYPED_LINT_REQUESTS);
    }),
  ),
});

const FREE_CALLS = 12;
const EXPECTED_FREE_CALL_LINT_REQUESTS = 37;

export const countsTypedLintRequestsWithFreeCalls = Task.make({
  name: "the typed lint fixture with free function calls forwards a fixed number of TypeScript requests",
  run: Effect.scoped(
    Effect.gen(function* () {
      const values = [
        ...Array.from({ length: FREE_CALLS }, () => '  shout("value"),'),
        ...Array.from({ length: FREE_CALLS }, () => "  shout(LABEL),"),
      ];
      const project = yield* makeProject(
        STRICT_COMPILER_OPTIONS,
        {
          ...UNCOMPILED_LINT_CONFIG_IGNORED,
          "src/reads.ts": [
            'import { Effect, Schema } from "effect";',
            "",
            'const LABEL = "value";',
            "const shout = (text: string) => text.toUpperCase();",
            "",
            "export const read = (input: unknown) => Schema.decodeUnknownEffect(Schema.String)(input).pipe(",
            '  Effect.catchTag("SchemaError", (error) => Effect.fail(error)),',
            ");",
            "",
            "export const VALUES = [",
            ...values,
            "];",
            "",
          ].join("\n"),
        },
        "lintConfig({})",
        { exclude: ["node_modules", "oxlint.config.ts"] },
      );
      const { printed, ...output } = yield* checkOutputWithTranscript({
        ...project,
        selectors: ["oxlint"],
      });
      expect(output).toEqual(OXLINT_PASSED);
      const counts = yield* checkWorkCountsOf(printed);
      expect(counts.get("typescriptRequests")).toBe(EXPECTED_FREE_CALL_LINT_REQUESTS);
    }),
  ),
});

const IMPORTS_OF_ONE_MODULE = 1000;

const MOST_SPANS_THE_IMPORTS_ADD = 100;

const spansInTheTraceOfACheckWith = (imports: number) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* consumerCheckout(directory, path.basename(directory));
    const names = Array.from({ length: imports }, (_name, index) => `VALUE_${index}`);
    yield* writtenFiles(directory, {
      "src/internal/value.ts": 'export const VALUE = "valid";\n',
      "src/index.ts": [
        ...names.map((name) => `import { VALUE as ${name} } from "./internal/value.ts";`),
        `export const VALUES = [${names.join(", ")}];`,
        "",
      ].join("\n"),
    });
    const { printed } = yield* checkOutputWithTranscript({ directory, taskStateDirectory });
    const trace = yield* fileSystem.readFileString(traceFileOf(printed));
    return trace.split('"spanId":').length;
  });

export const tracesNoSpanPerImport = Task.make({
  name: "a check run's trace holds about as many spans when a file imports a module 1,000 times as when it imports it once",
  run: Effect.scoped(
    Effect.gen(function* () {
      const spansWithOneImport = yield* spansInTheTraceOfACheckWith(1);
      const spansWithManyImports = yield* spansInTheTraceOfACheckWith(IMPORTS_OF_ONE_MODULE);
      expect(spansWithManyImports - spansWithOneImport).toBeLessThan(MOST_SPANS_THE_IMPORTS_ADD);
    }),
  ),
});

export const ignoredProjectConfigsAreRead = Task.make({
  name: "every source check can read valid gitignored root and referenced tsconfig files",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* consumerCheckout(directory, path.basename(directory));
    yield* fileSystem.writeFileString(
      path.join(directory, ".gitignore"),
      "node_modules\noxlint.config.ts\noxfmt.config.ts\ntsconfig.json\n",
    );
    yield* writtenFiles(directory, {
      "tsconfig.json": yield* encodeJson({
        compilerOptions: {
          strict: true,
          types: [],
          ...STRICT_COMPILER_OPTIONS,
          noEmit: true,
        },
        files: ["src/index.ts"],
        references: [{ path: "./src/internal" }],
      }),
      "src/internal/tsconfig.json": yield* encodeJson({
        extends: "../../tsconfig.json",
        compilerOptions: {
          composite: true,
          noEmit: false,
          emitDeclarationOnly: true,
          outDir: "../dist",
        },
        files: ["value.ts"],
        references: [],
      }),
      "src/internal/value.ts": "export const VALUE = 1;\n",
      "src/index.ts": 'export { VALUE } from "./internal/value.js";\n',
    });
    yield* Task.exec("bun", ["fmt", "."], { cwd: directory });
    const output = yield* checkOutput({ directory, taskStateDirectory });
    expect(output).toEqual(FULL_CHECK_PASSED);
  }).pipe(Effect.scoped),
});

export const rerunsChecksAfterSourceAndIgnoredFileChanges = Task.make({
  name: "each run checks current source and notices when a gitignored import is removed",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* consumerCheckout(directory, path.basename(directory));
    const pageImport =
      'import page from "../.generated/page.txt";\n\nexport const LABEL = page.trim();\n';
    const validSource = `${pageImport}export const VALUE = "valid";
`;
    yield* writtenFiles(directory, {
      ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n.generated/\n",
      "tsconfig.json": `${yield* encodeIndentedJson({
        compilerOptions: { strict: true, types: ["bun"], ...STRICT_COMPILER_OPTIONS, noEmit: true },
        files: ["src/index.ts"],
      })}\n`,
      "src/index.ts": validSource,
      ".generated/page.txt": "page\n",
    });
    yield* Task.exec("bun", ["fmt", "."], { cwd: directory });
    const first = yield* checkOutput({ directory, taskStateDirectory });
    expect(first).toEqual(FULL_CHECK_PASSED);
    const { printed, ...second } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
    });
    expect(second).toEqual(FULL_CHECK_PASSED);
    expect(printed).not.toContain("cached");
    yield* fileSystem.writeFileString(
      path.join(directory, "src/index.ts"),
      `${pageImport}export const VALUE: string = 1;\n`,
    );
    const changed = yield* checkOutput({
      directory,
      taskStateDirectory,
      groupDiagnosticsByTask: true,
    });
    expect(changed).toEqual({
      status: 1,
      tasks: {
        ...FULL_CHECK_PASSED.tasks,
        check: "failed",
        "type-check": "failed",
        "typed-checks": "failed",
      },
      diagnostics: [
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] src/index.ts:4:14: TS2322: Type 'number' is not assignable to type 'string'.",
      ],
    });
    yield* fileSystem.writeFileString(path.join(directory, "src/index.ts"), validSource);
    yield* fileSystem.remove(path.join(directory, ".generated/page.txt"));
    expect(yield* checkOutput({ directory, taskStateDirectory })).toEqual({
      status: 1,
      tasks: {
        ...FULL_CHECK_PASSED.tasks,
        check: "failed",
        "checker-queries": "failed",
        "typed-checks": "failed",
      },
      diagnostics: [
        "error: [checker-queries] src/index.ts:1: import-boundaries ImportOfMissingIgnoredFile: imports ../.generated/page.txt, but .generated/page.txt does not exist and is gitignored",
      ],
    });
  }).pipe(Effect.scoped),
});

export const aConditionalImportIsNeverATaskImport = Task.make({
  name: "conditional imports with an inactive unreadable package or Task still report unused default exports and orphan tests",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* consumerCheckout(directory, path.basename(directory));
    yield* writtenFiles(directory, {
      "package.json": `${yield* encodeIndentedJson({
        name: path.basename(directory),
        type: "module",
        main: "./src/index.ts",
        imports: {
          "#factory": { development: "./src/internal/factory.ts", default: "bad" },
          "#task": { development: "./src/internal/task.ts", default: "@sshkeda/task" },
        },
      })}\n`,
      "tsconfig.json": `${yield* encodeIndentedJson({
        compilerOptions: {
          strict: true,
          types: [],
          ...STRICT_COMPILER_OPTIONS,
          noEmit: true,
          module: "Preserve",
          customConditions: ["development"],
        },
        include: ["src", "tests"],
      })}\n`,
      "node_modules/bad/package.json": '{ "name": 5, "main": "index.js" }\n',
      "node_modules/bad/index.js": "export const Factory = {};\n",
      "src/internal/factory.ts": "export const Factory = { make: () => 1 };\n",
      "src/internal/task.ts": "export const Task = { make: () => 1 };\n",
      "src/internal/factory-entry.ts":
        'import { Factory } from "#factory";\n\nexport default Factory.make();\n',
      "src/internal/task-entry.ts":
        'import { Task } from "#task";\n\nexport default Task.make();\n',
      "tests/orphan.ts": "export const ORPHAN = 1;\n",
    });
    yield* Task.exec("bun", ["fmt", "."], { cwd: directory });
    const output = yield* checkOutput({
      directory,
      taskStateDirectory,
      selectors: ["checker-queries"],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] tests/orphan.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] src/internal/factory-entry.ts:3: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] src/internal/factory.ts:1: export-placement UnusedExport: export Factory is used only by unreached code, such as src/internal/factory-entry.ts",
        "error: [checker-queries] src/internal/task-entry.ts:3: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] src/internal/task.ts:1: export-placement UnusedExport: export Task is used only by unreached code, such as src/internal/task-entry.ts",
      ],
    });
  }).pipe(Effect.scoped),
});

export const theLayoutCheckReadsNoImports = Task.make({
  name: "a script directly in scripts/ whose default export calls Task.make with Factory.all() from a conditional #import passes the layout check, which reads no import, even one whose inactive condition names a package whose package.json does not decode",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* consumerCheckout(directory, path.basename(directory));
    yield* writtenFiles(directory, {
      "package.json": `${yield* encodeIndentedJson({
        name: path.basename(directory),
        type: "module",
        main: "./src/index.ts",
        imports: {
          "#factory": { development: "./scripts/internal/factory.ts", default: "bad" },
        },
      })}\n`,
      "tsconfig.json": `${yield* encodeIndentedJson({
        compilerOptions: {
          strict: true,
          types: [],
          ...STRICT_COMPILER_OPTIONS,
          noEmit: true,
          module: "Preserve",
          customConditions: ["development"],
        },
        include: ["src", "scripts"],
      })}\n`,
      "node_modules/bad/package.json": '{ "name": 5, "main": "index.js" }\n',
      "node_modules/bad/index.js": "export const Factory = {};\n",
      "scripts/internal/factory.ts":
        'import { Effect } from "effect";\n\nexport const Factory = { all: () => Effect.void };\n',
      "scripts/ci.ts":
        'import { Task } from "@sshkeda/task";\nimport { Factory } from "#factory";\n\nexport default Task.make({ name: "ci", run: Factory.all() });\n',
    });
    yield* Task.exec("bun", ["fmt", "."], { cwd: directory });
    const output = yield* checkOutput({
      directory,
      taskStateDirectory,
      selectors: ["layout"],
    });
    expect(output).toEqual({
      status: 0,
      tasks: { "start-directory": "passed", layout: "passed" },
      diagnostics: [],
    });
  }).pipe(Effect.scoped),
});
