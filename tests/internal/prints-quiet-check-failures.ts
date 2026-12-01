import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import {
  FORMAT_CONFIG_TEXT,
  linkNodeModulesWithCheck,
  writtenFiles,
} from "../shared/checked-project.ts";
import { encodeIndentedJson } from "../shared/indented-json.ts";
import { traceFileOf } from "../shared/run-task-files.ts";

const projectFiles = (
  files: Readonly<Record<string, string>>,
  options: { readonly shadowCheck?: boolean; readonly entries?: readonly string[] } = {},
) =>
  Effect.gen(function* () {
    const entries = options.entries ?? ["index.ts"];
    return {
      ".gitignore": "node_modules\nrun.ts\noxlint.config.ts\noxfmt.config.ts\n",
      "oxlint.config.ts":
        'import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({});\n',
      "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
      "package.json": `${yield* encodeIndentedJson({
        name: "project",
        type: "module",
        exports: Object.fromEntries(entries.map((file) => [`./${file}`, `./${file}`])),
        ...(options.shadowCheck === true ? { scripts: { check: "echo SHADOWED" } } : {}),
      })}\n`,
      "tsconfig.json": `${yield* encodeIndentedJson({
        compilerOptions: {
          strict: true,
          module: "Preserve",
          moduleResolution: "Bundler",
          skipLibCheck: true,
          noEmit: true,
          types: [],
          ...STRICT_COMPILER_OPTIONS,
        },
        files: [...entries],
      })}\n`,
      "index.ts": "export const COUNT = 1;\n",
      ...files,
    };
  });

const prepareProject = (directory: string, files: Readonly<Record<string, string>>) =>
  Effect.gen(function* () {
    yield* linkNodeModulesWithCheck(directory);
    yield* writtenFiles(directory, files);
    yield* Task.exec("git", ["init", "--quiet"], { cwd: directory });
    yield* Task.exec("bun", ["fmt", "."], { cwd: directory });
  });

const traceKeepsToolDetails = (printed: string) =>
  Task.make({
    name: "the quiet report's trace contains the tool commands and failure cause",
    run: Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const trace = yield* fileSystem.readFileString(traceFileOf(printed));
      expect(trace).toContain("check.failure");
      expect(trace).toContain("bun check --project tsconfig.json --no-pretty --all --build");
      expect(trace).toContain("--lspconfig");
    }),
  });

