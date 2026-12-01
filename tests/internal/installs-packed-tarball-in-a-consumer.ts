import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import packageJson from "../../package.json" with { type: "json" };
import { publicConfigDeclarations } from "../../scripts/internal/render-public-config-declarations.ts";
import {
  checkOutput,
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import { encodeIndentedJson } from "../shared/indented-json.ts";
import {
  packedTarballInto,
  peerDependenciesAtDevelopmentVersions,
} from "../shared/package-tarball.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const formatConfigText = encodeJson(packageJson.name).pipe(
  Effect.map((name) => `import { FORMAT_CONFIG } from ${name};\n\nexport default FORMAT_CONFIG;\n`),
);

const CHECK_COMMAND = `bunx ${packageJson.name}`;

const TASK_DEPENDENCY = { "@sshkeda/task": packageJson.dependencies["@sshkeda/task"] };

const startTheCheckCommandText = encodeJson(packageJson.name).pipe(
  Effect.map(
    (name) =>
      `import { Task } from "@sshkeda/task";\nimport { Effect } from "effect";\n\nexport const check = Task.make({ name: "check", run: Effect.asVoid(Task.exec("bunx", [${name}])) });\n`,
  ),
);

const CI_SCRIPT_TEXT =
  'import { check } from "./internal/start-the-check-command.ts";\n\nexport default check;\n';

const SCRIPT_FILES = ["scripts/ci.ts", "scripts/internal/start-the-check-command.ts"] as const;

const throughTheCheckTask = (output: string) =>
  output
    .split("\n")
    .filter((line) => line.startsWith("[check] "))
    .map((line) => line.slice("[check] ".length))
    .join("\n");

const REPLACED_PACKAGE_LOCK_KEYS = ['"oxfmt@', '"@oxfmt/'] as const;

const GUIDE_IN_THE_PACKAGE = `node_modules/${packageJson.name}/docs/how-to-make-check-pass.md`;

const pointersToTheGuide = (output: string) =>
  output.split("\n").filter((line) => line.startsWith("[check] read "));

const pointerTo = (guide: string) => `[check] read ${guide} before you change the code`;

const STRICTEST_OPTIONS_A_CONSUMER_MAY_TURN_ON = {
  noImplicitReturns: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  noPropertyAccessFromIndexSignature: true,
  noImplicitOverride: true,
  noFallthroughCasesInSwitch: true,
  allowUnreachableCode: false,
  allowUnusedLabels: false,
} as const;

export const refusesAnIncompatibleEffectPeer = Task.make({
  name: "the Check command reports the installed and required versions before loading an incompatible Effect peer",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const consumer = yield* fileSystem.makeTempDirectoryScoped();
    const options = { cwd: consumer };
    const tarball = yield* packedTarballInto(consumer);
    yield* fileSystem.writeFileString(
      path.join(consumer, "package.json"),
      yield* encodeIndentedJson({
        name: "old-effect",
        dependencies: { [packageJson.name]: `file:./${path.basename(tarball)}`, effect: "4.1.0" },
      }),
    );
    yield* Task.exec("bun", ["install", "--ignore-scripts"], options);
    const { printed, ...output } = yield* checkOutputWithTranscript({
      directory: consumer,
      command: CHECK_COMMAND,
      taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped(),
    });
    expect(output).toEqual({ status: 1, tasks: {}, diagnostics: [] });
    expect(printed.trim()).toBe(
      "Check needs Effect ^4.1.5. The installed Effect version is 4.1.0.",
    );
  }).pipe(Effect.scoped),
});

const DECLARATION_IMPORT = /^import\b[^;]*?\bfrom "(?<specifier>[^"]+)";$/gmu;

const PUBLIC_TYPE_PARITY_FILE = "public-type-parity.ts";

const PUBLIC_TYPE_USES_FILE = "public-type-uses.ts";

const PUBLIC_TYPES_PROJECT = "public-types.json";

