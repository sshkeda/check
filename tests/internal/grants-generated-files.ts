import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";
import type { Schema } from "effect";

import { checkOutput, FULL_CHECK_PASSED, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  encodeFixtureJson,
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  makeProject,
  writtenFiles,
} from "../shared/checked-project.ts";
import { GENERATED_GRANT_REFUSALS } from "../shared/malformed-grant-cases.ts";

const GENERATED_PERMISSION = '{ permissions: ["isGeneratedByATool"] }';

const DECLARATIONS = `/* eslint-disable */
declare namespace Cloudflare { interface Env { VALUE: string } }
interface UpstreamIssue extends MissingUpstreamType {}
`;
const DECLARATION_PATH = ".cloudflare/types/index.d.ts";
const RUNTIME_PATH = "src/generated/BadName.ts";
const HIDDEN_PATH = "src/generated/internal/hidden.ts";
const RUNTIME = `/* eslint-disable */
export interface Generated { name: string }
export const VALUE={name:"value"};
export const generatedAsync = async () => 1;
`;
const READ =
  'import { Schema } from "effect";\nimport { VALUE } from "../generated/BadName.ts";\n\nexport const ENTRY = Schema.Struct({ id: Schema.String });\nexport const read = (environment: Cloudflare.Env, value: typeof ENTRY.Type) => environment.VALUE.toUpperCase() + VALUE.name + value.id;\n';

export const generatedGrantsAreExactAndExclusive = Task.make({
  name: "check refuses generated grants combined with other permissions or boundary rules and grants for globs, directories or missing files",
  run: Effect.gen(function* () {
    const packageConfigs = yield* Effect.forEach(
      Object.entries(GENERATED_GRANT_REFUSALS),
      ([name, config]) =>
        Effect.gen(function* () {
          return [
            [`cases/${name}/package.json`, { name }],
            [`cases/${name}/tsconfig.json`, '{ "files": ["oxlint.config.ts"] }'],
            [`cases/${name}/oxlint.config.ts`, lintConfigSource(yield* encodeFixtureJson(config))],
            [`cases/${name}/output.ts`, "export {};\n"],
          ] as const;
        }),
    );
    const output = yield* checkOutput({
      selectors: ["lint-config"],
      files: {
        "src/index.ts": "export const VALUE = 1;\n",
        "oxlint.config.ts": lintConfigSource(
          `{ src: ${GENERATED_PERMISSION}, "missing.d.ts": ${GENERATED_PERMISSION} }`,
        ),
        ...Object.fromEntries<Schema.Json>(packageConfigs.flat()),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [lint-config] oxlint.config.ts: MalformedGrant: src: grants isGeneratedByATool, but is not an existing file",
        "error: [lint-config] oxlint.config.ts: MalformedGrant: missing.d.ts: grants isGeneratedByATool, but is not an existing file",
        'error: [lint-config] cases/combined-permission/oxlint.config.ts: MalformedGrant: "output.ts": generated outputs cannot also have permissions, declared services or import restrictions',
        'error: [lint-config] cases/declared-service/oxlint.config.ts: MalformedGrant: "output.ts": generated outputs cannot also have permissions, declared services or import restrictions',
        'error: [lint-config] cases/glob-path/oxlint.config.ts: MalformedGrant: "outputs/*": is a glob',
        'error: [lint-config] cases/import-boundary/oxlint.config.ts: MalformedGrant: "output.ts": generated outputs cannot also have permissions, declared services or import restrictions',
      ],
    });
  }),
});