export const printsQuietFailuresWithTags = Task.make({
  name: "a quiet full Check run prints the tool exit lines, one tagged finding per cause and concise recaps",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* prepareProject(
      directory,
      yield* projectFiles(
        {
          "index.ts":
            'export const double = (input: number): string => input * 2;\nexport const identifier = crypto.randomUUID();\nexport const greeting = "hello";\nexport const PARSED: number = JSON.parse("1");\nexport type Choice = "a hint: b" | string;\nexport const SCHEDULED = setTimeout(() => 1, 1);\n',
          "promise-chain.ts": [
            'import { Schema } from "effect";',
            "",
            "const Body = Schema.Struct({ name: Schema.String });",
            "export const decoded = (response: { readonly json: () => Promise<unknown> }) =>",
            "  response.json().then(Schema.decodeUnknownOption(Body));",
            "",
          ].join("\n"),
          "causes.ts": [
            'import { Effect, Schema } from "effect";',
            'export const greet = (): void => console.log("hi");',
            "export const STARTED = Date.now();",
            'export const PARSED: unknown = JSON.parse("1");',
            "export const NOW = new Date();",
            "// oxlint-disable-next-line eslint/no-console",
            "export const size = (text: string): number => text!.length;",
            "export const visit = async (items: ReadonlyArray<string>) => {",
            "  for (const item of items) {",
            "    await Promise.resolve(item);",
            "  }",
            "};",
            "export const AMOUNT = Schema.Number;",
            `export const loose = (value: any): string => \`\${value}\`;`,
            "export const ANSWER = Effect.runSync(Effect.succeed(1));",
            'export const refail = (work: Effect.Effect<number, string>) => work.pipe(Effect.catch((error) => (error === "a" ? Effect.fail(error) : Effect.void)));',
            'export const logged = (work: Effect.Effect<number, string>) => work.pipe(Effect.catch((error) => (error === "a" ? Effect.fail(error) : Effect.log(error).pipe(Effect.as(1)))));',
            "export const shape = (value: Record<string, unknown>) => value;",
            'for (const step of ["a", "b"]) {',
            "  await Promise.resolve(step);",
            "}",
            "",
          ].join("\n"),

          "effect-service.ts": `import { Context, Effect } from "effect";
export class WorkerPool extends Context.Service<WorkerPool, { readonly run: Effect.Effect<void> }>()("WorkerPool") {}
export const program = Effect.gen(function* () {
  const first = yield* WorkerPool;
  const second = yield* WorkerPool;
  return [first, second];
});
`,
        },
        {
          shadowCheck: true,
          entries: ["promise-chain.ts", "causes.ts", "effect-service.ts", "index.ts"],
        },
      ),
    );
    const { printed, ...output } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
      groupDiagnosticsByTask: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "bun-fmt": "passed",
        check: "failed",
        "checker-queries": "failed",
        directives: "failed",
        "duplicate-functions": "passed",
        "effect-tsgo": "failed",
        "file-types": "passed",
        "format-inputs": "passed",
        "formatter-files": "passed",
        formatting: "passed",
        layout: "failed",
        "lint-config": "passed",
        "linted-files-type-checked": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "type-check": "failed",
        "typed-checks": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] effect-service.ts:8:18: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 7:17",
        "error: [checker-queries] promise-chain.ts:5:19: promise-chains PromiseChained: then is called on a Promise",
        "error: [directives] causes.ts:6: DisableDirective: has disable directive oxlint-disable-next-line eslint/no-console",
        "error: [effect-tsgo] ToolExited: effect-tsgo exited with code 1",
        "error: [effect-tsgo] causes.ts:8:22: effect(asyncFunction): This code declares an async function, consider representing this async control flow with Effect values and `Effect.gen`.",
        "error: [effect-tsgo] causes.ts:13:30: effect(schemaNumber): Schema.Number accepts NaN, Infinity and -Infinity",
        "error: [effect-tsgo] index.ts:2:27: effect(cryptoRandomUUID): This code uses `crypto.randomUUID()`, prefer `SecureRandom` from `effect/crypto` instead.",
        "error: [layout] causes.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] effect-service.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] index.ts: MisplacedAtPackageRoot: is code at the package root",
        'error: [layout] package.json: PackageScriptsField: has a "scripts" field',
        'error: [layout] package.json: ExportPathMismatch: exports["./promise-chain.ts"] points to ./promise-chain.ts, which is not lib/promise-chain.ts/index',
        'error: [layout] package.json: ExportPathMismatch: exports["./causes.ts"] points to ./causes.ts, which is not lib/causes.ts/index',
        'error: [layout] package.json: ExportPathMismatch: exports["./effect-service.ts"] points to ./effect-service.ts, which is not lib/effect-service.ts/index',
        'error: [layout] package.json: ExportPathMismatch: exports["./index.ts"] points to ./index.ts, which is not lib/index.ts/index',
        "error: [layout] promise-chain.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] causes.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [oxlint] causes.ts:2:34: eslint(no-console): Unexpected console statement.",
        "error: [oxlint] causes.ts:2:34: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.",
        "error: [oxlint] causes.ts:3:24: eslint(no-restricted-properties): 'Date.now' is restricted from being used.",
        "error: [oxlint] causes.ts:4:32: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] causes.ts:5:20: sshkeda(no-clock-reads-and-sleeps): new Date() reads the current time",
        "error: [oxlint] causes.ts:7:47: typescript(no-non-null-assertion): Forbidden non-null assertion.",
        "error: [oxlint] causes.ts:8:36: typescript(array-type): Array type using 'ReadonlyArray<string>' is forbidden. Use 'readonly string[]' instead.",
        "error: [oxlint] causes.ts:10:5: eslint(no-await-in-loop): Unexpected `await` inside a loop.",
        "error: [oxlint] causes.ts:13:14: sshkeda(no-re-exports): export AMOUNT is initialized to Schema.Number, a member of Schema imported from effect",
        "error: [oxlint] causes.ts:14:30: typescript(no-explicit-any): Unexpected `any`. Specify a different type.",
        "error: [oxlint] causes.ts:15:23: sshkeda(no-unnamed-recovery): Effect.runSync handles failures it does not name",
        "error: [oxlint] causes.ts:17:13: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
        "error: [oxlint] causes.ts:20:5: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
        "error: [oxlint] causes.ts:24:30: typescript(no-restricted-types): Do not use `Record<string, unknown>` as a type",
        "error: [oxlint] causes.ts:26:3: eslint(no-await-in-loop): Unexpected `await` inside a loop.",
        "error: [oxlint] effect-service.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        'error: [oxlint] effect-service.ts:2:33: sshkeda(no-service-declarations): Context.Service declares service WorkerPool, but oxlint.config.ts does not grant this file declaresServices: ["WorkerPool"]',
        "error: [oxlint] index.ts:1:23: sshkeda(no-index-logic): index file holds an arrow function expression",
        "error: [oxlint] index.ts:1:58: eslint(no-magic-numbers): No magic number: 2",
        "error: [oxlint] index.ts:2:27: sshkeda(no-index-logic): index file reads the global crypto",
        "error: [oxlint] index.ts:3:14: sshkeda(no-loose-literal-constants): const greeting is not in CAPITAL_SNAKE_CASE",
        "error: [oxlint] index.ts:4:14: typescript(no-unsafe-assignment): Unsafe assignment of an any value.",
        "error: [oxlint] index.ts:4:31: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] index.ts:4:31: sshkeda(no-index-logic): index file reads the global JSON",
        "error: [oxlint] index.ts:5:13: sshkeda(no-type-declarations): type Choice is declared",
        "error: [oxlint] index.ts:5:22: sshkeda(no-unsorted-type-constituents): Union type Choice constituents must be sorted",
        "error: [oxlint] index.ts:5:22: typescript(no-redundant-type-constituents): a hint: b is overridden by string in this union type.",
        "error: [oxlint] index.ts:6:26: sshkeda(no-index-logic): index file reads the global setTimeout",
        "error: [oxlint] index.ts:6:26: sshkeda(no-timer-globals): global setTimeout is used",
        "error: [oxlint] index.ts:6:37: sshkeda(no-index-logic): index file holds an arrow function expression",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] index.ts:1:50: TS2322: Type 'number' is not assignable to type 'string'.",
      ],
    });
    expect(printed).not.toMatch(/^\[type-check\]\s+\[/mu);
    expect(printed).not.toMatch(/^error: \[type-check\] Found \d+ errors? in /mu);
    expect(printed).not.toMatch(/^error: \[type-check\]\s+\d+\s+\S+\.ts:\d+$/mu);
    expect(printed).not.toMatch(/^(?:error: )?\[[^\]]+\]\s+(?:hint: |at |detected at )/mu);
    for (const task of ["type-check", "effect-tsgo", "oxlint"]) {
      expect(printed).toMatch(
        new RegExp(`^recap: \\[${task}\\] \\d+\\.output \\| index\\.ts:\\d+:\\d+: `, "mu"),
      );
    }
    expect(printed).not.toMatch(/^recap: .*ToolExited/mu);
    for (const hidden of [
      "--lspconfig",
      "node_modules/.bin/",
      "SHADOWED",
      "parses JSON without a Schema",
      "detected at",
      "effect(globalConsole",
      "effect(globalDate",
      "effect(preferSchemaOverJson)",
      "no-disable-directives",
      "no-unnecessary-type-assertion",
      "disable this diagnostic",
      "Use `unknown`",
      "Delete this console statement",
      "node(no-sync)",
      "Promise.all",
      "catchConditionalRefailToCatchIf",
    ]) {
      expect(printed).not.toContain(hidden);
    }
    yield* traceKeepsToolDetails(printed);
  }).pipe(Effect.scoped),
});