const publicTypeParityText = (installedSource: string) =>
  Effect.all([encodeJson(installedSource), encodeJson(packageJson.name)]).pipe(
    Effect.map(([source, name]) =>
      [
        `type Real = typeof import(${source});`,
        `type Declared = typeof import(${name});`,
        "type Exports = keyof Real | keyof Declared;",
        'type At<Module, Name> = Name extends keyof Module ? Module[Name] : "missing";',
        "type Assignable<Source, Target> = [Source] extends [Target] ? true : false;",
        "type Identical<Left, Right> =",
        "  (<Probe>() => Probe extends Left ? 1 : 2) extends <Probe>() => Probe extends Right ? 1 : 2",
        "    ? true",
        "    : false;",
        "type Typed<Value> = 0 extends 1 & Value ? false : true;",
        "type Verdicts = {",
        "  readonly [Name in Exports]: {",
        "    readonly realIsDeclared: Assignable<At<Real, Name>, At<Declared, Name>>;",
        "    readonly declaredIsReal: Assignable<At<Declared, Name>, At<Real, Name>>;",
        "    readonly identical: Identical<At<Real, Name>, At<Declared, Name>>;",
        "    readonly realIsTyped: Typed<At<Real, Name>>;",
        "    readonly declaredIsTyped: Typed<At<Declared, Name>>;",
        "  };",
        "};",
        "type Expected = {",
        "  readonly [Name in Exports]: {",
        "    readonly realIsDeclared: true;",
        "    readonly declaredIsReal: true;",
        "    readonly identical: true;",
        "    readonly realIsTyped: true;",
        "    readonly declaredIsTyped: true;",
        "  };",
        "};",
        "declare const VERDICTS: Verdicts;",
        "export const PUBLIC_TYPE_PARITY: Expected = VERDICTS;",
        "",
      ].join("\n"),
    ),
  );

const publicTypeUsesText = encodeJson(packageJson.name).pipe(
  Effect.map((name) =>
    [
      `import { lintConfig, RESTRICTED_PROPERTIES } from ${name};`,
      "",
      "const SETTINGS = lintConfig({});",
      "",
      'export const FIRST_RESTRICTED_OBJECT: "Reflect" = RESTRICTED_PROPERTIES[0].object;',
      'export const FIRST_PLUGIN: "eslint" = SETTINGS.plugins[0];',
      "export const OVERRIDE_COUNT: number = SETTINGS.overrides.push(...SETTINGS.overrides);",
      "",
    ].join("\n"),
  ),
);

const checksThePublicDeclarationsAgainstTheSource = (consumer: string, installed: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const declarations = yield* fileSystem.readFileString(path.join(installed, "src/index.d.ts"));
    expect(
      [...declarations.matchAll(DECLARATION_IMPORT)].map(({ groups }) => groups?.["specifier"]),
    ).toEqual(["@oxlint/plugins"]);
    expect(declarations).not.toContain("import(");
    const fixtures = {
      [PUBLIC_TYPE_PARITY_FILE]: yield* publicTypeParityText(
        yield* fileSystem.realPath(path.join(installed, "src/index.ts")),
      ),
      [PUBLIC_TYPE_USES_FILE]: yield* publicTypeUsesText,
      [PUBLIC_TYPES_PROJECT]: `${yield* encodeIndentedJson({
        compilerOptions: {
          target: "ES2024",
          module: "Preserve",
          moduleResolution: "Bundler",
          noEmit: true,
          strict: true,
          skipLibCheck: true,
          verbatimModuleSyntax: true,
          resolveJsonModule: true,
          types: ["bun"],
          ...STRICT_COMPILER_OPTIONS,
        },
        files: [PUBLIC_TYPE_PARITY_FILE, PUBLIC_TYPE_USES_FILE],
      })}\n`,
    };
    for (const [file, text] of Object.entries(fixtures)) {
      yield* fileSystem.writeFileString(path.join(consumer, file), text);
    }
    yield* Task.exec("bun", ["check", "--project", PUBLIC_TYPES_PROJECT], { cwd: consumer });
    for (const file of Object.keys(fixtures)) {
      yield* fileSystem.remove(path.join(consumer, file));
    }
  });

