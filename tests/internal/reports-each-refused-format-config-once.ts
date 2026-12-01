import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  makeProject,
} from "../shared/checked-project.ts";

const SELECTOR_SETS = [["type-check"], ["formatting"], ["type-check", "formatting"]] as const;

const outputsOfEachSelectorSet = (
  files: Readonly<Record<string, Schema.Json>>,
  projectFields: Readonly<Record<string, Schema.Json>> = {},
) =>
  Effect.gen(function* () {
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ...CHECK_PACKAGE_TYPE_FILES,
        ".gitignore": "node_modules\n",
        "package.json":
          '{\n  "name": "checked",\n  "type": "module",\n  "main": "./src/index.ts"\n}\n',
        "oxlint.config.ts": lintConfigSource("{}"),
        "src/index.ts": "export const COUNT = 1;\n",
        ...files,
      },
      "lintConfig({})",
      { include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"], ...projectFields },
    );
    return yield* Effect.forEach(SELECTOR_SETS, (selectors) =>
      checkOutput({ ...project, selectors, groupDiagnosticsByTask: true }),
    );
  }).pipe(Effect.scoped);

const LOCALLY_IMPORTED_FORMAT_CONFIG =
  'import { FORMAT_CONFIG } from "./src/config.ts";\n\nexport default FORMAT_CONFIG;\n';

const statusAndDiagnosticsOf = (
  outputs: readonly { readonly status: number | null; readonly diagnostics: readonly string[] }[],
) => outputs.map(({ status, diagnostics }) => ({ status, diagnostics }));

export const reportsAFormatConfigRefusedForItsImportOnce = Task.make({
  name: "a format config refused because it imports its binding from a local module is reported once, by the format check, when type-check, formatting or both run",
  run: Effect.gen(function* () {
    const outputs = yield* outputsOfEachSelectorSet({
      "oxfmt.config.ts": LOCALLY_IMPORTED_FORMAT_CONFIG,
      "src/config.ts": "export const OTHER_CONFIG = {};\n",
    });
    expect(statusAndDiagnosticsOf(outputs)).toEqual(
      SELECTOR_SETS.map(() => ({
        status: 1,
        diagnostics: [
          "error: [bun-fmt] oxfmt.config.ts:1: ConfigFileImportsFromOutsideCheck: imports FORMAT_CONFIG from ./src/config.ts, which resolves to src/config.ts instead of a file of @sshkeda/check",
        ],
      })),
    );
  }),
});

const NESTED_PACKAGE_FILES = {
  "cases/child/package.json": '{ "name": "child", "type": "module" }\n',
  "cases/child/tsconfig.json": {
    extends: "../../tsconfig.json",
    include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"],
  },
  "cases/child/tsconfig.build.json": {
    extends: "../../tsconfig.json",
    compilerOptions: {
      composite: true,
      noEmit: false,
      emitDeclarationOnly: true,
      outDir: "../../.child-declarations",
    },
    include: ["oxfmt.config.ts"],
  },
  "cases/child/oxlint.config.ts": lintConfigSource("{}"),
  "cases/child/oxfmt.config.ts": "export default missingName;\n",
  "cases/child/src/index.ts": "export const CHILD = 1;\n",
} as const;

export const reportsARefusedNestedFormatConfigInAReferenceOnce = Task.make({
  name: "a refused format config of a nested package that the root builds as a reference is reported once, by the format check, when type-check, formatting or both run, while a type error in a config-named file outside any package root still fails type-check",
  run: Effect.gen(function* () {
    const outputs = yield* outputsOfEachSelectorSet(
      {
        ".gitignore": "node_modules\n.child-declarations\n",
        "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
        "tools/oxfmt.config.ts": "export default missingTool;\n",
        ...NESTED_PACKAGE_FILES,
      },
      {
        include: ["src/**/*.ts", "tools/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"],
        references: [{ path: "./cases/child/tsconfig.build.json" }],
      },
    );
    const formatCheckDiagnostics = [
      "error: [bun-fmt] cases/child/oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
      "error: [format-inputs] tools/oxfmt.config.ts: CompetingFormatterConfig: competes with oxfmt.config.ts",
    ];
    const typeCheckDiagnostics = [
      "error: [type-check] ToolExited: bun exited with code 1",
      "error: [type-check] tools/oxfmt.config.ts:1:16: TS2304: Cannot find name 'missingTool'.",
    ];
    expect(statusAndDiagnosticsOf(outputs)).toEqual([
      { status: 1, diagnostics: [...formatCheckDiagnostics, ...typeCheckDiagnostics] },
      { status: 1, diagnostics: formatCheckDiagnostics },
      { status: 1, diagnostics: [...formatCheckDiagnostics, ...typeCheckDiagnostics] },
    ]);
  }),
});

export const reportsANestedFormatConfigRefusedForItsImportOnce = Task.make({
  name: "a nested package's format config refused because it imports its binding from a local module is reported once, by the format check, when type-check, formatting or both run from the root",
  run: Effect.gen(function* () {
    const outputs = yield* outputsOfEachSelectorSet({
      "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
      "cases/child/package.json": '{ "name": "child", "type": "module" }\n',
      "cases/child/tsconfig.json": {
        extends: "../../tsconfig.json",
        include: ["src/**/*.ts", "oxlint.config.ts", "oxfmt.config.ts"],
      },
      "cases/child/oxlint.config.ts": lintConfigSource("{}"),
      "cases/child/oxfmt.config.ts": LOCALLY_IMPORTED_FORMAT_CONFIG,
      "cases/child/src/config.ts": "export const OTHER_CONFIG = {};\n",
    });
    expect(statusAndDiagnosticsOf(outputs)).toEqual(
      SELECTOR_SETS.map(() => ({
        status: 1,
        diagnostics: [
          "error: [bun-fmt] cases/child/oxfmt.config.ts:1: ConfigFileImportsFromOutsideCheck: imports FORMAT_CONFIG from ./src/config.ts, which resolves to src/config.ts instead of a file of @sshkeda/check",
        ],
      })),
    );
  }),
});