export const typeCheckIgnoresCheckScriptsAboveTheTemporaryDirectory = Task.make({
  name: "type-check uses Bun's compiler with or without type errors when a package above TMPDIR defines a check script",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const shadowingParent = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    const temporaryDirectory = path.join(shadowingParent, "tmp");
    yield* fileSystem.makeDirectory(temporaryDirectory);
    yield* fileSystem.writeFileString(
      path.join(shadowingParent, "package.json"),
      '{ "name": "shadowing", "scripts": { "check": "echo SHADOWED" } }\n',
    );
    yield* prepareProject(
      directory,
      yield* projectFiles({ "index.ts": "export const COUNT: number = 1;\n" }),
    );
    const invocation = {
      directory,
      taskStateDirectory,
      environment: { TMPDIR: temporaryDirectory },
      selectors: ["type-check"],
    };
    expect(yield* checkOutput(invocation)).toEqual({
      status: 0,
      tasks: { "start-directory": "passed", "typescript-config": "passed", "type-check": "passed" },
      diagnostics: [],
    });
    yield* fileSystem.writeFileString(
      path.join(directory, "index.ts"),
      'export const COUNT: number = "one";\n',
    );
    const { printed, ...output } = yield* checkOutputWithTranscript(invocation);
    expect(output).toEqual({
      status: 1,
      tasks: {
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] index.ts:1:14: TS2322: Type 'string' is not assignable to type 'number'.",
      ],
    });
    expect(printed).not.toContain("SHADOWED");
  }).pipe(Effect.scoped),
});