const checksTheInstalledPackageContract = (
  consumer: string,
  installed: string,
  frozenLockfile: string,
) =>
  Task.make({
    name: "the frozen isolated install has the expected lockfile, tools, files and public declarations",
    run: Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const options = { cwd: consumer };
      expect(yield* fileSystem.readFileString(path.join(consumer, "bun.lock"))).toBe(
        frozenLockfile,
      );
      expect(yield* fileSystem.exists(path.join(consumer, "node_modules/oxlint-tsgolint"))).toBe(
        false,
      );
      expect(yield* fileSystem.exists(path.join(consumer, "node_modules/.bin/tsgolint"))).toBe(
        false,
      );
      for (const bundled of ["typescript", "@effect/tsgo"]) {
        expect(yield* fileSystem.exists(path.join(consumer, "node_modules", bundled))).toBe(false);
      }
      const lockfile = yield* fileSystem.readFileString(path.join(consumer, "bun.lock"));
      expect(lockfile).toContain('"@oxlint/plugins@');
      expect(lockfile).toContain('"oxlint@');
      expect(lockfile).toContain('"oxlint-tsgolint@');
      for (const replaced of REPLACED_PACKAGE_LOCK_KEYS) {
        expect(lockfile).not.toContain(replaced);
      }
      expect(yield* fileSystem.exists(path.join(installed, "src/lib/tasks/index.ts"))).toBe(true);
      expect(yield* fileSystem.exists(path.join(installed, "dist"))).toBe(false);
      expect(yield* fileSystem.readFileString(path.join(installed, "src/index.d.ts"))).toBe(
        yield* publicConfigDeclarations,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "config-types.json"),
        `${yield* encodeIndentedJson({
          compilerOptions: {
            lib: ["ES2020"],
            module: "Preserve",
            noEmit: true,
            skipLibCheck: true,
            strict: true,
            types: [],
          },
          files: ["oxlint.config.ts", "oxfmt.config.ts"],
        })}\n`,
      );
      yield* Task.exec("bun", ["check", "--project", "config-types.json"], options);
      yield* fileSystem.remove(path.join(consumer, "config-types.json"));
      yield* checksThePublicDeclarationsAgainstTheSource(consumer, installed);
    }),
  });