export const generatedSourceIsTypeCheckedAndImportChecked = Task.make({
  name: "Check type-checks generated source but not generated declarations, checks imports from and to generated files, and skips their lint, format and layout rules",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
        ".gitignore": "node_modules\nrun.ts\noxlint.config.ts\noxfmt.config.ts\n.cloudflare/\n",
        "package.json":
          '{ "name": "generated-types", "type": "module", "main": "./src/index.ts", "module": "./src/index.ts", "exports": "./src/index.ts" }\n',
        [DECLARATION_PATH]: DECLARATIONS,
        [RUNTIME_PATH]: RUNTIME,
        [HIDDEN_PATH]: "export const HIDDEN = 1;\n",
        "docs/output.md": "# Generated output\n",
        "vendor/output.json": '{"generated":true}\n',
        "src/index.ts": 'export { ENTRY, read } from "./internal/read.ts";\n',
        "scripts/generated.ts":
          'import { Schema } from "effect";\nimport { ENTRY } from "../src/index.ts";\nimport { test } from "../tests/index.ts";\nvoid Schema.decodeUnknownSync(ENTRY);\nvoid test;\n',
        "tests/index.ts": 'export { test } from "./internal/example.ts";\n',
        "tests/internal/example.ts":
          'import { Task } from "@sshkeda/task";\nimport { Effect } from "effect";\n\nexport const test = Task.make({ name: "example", run: Effect.void });\n',
        "src/internal/read.ts": READ,
      },
      `lintConfig({ "src/index.ts": { permissions: ["isGeneratedByATool"] }, "scripts/generated.ts": { permissions: ["isGeneratedByATool"] }, "${DECLARATION_PATH}": { permissions: ["isGeneratedByATool"] }, "${RUNTIME_PATH}": { permissions: ["isGeneratedByATool"] }, "${HIDDEN_PATH}": { permissions: ["isGeneratedByATool"] }, "vendor/output.json": { permissions: ["isGeneratedByATool"] }, "docs/output.md": { permissions: ["isGeneratedByATool"] } })`,
      {
        files: ["src/index.ts"],
        include: ["src/**/*.ts", "scripts/**/*.ts", "tests/**/*.ts"],
        compilerOptions: {
          strict: true,
          module: "Preserve",
          moduleResolution: "Bundler",
          noEmit: true,
          ...STRICT_COMPILER_OPTIONS,
          types: ["bun", `./${DECLARATION_PATH}`],
          skipLibCheck: true,
        },
      },
    );
    const { directory } = project;
    yield* Task.exec(
      "bun",
      [
        "fmt",
        "--config=oxfmt.config.ts",
        "--disable-nested-config",
        "oxfmt.config.ts",
        "oxlint.config.ts",
        "tsconfig.json",
        "package.json",
        "src/internal/read.ts",
        "tests/index.ts",
        "tests/internal/example.ts",
      ],
      { cwd: directory },
    );
    expect(yield* checkOutput(project)).toEqual(FULL_CHECK_PASSED);

    yield* writtenFiles(directory, {
      [DECLARATION_PATH]: DECLARATIONS.replace("VALUE: string", "VALUE: number"),
      [RUNTIME_PATH]: `${RUNTIME}export const WRONG: number = "text";\n`,
    });
    {
      const output = yield* checkOutput({ ...project, selectors: ["type-check"] });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "start-directory": "passed",
          "type-check": "failed",
          "typescript-config": "passed",
        },
        diagnostics: [
          "error: [type-check] ToolExited: bun exited with code 1",
          "error: [type-check] src/generated/BadName.ts:5:14: TS2322: Type 'string' is not assignable to type 'number'.",
          "error: [type-check] src/internal/read.ts:7:21: TS2339: Property 'toUpperCase' does not exist on type 'number'.",
        ],
      });
    }

    yield* writtenFiles(directory, {
      [DECLARATION_PATH]: DECLARATIONS,
      [RUNTIME_PATH]: `import "../../scripts/generated.ts";\n${RUNTIME}`,
      "src/internal/read.ts": `${READ}export { HIDDEN } from "../generated/internal/hidden.ts";\n`,
    });
    {
      const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "checker-queries": "failed",
          "lint-config": "passed",
          "start-directory": "passed",
          "typescript-config": "passed",
        },
        diagnostics: [
          "error: [checker-queries] src/generated/BadName.ts:1: import-boundaries CannotImportCrossed: imports scripts/generated.ts, and src cannot import scripts",
          "error: [checker-queries] src/internal/read.ts:6: import-boundaries PlainDirectoryImported: imports src/generated/internal/hidden.ts, inside src/generated/internal/, which only src/generated/ may import",
          "error: [checker-queries] src/internal/read.ts:6: export-placement UnusedExport: export HIDDEN is used by nothing",
        ],
      });
    }

    yield* writtenFiles(directory, {
      [RUNTIME_PATH]: RUNTIME,
      ".cloudflare/types/manual.d.ts":
        "/* eslint-disable */\nexport interface Manual { VALUE: string }\n",
      "src/internal/read.ts":
        'import { Schema } from "effect";\nimport type { Manual } from "../../.cloudflare/types/manual.d.ts";\n\nexport const ENTRY = Schema.Struct({ id: Schema.String });\nexport const read = (environment: Manual, value: typeof ENTRY.Type) => environment.VALUE + value.id;\nexport const ownedAsync = async () => 1;\n',
    });
    {
      const output = yield* checkOutput({ ...project, groupDiagnosticsByTask: true });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "bun-fmt": "failed",
          check: "failed",
          "checker-queries": "failed",
          directives: "failed",
          "duplicate-functions": "passed",
          "effect-tsgo": "failed",
          "file-types": "passed",
          "format-inputs": "passed",
          "formatter-files": "passed",
          formatting: "failed",
          layout: "passed",
          "lint-config": "passed",
          "linted-files-type-checked": "failed",
          oxlint: "passed",
          "start-directory": "passed",
          "type-check": "passed",
          "typed-checks": "failed",
          "typescript-config": "passed",
        },
        diagnostics: [
          "error: [bun-fmt] src/internal/read.ts: UnformattedFile: is not formatted",
          "error: [checker-queries] src/internal/read.ts:2: import-boundaries PlainDirectoryImported: imports .cloudflare/types/manual.d.ts, inside .cloudflare/types/, which only .cloudflare/ may import",
          "error: [checker-queries] src/internal/read.ts:6: export-placement UnusedExport: export ownedAsync is used by nothing",
          "error: [directives] .cloudflare/types/manual.d.ts:1: DisableDirective: has disable directive eslint-disable",
          "error: [effect-tsgo] ToolExited: effect-tsgo exited with code 1",
          "error: [effect-tsgo] src/internal/read.ts:6:27: effect(asyncFunction): This code declares an async function, consider representing this async control flow with Effect values and `Effect.gen`.",
          "error: [linted-files-type-checked] .cloudflare/types/manual.d.ts: LintedDeclarationFileNotTypeChecked: must be type-checked, but tsconfig.json compiles it without checking declaration files",
        ],
      });
    }

    yield* fileSystem.remove(path.join(directory, DECLARATION_PATH));
    {
      const output = yield* checkOutput({ ...project, selectors: ["lint-config"] });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "lint-config": "failed",
          "start-directory": "passed",
        },
        diagnostics: [
          "error: [lint-config] oxlint.config.ts: MalformedGrant: .cloudflare/types/index.d.ts: grants isGeneratedByATool, but is not an existing file",
        ],
      });
    }
  }).pipe(Effect.scoped),
});

const TANSTACK_ROUTE_TREE = "src/routeTree.gen.ts";

const GENERATED_WITH_SUPPRESSIONS = "src/internal/generated.ts";

export const generatedSourceKeepsItsOwnDirectives = Task.make({
  name: "a generated source keeps the directives its tool writes, @ts-nocheck, @ts-ignore and @ts-expect-error included",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["directives"],
      files: {
        [TANSTACK_ROUTE_TREE]:
          "/* eslint-disable */\n\n// @ts-nocheck\n\n// noinspection JSUnusedGlobalSymbols\n\nexport const routeTree = 1;\n",
        [GENERATED_WITH_SUPPRESSIONS]:
          'export const FIRST = 1;\n// @ts-expect-error\nexport const SECOND: number = "bad";\n/* @ts-ignore */\nexport const THIRD: number = "bad";\n',
        "oxlint.config.ts": lintConfigSource(
          `{ "${TANSTACK_ROUTE_TREE}": ${GENERATED_PERMISSION}, "${GENERATED_WITH_SUPPRESSIONS}": ${GENERATED_PERMISSION} }`,
        ),
      },
    });
    expect(output).toEqual({
      status: 0,
      tasks: {
        directives: "passed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [],
    });
  }),
});