export const everyCheckNamesAnUnreadablePackageJson = Task.make({
  name: "the full Check command names an unreadable nested manifest once per check that reads it",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* prepareProject(
      directory,
      yield* projectFiles({ "sub/package.json": '{ "name": 5 }\n' }),
    );
    const { printed, ...output } = yield* checkOutputWithTranscript({
      directory,
      taskStateDirectory,
      groupDiagnosticsByTask: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "bun-fmt": "failed",
        check: "failed",
        "duplicate-functions": "failed",
        "file-types": "failed",
        "format-inputs": "failed",
        "formatter-files": "failed",
        formatting: "failed",
        layout: "failed",
        "lint-config": "failed",
        "start-directory": "passed",
        "typed-checks": "failed",
        "typescript-config": "failed",
      },
      diagnostics: [
        'error: [bun-fmt] sub/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [duplicate-functions] sub/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [formatter-files] sub/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [layout] sub/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [lint-config] sub/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [typescript-config] sub/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
      ],
    });
    expect(printed).not.toMatch(/^(?:error: )?\[[^\]]+\]\s+at \[/mu);
  }).pipe(Effect.scoped),
});

export const reportsMissingImportTargetsAndForbiddenFileTypes = Task.make({
  name: "Check reports each missing import through a file or symlink loop and one recovery diagnostic for an ungranted file type",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const parent = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const directory = path.join(parent, "project");
    const taskStateDirectory = path.join(parent, "state");
    yield* fileSystem.makeDirectory(directory);
    yield* fileSystem.symlink("loop", path.join(parent, "loop"));
    yield* prepareProject(
      directory,
      yield* projectFiles({
        "a.ts": "export const A = 1;\n",
        "index.ts":
          'import { B } from "./a.ts/b.ts";\nimport { C } from "../loop/c.ts";\nexport { D } from "../loop/d.ts";\nexport const COUNT = [B, C];\n',
        "src/native.c": "",
      }),
    );
    const output = yield* checkOutput({
      directory,
      taskStateDirectory,
      paths: [[parent, "<fixture>"]],
      groupDiagnosticsByTask: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        ...FULL_CHECK_PASSED.tasks,
        check: "failed",
        "checker-queries": "failed",
        "file-types": "failed",
        layout: "failed",
        "linted-files-type-checked": "failed",
        oxlint: "failed",
        "type-check": "failed",
        "typed-checks": "failed",
      },
      diagnostics: [
        "error: [checker-queries] a.ts:1: export-placement UnusedExport: export A is used by nothing",
        "error: [checker-queries] re-exports PlatformError: BadResource: FileSystem.access (<fixture>/loop/.git)",
        "error: [file-types] src/native.c: FileTypeNotGranted: has file type .c, which is not allowed by default",
        "error: [layout] a.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] index.ts: MisplacedAtPackageRoot: is code at the package root",
        'error: [layout] package.json: ExportPathMismatch: exports["./index.ts"] points to ./index.ts, which is not lib/index.ts/index',
        "error: [linted-files-type-checked] a.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] a.ts:1:14: eslint(id-length): Identifier name is too short (< 2).",
        "error: [oxlint] index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.",
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] index.ts:1:19: TS2307: Cannot find module '../loop/c.ts' or its corresponding type declarations.",
        "error: [type-check] index.ts:2:19: TS2307: Cannot find module './a.ts/b.ts' or its corresponding type declarations.",
        "error: [type-check] index.ts:3:19: TS2307: Cannot find module '../loop/d.ts' or its corresponding type declarations.",
      ],
    });
    expect(
      output.diagnostics.filter((line) =>
        /^error: \[(?:type-check|checker-queries)\].*(?:package\.json|ModuleRequestUnresolvable|cannot be judged)/u.test(
          line,
        ),
      ),
    ).toEqual([]);
  }).pipe(Effect.scoped),
});