export const runsChecksFromPackedTarball = Task.make({
  name: "the packed tarball runs type-aware checks after an isolated frozen install without scripts or a root tsgolint, typescript or @effect/tsgo dependency, points failed runs at the installed guide, and its shipped source type-checks under every strict compiler option a consumer may turn on",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const consumer = yield* fileSystem.makeTempDirectoryScoped();
      const options = { cwd: consumer };
      const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
      const tarball = yield* packedTarballInto(consumer);
      const peersAtDevelopmentVersions = peerDependenciesAtDevelopmentVersions(
        packageJson.devDependencies,
        packageJson.peerDependencies,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "bunfig.toml"),
        '[install]\nlinker = "isolated"\n',
      );
      yield* fileSystem.writeFileString(path.join(consumer, ".gitignore"), "node_modules\n*.tgz\n");
      yield* fileSystem.writeFileString(
        path.join(consumer, "package.json"),
        `${yield* encodeIndentedJson({
          name: path.basename(consumer),
          type: "module",
          main: "./src/index.ts",
          dependencies: {
            [packageJson.name]: `file:./${path.basename(tarball)}`,
            ...peersAtDevelopmentVersions,
            ...TASK_DEPENDENCY,
            "@types/bun": packageJson.devDependencies["@types/bun"],
          },
        })}\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "tsconfig.json"),
        `${yield* encodeIndentedJson({
          compilerOptions: {
            strict: true,
            module: "Preserve",
            noEmit: true,
            skipLibCheck: true,
            types: ["bun"],
            ...STRICT_COMPILER_OPTIONS,
          },
          files: ["src/index.ts", "oxlint.config.ts", "oxfmt.config.ts", ...SCRIPT_FILES],
        })}\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "oxlint.config.ts"),
        `import { lintConfig } from ${yield* encodeJson(packageJson.name)};\n\nexport default lintConfig({ "scripts/internal": { cannotImport: ["src"] } });\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "oxfmt.config.ts"),
        yield* formatConfigText,
      );
      yield* fileSystem.makeDirectory(path.join(consumer, "scripts/internal"), { recursive: true });
      yield* fileSystem.writeFileString(path.join(consumer, "scripts/ci.ts"), CI_SCRIPT_TEXT);
      yield* fileSystem.writeFileString(
        path.join(consumer, "scripts/internal/start-the-check-command.ts"),
        yield* startTheCheckCommandText,
      );
      const source = path.join(consumer, "src/index.ts");
      yield* fileSystem.makeDirectory(path.dirname(source), { recursive: true });
      yield* fileSystem.writeFileString(source, 'export const greeting = "hello";\n');
      const misnamedFile = path.join(consumer, "Notes.json");
      yield* fileSystem.writeFileString(misnamedFile, "{}\n");
      yield* Task.exec("bun", ["install", "--ignore-scripts"], options);
      const frozenLockfile = yield* fileSystem.readFileString(path.join(consumer, "bun.lock"));
      yield* fileSystem.remove(path.join(consumer, "node_modules"), { recursive: true });
      yield* Task.exec("bun", ["install", "--frozen-lockfile", "--ignore-scripts"], options);
      const installed = path.join(
        yield* fileSystem.realPath(consumer),
        "node_modules",
        packageJson.name,
      );
      yield* checksTheInstalledPackageContract(consumer, installed, frozenLockfile);
      yield* Task.exec("git", ["init", "--quiet"], options);
      yield* Task.exec("bun", ["fmt", "."], options);
      const installedGuide = path.join(
        path.relative(yield* fileSystem.realPath(consumer), yield* fileSystem.realPath(installed)),
        "docs/how-to-make-check-pass.md",
      );
      const lintConfigFile = path.join(consumer, "oxlint.config.ts");
      const lintConfig = yield* fileSystem.readFileString(lintConfigFile);
      yield* fileSystem.writeFileString(
        lintConfigFile,
        lintConfig.replace('"scripts/internal"', '"scripts/*"'),
      );
      const invocation = {
        directory: consumer,
        command: CHECK_COMMAND,
        taskStateDirectory,
        groupDiagnosticsByTask: true,
      };
      const { printed: configPrinted, ...configMistake } =
        yield* checkOutputWithTranscript(invocation);
      expect(configMistake).toEqual({
        status: 1,
        tasks: {
          ...FULL_CHECK_PASSED.tasks,
          check: "failed",
          "checker-queries": "failed",
          directives: "failed",
          "effect-tsgo": "failed",
          "file-types": "failed",
          layout: "failed",
          "lint-config": "failed",
          "linted-files-type-checked": "failed",
          oxlint: "failed",
          "typed-checks": "failed",
        },
        diagnostics: [
          "error: [layout] Notes.json: NotKebabCase: Notes.json is not kebab-case",
          'error: [lint-config] oxlint.config.ts: MalformedGrant: "scripts/*": is a glob',
        ],
      });
      expect(configPrinted).not.toContain("/dist/");
      expect(pointersToTheGuide(configPrinted)).toEqual([pointerTo(installedGuide)]);
      expect(yield* fileSystem.exists(path.join(consumer, installedGuide))).toBe(true);
      yield* fileSystem.writeFileString(lintConfigFile, lintConfig);
      yield* fileSystem.writeFileString(
        source,
        'export const greeting = "hello";\nexport const LABEL = String("label");\n',
      );
      const { printed: failurePrinted, ...failure } = yield* checkOutputWithTranscript(invocation);
      expect(failure).toEqual({
        status: 1,
        tasks: {
          ...FULL_CHECK_PASSED.tasks,
          check: "failed",
          "file-types": "failed",
          layout: "failed",
          oxlint: "failed",
          "typed-checks": "failed",
        },
        diagnostics: [
          "error: [file-types] Notes.json: FileTypeNotGranted: has file type .json, which is not allowed by default",
          "error: [layout] Notes.json: NotKebabCase: Notes.json is not kebab-case",
          "error: [oxlint] ToolExited: oxlint exited with code 1",
          "error: [oxlint] src/index.ts:1:14: sshkeda(no-loose-literal-constants): const greeting is not in CAPITAL_SNAKE_CASE",
          "error: [oxlint] src/index.ts:2:22: sshkeda(no-index-logic): index file reads the global String",
          "error: [oxlint] src/index.ts:2:29: typescript(no-unnecessary-type-conversion): This type conversion does not change the type or value of the expression.",
        ],
      });
      expect(pointersToTheGuide(failurePrinted)).toEqual([pointerTo(installedGuide)]);
      yield* fileSystem.remove(misnamedFile);
      yield* fileSystem.writeFileString(source, 'export const GREETING = "hello";\n');
      const { printed: passingPrinted, ...passing } = yield* checkOutputWithTranscript(invocation);
      expect(passing).toEqual(FULL_CHECK_PASSED);
      expect(pointersToTheGuide(passingPrinted)).toEqual([]);
      yield* fileSystem.writeFileString(
        path.join(consumer, "tsconfig.json"),
        `${yield* encodeIndentedJson({
          compilerOptions: {
            strict: true,
            module: "Preserve",
            noEmit: true,
            skipLibCheck: true,
            types: ["bun"],
            ...STRICT_COMPILER_OPTIONS,
            ...STRICTEST_OPTIONS_A_CONSUMER_MAY_TURN_ON,
          },
          files: ["src/index.ts", "oxlint.config.ts", "oxfmt.config.ts", ...SCRIPT_FILES],
        })}\n`,
      );
      yield* Task.exec("bun", ["fmt", "tsconfig.json"], options);
      const { printed: strictestPrinted, ...strictest } = yield* checkOutputWithTranscript({
        directory: consumer,
        command: "bun scripts/ci.ts",
        taskStateDirectory,
      });
      expect(strictest).toEqual({
        status: 0,
        tasks: {
          check: "passed",
        },
        diagnostics: [],
      });
      expect(strictestPrinted).toMatch(/^passed: /mu);
    }),
  ),
});

export const installsPackedTarballInAHoistedWorkspacePackage = Task.make({
  name: "the packed tarball checks a workspace package whose dependencies are hoisted to the workspace root, with a script whose default export is the check task, and a failed run points at the guide by its path from that package",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const workspace = yield* fileSystem.makeTempDirectoryScoped();
      const consumer = path.join(workspace, "packages/app");
      const options = { cwd: workspace };
      const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
      const tarball = yield* packedTarballInto(workspace);
      const peersAtDevelopmentVersions = {
        ...peerDependenciesAtDevelopmentVersions(
          packageJson.devDependencies,
          packageJson.peerDependencies,
        ),
        "@types/bun": packageJson.devDependencies["@types/bun"],
      };
      yield* fileSystem.makeDirectory(path.join(consumer, "scripts/internal"), { recursive: true });
      yield* fileSystem.writeFileString(
        path.join(workspace, "bunfig.toml"),
        '[install]\nlinker = "hoisted"\n',
      );
      yield* fileSystem.writeFileString(
        path.join(workspace, ".gitignore"),
        "node_modules\n*.tgz\n",
      );
      yield* fileSystem.writeFileString(
        path.join(workspace, "package.json"),
        `${yield* encodeIndentedJson({
          name: path.basename(workspace),
          private: true,
          workspaces: ["packages/*"],
        })}\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "package.json"),
        `${yield* encodeIndentedJson({
          name: "app",
          type: "module",
          main: "./src/index.ts",
          dependencies: {
            [packageJson.name]: `file:../../${path.basename(tarball)}`,
            ...peersAtDevelopmentVersions,
            ...TASK_DEPENDENCY,
          },
        })}\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "tsconfig.json"),
        `${yield* encodeIndentedJson({
          compilerOptions: {
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            types: ["bun"],
            ...STRICT_COMPILER_OPTIONS,
          },
          include: ["src/index.ts", "oxlint.config.ts", "oxfmt.config.ts", "scripts/**/*.ts"],
        })}\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "oxlint.config.ts"),
        `import { lintConfig } from ${yield* encodeJson(packageJson.name)};\n\nexport default lintConfig({});\n`,
      );
      yield* fileSystem.writeFileString(
        path.join(consumer, "oxfmt.config.ts"),
        yield* formatConfigText,
      );
      yield* fileSystem.writeFileString(path.join(consumer, "scripts/ci.ts"), CI_SCRIPT_TEXT);
      yield* fileSystem.writeFileString(
        path.join(consumer, "scripts/internal/start-the-check-command.ts"),
        yield* startTheCheckCommandText,
      );
      const source = path.join(consumer, "src/index.ts");
      yield* fileSystem.makeDirectory(path.dirname(source), { recursive: true });
      yield* fileSystem.writeFileString(source, 'export const greeting = "hello";\n');
      yield* Task.exec("bun", ["install"], options);
      expect(yield* fileSystem.exists(path.join(consumer, "node_modules"))).toBe(false);
      yield* Task.exec("git", ["init", "--quiet"], options);
      yield* Task.exec("bun", ["fmt", "."], options);
      const invocation = {
        directory: workspace,
        command: "bun packages/app/scripts/ci.ts",
        taskStateDirectory,
      };
      const { printed: failurePrinted, ...failure } = yield* checkOutputWithTranscript(invocation);
      expect(failure).toEqual({
        status: 1,
        tasks: {
          check: "failed",
        },
        diagnostics: [
          "error: [check] packages/app/scripts/internal/start-the-check-command.ts:6:27: CommandFailed: bunx exited with code 1",
        ],
      });
      const printedByCheck = throughTheCheckTask(failurePrinted);
      expect(
        printedByCheck
          .split("\n")
          .filter((line) => line.startsWith("error: ") && !line.includes(" its output is in ")),
      ).toEqual([
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/index.ts:1:14: sshkeda(no-loose-literal-constants): const greeting is not in CAPITAL_SNAKE_CASE",
      ]);
      expect(printedByCheck).toContain("failed: [oxlint] (1 of 18 tasks)");
      const hoistedGuide = path.join("../..", GUIDE_IN_THE_PACKAGE);
      expect(pointersToTheGuide(printedByCheck)).toEqual([pointerTo(hoistedGuide)]);
      expect(yield* fileSystem.exists(path.join(consumer, hoistedGuide))).toBe(true);
      yield* fileSystem.writeFileString(source, 'export const GREETING = "hello";\n');
      const { printed: passingPrinted, ...passing } = yield* checkOutputWithTranscript(invocation);
      expect(passing).toEqual({
        status: 0,
        tasks: {
          check: "passed",
        },
        diagnostics: [],
      });
      expect(passingPrinted).toMatch(/^passed: 1 task, /mu);
      expect(throughTheCheckTask(passingPrinted)).toBe("");
    }),
  ),
});

export const formatsAPackedConsumerWithItsFormatConfig = Task.make({
  name: "in a packed-tarball consumer plain bun fmt fixes what check reports, after check passed, changing the installed FORMAT_CONFIG makes check list the file again",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const consumer = yield* fileSystem.makeTempDirectoryScoped();
      const options = { cwd: consumer };
      const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
      const tarball = yield* packedTarballInto(consumer);
      const peersAtDevelopmentVersions = peerDependenciesAtDevelopmentVersions(
        packageJson.devDependencies,
        packageJson.peerDependencies,
      );
      const filesByPath = {
        ".gitignore": "node_modules\n*.tgz\n",
        "package.json": `${yield* encodeIndentedJson({
          name: path.basename(consumer),
          type: "module",
          main: "./src/index.ts",
          dependencies: {
            [packageJson.name]: `file:./${path.basename(tarball)}`,
            ...peersAtDevelopmentVersions,
            ...TASK_DEPENDENCY,
            "@types/bun": packageJson.devDependencies["@types/bun"],
          },
        })}\n`,
        "tsconfig.json": `${yield* encodeIndentedJson({
          compilerOptions: {
            strict: true,
            module: "Preserve",
            noEmit: true,
            skipLibCheck: true,
            types: ["bun"],
            ...STRICT_COMPILER_OPTIONS,
          },
          files: ["src/index.ts", "oxlint.config.ts", "oxfmt.config.ts", ...SCRIPT_FILES],
        })}\n`,
        "oxlint.config.ts": `import { lintConfig } from ${yield* encodeJson(packageJson.name)};\n\nexport default lintConfig({});\n`,
        "oxfmt.config.ts": yield* formatConfigText,
        "scripts/ci.ts": CI_SCRIPT_TEXT,
        "scripts/internal/start-the-check-command.ts": yield* startTheCheckCommandText,
        "src/index.ts":
          'export   const GREETING="hello there, a line longer than forty characters"',
      };
      for (const [file, text] of Object.entries(filesByPath)) {
        yield* fileSystem.makeDirectory(path.dirname(path.join(consumer, file)), {
          recursive: true,
        });
        yield* fileSystem.writeFileString(path.join(consumer, file), text);
      }
      yield* Task.exec("bun", ["install"], options);
      yield* Task.exec("git", ["init", "--quiet"], options);
      const invocation = {
        directory: consumer,
        command: CHECK_COMMAND,
        taskStateDirectory,
        groupDiagnosticsByTask: true,
      };
      const unformatted = yield* checkOutput(invocation);
      expect(unformatted).toEqual({
        status: 1,
        tasks: {
          ...FULL_CHECK_PASSED.tasks,
          "bun-fmt": "failed",
          check: "failed",
          formatting: "failed",
        },
        diagnostics: [
          "error: [bun-fmt] package.json: UnformattedFile: is not formatted",
          "error: [bun-fmt] scripts/internal/start-the-check-command.ts: UnformattedFile: is not formatted",
          "error: [bun-fmt] src/index.ts: UnformattedFile: is not formatted",
          "error: [bun-fmt] tsconfig.json: UnformattedFile: is not formatted",
        ],
      });
      yield* Task.exec("bun", ["fmt"], options);
      const formatted = yield* checkOutput(invocation);
      expect(formatted).toEqual(FULL_CHECK_PASSED);
      const installedConfigs = path.join(
        consumer,
        "node_modules",
        packageJson.name,
        "src/internal/define-the-lint-plugin-and-configs.ts",
      );
      const installed = yield* fileSystem.readFileString(installedConfigs);
      expect(installed).toContain("printWidth: 100,");
      yield* fileSystem.remove(installedConfigs);
      yield* fileSystem.writeFileString(
        installedConfigs,
        installed.replace("printWidth: 100,", "printWidth: 40,"),
      );
      expect(yield* checkOutput(invocation)).toEqual({
        status: 1,
        tasks: {
          ...FULL_CHECK_PASSED.tasks,
          "bun-fmt": "failed",
          check: "failed",
          formatting: "failed",
        },
        diagnostics: [
          "error: [bun-fmt] scripts/internal/start-the-check-command.ts: UnformattedFile: is not formatted",
          "error: [bun-fmt] src/index.ts: UnformattedFile: is not formatted",
        ],
      });
    }),
  ),
});
