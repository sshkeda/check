import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  lintConfigSource,
  makeProject as makeProjectWith,
  writtenFiles,
} from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const makeProject = makeProjectWith.bind(undefined, {
  target: "ES2024",
  ...STRICT_COMPILER_OPTIONS,
});

const VALUE = "export const VALUE = 1;\n";

const importing = (specifier: string) =>
  `import { VALUE as IMPORTED } from "${specifier}";\nexport const VALUE = IMPORTED;\n`;

const imports = (specifiers: readonly string[]) =>
  [
    ...specifiers.map(
      (specifier, index) => `import { VALUE as IMPORTED_${index} } from "${specifier}";`,
    ),
    `export const VALUE = [${specifiers.map((_specifier, index) => `IMPORTED_${index}`).join(", ")}];`,
    "",
  ].join("\n");

const SOURCES = {
  "package.json": '{ "name": "visibility", "type": "module" }\n',
  "src/index.ts": imports([
    "./rules/rule.ts",
    "./tasks/index.ts",
    "./tasks/runner.ts",
    "@hidden/hidden.ts",
  ]),
  "src/rules/rule.ts": imports([
    "../shared/words.ts",
    "../tasks/index.ts",
    "../tasks/inner/index.ts",
    "../../package.json",
  ]),
  "src/rules/private/detail.ts": VALUE,
  "src/shared/words.ts": VALUE,
  "src/tasks/index.ts": importing("./runner.ts"),
  "src/tasks/runner.ts": imports([
    "./inner/index.ts",
    "./inner/hidden.ts",
    "../rules/rule.ts",
    "../rules/private/detail.ts",
  ]),
  "src/tasks/inner/index.ts": importing("./hidden.ts"),
  "src/tasks/inner/hidden.ts": VALUE,
  "scripts/ci.ts": imports([
    "../tests/visibility.ts",
    "../tests/shared/helper.ts",
    "./shared/tool.ts",
    "../src/index.ts",
    "../src/rules/rule.ts",
  ]),
  "scripts/shared/tool.ts": VALUE,
  "tests/visibility.ts": imports([
    "../src/tasks/inner/hidden.ts",
    "./shared/helper.ts",
    "./other.ts",
  ]),
  "tests/other.ts": VALUE,
  "tests/shared/helper.ts": imports(["../other.ts", "../../src/rules/private/detail.ts"]),
  "packages/shared/src/index.ts": VALUE,
  "packages/shared/src/inner.ts": VALUE,
  "packages/shared/package.json":
    '{ "name": "@workspace/shared", "exports": { ".": { "types": "./src/index.ts", "default": "./dist/index.js" } } }\n',
  "apps/api/index.ts": VALUE,
  "apps/api/server.ts": VALUE,
  "apps/web/index.ts": imports([
    "@workspace/shared",
    "../../packages/shared/src/inner.ts",
    "../api/index.ts",
    "../api/server.ts",
  ]),
};

const PROJECT_FIELDS = {
  compilerOptions: {
    ...STRICT_COMPILER_OPTIONS,
    target: "ES2024",
    strict: true,
    module: "Preserve",
    moduleResolution: "Bundler",
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
    types: ["bun"],
    resolveJsonModule: true,
    paths: { "@hidden/*": ["./src/tasks/inner/*"] },
  },
} as const;

const REACH_SOURCES = {
  "src/index.ts": importing("./feature/hidden.ts"),
  "src/feature/index.ts": VALUE,
  "src/feature/hidden.ts": VALUE,
  "src/shared/required.ts":
    'const { VALUE: HIDDEN } = require("../feature/hidden.ts");\nexport const VALUE = HIDDEN;\n',
};

const withNestedPackages = (directory: string, packages: readonly string[]) =>
  writtenFiles(
    directory,
    Object.fromEntries<Schema.Json>(
      packages.flatMap(
        (name) =>
          [
            [
              `${name}/tsconfig.json`,
              {
                extends: `${"../".repeat(name.split("/").length)}tsconfig.json`,
                compilerOptions: { paths: {} },
                include: ["**/*.ts", "**/*.tsx"],
              },
            ],
            [`${name}/oxlint.config.ts`, lintConfigSource("{}")],
          ] as const,
      ),
    ),
  );

export const checksEachLiteralLoader = Task.make({
  name: "Check applies boundaries to every literal loader, declaration file, alias and ignored import",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles(
          "configured-boundary",
          {
            "src/index.ts": importing("./store/store.ts"),
            "src/store/store.ts": VALUE,
          },
          { lintConfig: '{ "src/index.ts": { cannotImport: ["src/store/store.ts"] } }' },
        ),
        ...nestedCheckFiles(
          "outside-the-program",
          {
            "package.json": '{ "name": "visibility", "type": "module" }\n',
            "src/tasks/index.ts": importing("./runner.ts"),
            "src/tasks/runner.ts": VALUE,
            "src/legacy/old.js": importing("../tasks/runner.ts"),
            "src/types/globals.d.ts": 'import type { VALUE } from "../tasks/runner.ts";\n',
            "tools/generate.ts": importing("../src/tasks/runner.ts"),
          },
          { include: ["src/**/*.ts"] },
        ),
        ...nestedCheckFiles("self-reference", {
          "package.json":
            '{ "name": "selfy", "type": "module", "exports": { ".": "./src/index.ts", "./*": "./src/*" } }\n',
          "src/index.ts": importing("./feature/index.ts"),
          "src/feature/index.ts": importing("./hidden.ts"),
          "src/feature/hidden.ts": VALUE,
          "src/reader.ts": importing("selfy/feature/hidden.ts"),
          "scripts/build.ts": importing("selfy"),
        }),
        ...nestedCheckFiles("literal-loaders", {
          "package.json": '{ "name": "visibility", "type": "module" }\n',
          "src/tasks/index.ts": importing("./runner.ts"),
          "src/tasks/runner.ts": VALUE,
          "src/loaders.ts": [
            'import { createRequire } from "node:module";',
            "const load = createRequire(import.meta.url);",
            'export const LOADED = load("./tasks/runner.ts");',
            'export const DIRECT = createRequire(import.meta.url)("./tasks/runner.ts");',
            'export const RESOLVED = import.meta.resolve("./tasks/runner.ts");',
            "export const IMPORTED = import(`./tasks/runner.ts`);",
            "",
          ].join("\n"),
        }),
        ...nestedCheckFiles("missing-ignored-file", {
          "package.json": '{ "name": "visibility", "type": "module" }\n',
          ".gitignore": "node_modules\n.generated/\n",
          "src/page.ts": 'import page from "../.generated/page.txt";\nexport const PAGE = page;\n',
          "src/other.ts": `${importing("./absent.ts")}export const MISSING = new URL("./missing.ts", import.meta.url);\n`,
        }),
        ...nestedCheckFiles("query-and-fragment", {
          "package.json": '{ "name": "visibility", "type": "module" }\n',
          "src/ui/index.ts": VALUE,
          "src/ui/notes.txt": "notes\n",
          "src/ui/c.ts": VALUE,
          "src/ui/c#.ts": VALUE,
          "src/raw-imports.d.ts":
            'declare module "*?raw" {\n  const text: string;\n  export default text;\n}\n',
          "src/reader.ts": 'import notes from "./ui/notes.txt?raw";\nexport const NOTES = notes;\n',
          "src/sharp-reader.ts": importing("./ui/c#.ts"),
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/configured-boundary/src/index.ts:1: import-boundaries CannotImportCrossed: imports src/store/store.ts, and src/index.ts cannot import src/store/store.ts",
        "error: [checker-queries] cases/configured-boundary/src/store/store.ts: export-placement FileOutsideModuleLayout: sits in src/store/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:2: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to createRequire",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:4: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to createRequire",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:3: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:4: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:5: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:6: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:3: export-placement UnusedExport: export LOADED is used by nothing",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:4: export-placement UnusedExport: export DIRECT is used by nothing",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:5: export-placement UnusedExport: export RESOLVED is used by nothing",
        "error: [checker-queries] cases/literal-loaders/src/loaders.ts:6: export-placement UnusedExport: export IMPORTED is used by nothing",
        "error: [checker-queries] cases/literal-loaders/src/tasks/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/literal-loaders/src/tasks/runner.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as src/loaders.ts",
        "error: [checker-queries] cases/missing-ignored-file/src/other.ts:3: import-boundaries ImportResolvesToNoFile: imports ./missing.ts, which resolves to no file",
        "error: [checker-queries] cases/missing-ignored-file/src/page.ts:1: import-boundaries ImportOfMissingIgnoredFile: imports ../.generated/page.txt, but .generated/page.txt does not exist and is gitignored",
        "error: [checker-queries] cases/missing-ignored-file/src/other.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/missing-ignored-file/src/other.ts:3: export-placement UnusedExport: export MISSING is used by nothing",
        "error: [checker-queries] cases/missing-ignored-file/src/page.ts:2: export-placement UnusedExport: export PAGE is used by nothing",
        "error: [checker-queries] cases/outside-the-program/src/legacy/old.js:1: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/outside-the-program/src/types/globals.d.ts:1: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/outside-the-program/tools/generate.ts:1: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] cases/outside-the-program/src/legacy/old.js:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/outside-the-program/src/tasks/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/outside-the-program/tools/generate.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/outside-the-program/src/tasks/runner.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/tasks/, not in its internal/ or shared/",
        "error: [checker-queries] cases/query-and-fragment/src/reader.ts:1: import-boundaries ModuleInternalsImported: imports src/ui/notes.txt, inside module src/ui/, from outside it",
        "error: [checker-queries] cases/query-and-fragment/src/sharp-reader.ts:1: import-boundaries ModuleInternalsImported: imports src/ui/c#.ts, inside module src/ui/, from outside it",
        "error: [checker-queries] cases/query-and-fragment/src/reader.ts:2: export-placement UnusedExport: export NOTES is used by nothing",
        "error: [checker-queries] cases/query-and-fragment/src/sharp-reader.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/query-and-fragment/src/ui/c#.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as src/sharp-reader.ts",
        "error: [checker-queries] cases/query-and-fragment/src/ui/c.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/query-and-fragment/src/ui/index.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/self-reference/src/reader.ts:1: import-boundaries ModuleInternalsImported: imports src/feature/hidden.ts, inside module src/feature/, from outside it",
        "error: [checker-queries] cases/self-reference/src/reader.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/self-reference/src/feature/hidden.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/feature/, not in its internal/ or shared/",
      ],
    });
  }),
});

export const writeDestinationsAreNoImports = Task.make({
  name: "a module URL that a file writer writes to is no import of a missing ignored file, while an import, a dynamic import, a Worker, a read and a URL given to a writer as its input are",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: nestedCheckFiles("write-destinations", {
        "package.json": '{ "name": "visibility", "type": "module" }\n',
        ".gitignore": "node_modules\ngenerated/\n",
        "src/writes/node-callback.ts": [
          'import { writeFile } from "node:fs";',
          'writeFile(new URL("../../generated/callback.ts", import.meta.url), "", () => undefined);',
          "",
        ].join("\n"),
        "src/writes/node-promise.ts": [
          'import { writeFile as save } from "node:fs/promises";',
          'await save(new URL("../../generated/promise.ts", import.meta.url), "");',
          "",
        ].join("\n"),
        "src/writes/bun.ts": [
          'await Bun.write(new URL("../../generated/bun.ts", import.meta.url), "");',
          "",
        ].join("\n"),
        "src/writes/effect.ts": [
          'import { fileURLToPath } from "node:url";',
          'import { Effect, FileSystem } from "effect";',
          "export const write = Effect.gen(function* () {",
          "  const fileSystem = yield* FileSystem.FileSystem;",
          '  yield* fileSystem.writeFileString(fileURLToPath(new URL("../../generated/text.ts", import.meta.url)), "");',
          '  yield* fileSystem.writeFile(new URL("../../generated/bytes.ts", import.meta.url).pathname, new Uint8Array());',
          "});",
          "",
        ].join("\n"),
        "src/reads/import.ts": importing("../../generated/imported.ts"),
        "src/reads/dynamic.ts": 'export const LATE = import("../../generated/dynamic.ts");\n',
        "src/reads/worker.ts":
          'export const WORKER = new Worker(new URL("../../generated/worker.ts", import.meta.url));\n',
        "src/reads/read.ts": [
          'import { readFile } from "node:fs/promises";',
          'export const TEXT = await readFile(new URL("../../generated/read.ts", import.meta.url), "utf8");',
          "",
        ].join("\n"),
        "src/reads/bun-input.ts": [
          "await Bun.write(",
          '  new URL("../../generated/copy.ts", import.meta.url),',
          '  Bun.file(new URL("../../generated/input.ts", import.meta.url)),',
          ");",
          "",
        ].join("\n"),
        "src/reads/own-function.ts": [
          "const save = (target: URL, text: string) => target.href.concat(text);",
          'export const SAVED = save(new URL("../../generated/own.ts", import.meta.url), "");',
          "",
        ].join("\n"),
      }),
    });
    expect({
      ...output,
      diagnostics: output.diagnostics
        .filter((line) => line.includes(" import-boundaries "))
        .toSorted(),
    }).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/write-destinations/src/reads/bun-input.ts:3: import-boundaries ImportOfMissingIgnoredFile: imports ../../generated/input.ts, but generated/input.ts does not exist and is gitignored",
        "error: [checker-queries] cases/write-destinations/src/reads/dynamic.ts:1: import-boundaries ImportOfMissingIgnoredFile: imports ../../generated/dynamic.ts, but generated/dynamic.ts does not exist and is gitignored",
        "error: [checker-queries] cases/write-destinations/src/reads/import.ts:1: import-boundaries ImportOfMissingIgnoredFile: imports ../../generated/imported.ts, but generated/imported.ts does not exist and is gitignored",
        "error: [checker-queries] cases/write-destinations/src/reads/own-function.ts:2: import-boundaries ImportOfMissingIgnoredFile: imports ../../generated/own.ts, but generated/own.ts does not exist and is gitignored",
        "error: [checker-queries] cases/write-destinations/src/reads/read.ts:2: import-boundaries ImportOfMissingIgnoredFile: imports ../../generated/read.ts, but generated/read.ts does not exist and is gitignored",
        "error: [checker-queries] cases/write-destinations/src/reads/worker.ts:1: import-boundaries ImportOfMissingIgnoredFile: imports ../../generated/worker.ts, but generated/worker.ts does not exist and is gitignored",
      ],
    });
  }),
});

export const writtenIgnoredFilesAreNotLinted = Task.make({
  name: "an existing gitignored script that a file writer writes to is not linted as an imported file, while one that a read or a Worker reaches still is",
  run: Effect.gen(function* () {
    const generated = "export const app = 1;\n";
    const output = yield* checkOutput({
      selectors: ["linted-files-type-checked"],
      files: nestedCheckFiles(
        "written-files",
        {
          "package.json": '{ "name": "visibility", "type": "module" }\n',
          ".gitignore": "node_modules\ngenerated/\n",
          "generated/written.ts": generated,
          "generated/read.ts": generated,
          "generated/worker.ts": generated,
          "src/write.ts": [
            'import { writeFile } from "node:fs/promises";',
            'await writeFile(new URL("../generated/written.ts", import.meta.url), "");',
            "",
          ].join("\n"),
          "src/read.ts": [
            'import { readFile } from "node:fs/promises";',
            'export const TEXT = await readFile(new URL("../generated/read.ts", import.meta.url), "utf8");',
            'export const WORKER = new Worker(new URL("../generated/worker.ts", import.meta.url));',
            "",
          ].join("\n"),
        },
        { include: ["src/**/*.ts"] },
      ),
    });
    expect(output.diagnostics.filter((line) => line.includes("/generated/"))).toEqual([
      "error: [linted-files-type-checked] cases/written-files/generated/read.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/written-files/tsconfig.json compiles it",
      "error: [linted-files-type-checked] cases/written-files/generated/worker.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of cases/written-files/tsconfig.json compiles it",
    ]);
  }),
});

export const checksSubtreeVisibility = Task.make({
  name: "Check distinguishes module internals, shared directories and plain internal directories",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("outermost-internal", {
          "package.json": '{ "name": "ancestors", "type": "module" }\n',
          "scripts/ci.ts": imports(["../src/links/deep/seed.ts", "./tools/deep/helper.ts"]),
          "scripts/tools/deep/helper.ts": VALUE,
          "src/links/deep/seed.ts": VALUE,
          "parts/gamma/deep/three.ts": VALUE,
          "src/reader.ts": imports(["../parts/gamma/deep/three.ts"]),
        }),
        ...nestedCheckFiles("module-internal", {
          "package.json": '{ "name": "privacy", "type": "module", "main": "./src/index.ts" }\n',
          "src/index.ts": imports(["./store/index.ts", "./web/index.tsx"]),
          "src/store/index.ts": imports(["./internal/read.ts", "./reader/index.ts"]),
          "src/store/internal/read.ts": imports(["./parse.ts"]),
          "src/store/internal/parse.ts": VALUE,
          "src/store/shared/format.ts": imports(["../internal/read.ts"]),
          "src/store/loose.ts": imports(["./internal/read.ts"]),
          "src/store/reader/index.ts": imports(["./internal/own.ts", "../internal/read.ts"]),
          "src/store/reader/internal/own.ts": imports(["../../internal/read.ts"]),
          "src/web/index.tsx": imports(["./internal/view.ts"]),
          "src/web/internal/view.ts": VALUE,
          "scripts/ci.ts": imports(["../tests/store.ts"]),
          "tests/store.ts": imports(["../src/store/internal/read.ts"]),
        }),
        ...nestedCheckFiles("one-explanation", {
          "package.json":
            '{ "name": "destinations", "type": "module", "main": "./src/index.ts" }\n',
          "src/index.ts": [
            'import { VALUE as A } from "./a/index.ts";',
            'import { VALUE as B } from "./b/index.ts";',
            'export const WORKER = new Worker(new URL("./a/work.ts", import.meta.url));',
            "export const VALUE = [A, B];",
            "",
          ].join("\n"),
          "src/a/index.ts": imports(["./x.ts", "./loose.ts", "./internal/kept.ts"]),
          "src/a/x.ts": VALUE,
          "src/a/loose.ts": importing("./internal/kept.ts"),
          "src/a/internal/kept.ts": VALUE,
          "src/a/work.ts": 'import { VALUE } from "./internal/helper.ts";\nconsole.info(VALUE);\n',
          "src/a/internal/helper.ts": VALUE,
          "src/b/index.ts": VALUE,
          "src/b/only.ts": VALUE,
          "src/b/c/index.ts": importing("./internal/step.ts"),
          "src/b/c/internal/step.ts": VALUE,
          "scripts/ci.ts": imports([
            "../src/index.ts",
            "../src/a/index.ts",
            "../src/b/c/index.ts",
            "./shared/tool.ts",
          ]),
          "scripts/shared/tool.ts": imports(["../../src/a/x.ts", "../../src/b/only.ts"]),
        }),
        ...nestedCheckFiles("script-entry-points", {
          "package.json": '{ "name": "scripted", "type": "module", "main": "./src/index.ts" }\n',
          "src/index.ts": imports(["./lib/api/index.ts", "./lib/thread/index.tsx"]),
          "src/lib/api/index.ts": imports(["./internal/tier.ts", "./lib/deep/index.ts"]),
          "src/lib/api/internal/tier.ts": VALUE,
          "src/lib/api/loose.ts": VALUE,
          "src/lib/api/lib/deep/index.ts": VALUE,
          "src/lib/thread/index.tsx": VALUE,
          "src/shared/index.ts": VALUE,
          "scripts/run.ts": imports([
            "../src/index.ts",
            "../src/lib/api/index.ts",
            "../src/lib/thread/index.tsx",
            "../src/lib/api/lib/deep/index.ts",
            "../src/lib/api/loose.ts",
            "../src/lib/api/internal/tier.ts",
            "../src/shared/index.ts",
          ]),
          "scripts/internal/list-users.ts": imports([
            "../../src/lib/api/index.ts",
            "../../src/lib/api/loose.ts",
          ]),
          "examples/demo.ts": imports(["../src/index.ts", "../src/lib/api/index.ts"]),
        }),
        ...nestedCheckFiles("layout-and-imports", {
          "package.json": '{ "name": "once", "type": "module", "main": "./src/index.ts" }\n',
          "index.ts": imports(["./internal/root.ts"]),
          "internal/root.ts": VALUE,
          "src/index.ts": imports(["./a/index.ts", "./b/index.ts", "./shared/index.ts"]),
          "src/a/index.ts": imports(["./internal/sub/deep.ts", "./shared/sub/wide.ts"]),
          "src/a/internal/sub/deep.ts": VALUE,
          "src/a/shared/sub/wide.ts": VALUE,
          "src/b/index.ts": imports(["../shared/beside.ts", "../a/internal/sub/deep.ts"]),
          "src/shared/index.ts": VALUE,
          "src/shared/beside.ts": VALUE,
          "src/c.ts": imports(["../internal/root.ts"]),
        }),
        ...nestedCheckFiles("plain-internal", {
          "package.json": '{ "name": "loose", "type": "module", "bin": "./src/cli.ts" }\n',
          "src/cli.ts": imports(["./internal/value.ts"]),
          "src/internal/value.ts": VALUE,
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/layout-and-imports/src/b/index.ts:2: import-boundaries ModuleInternalsImported: imports src/a/internal/sub/deep.ts, inside module src/a/, from outside it",
        "error: [checker-queries] cases/layout-and-imports/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/layout-and-imports/internal/root.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as index.ts",
        "error: [checker-queries] cases/layout-and-imports/src/c.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/layout-and-imports/src/shared/beside.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/b/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/module-internal/src/store/loose.ts:1: import-boundaries PrivateCodeImported: imports src/store/internal/read.ts, which is private to src/store/: only its index and files in src/store/internal/ may import it",
        "error: [checker-queries] cases/module-internal/src/store/reader/index.ts:2: import-boundaries PrivateCodeImported: imports src/store/internal/read.ts, which is private to src/store/: only its index and files in src/store/internal/ may import it",
        "error: [checker-queries] cases/module-internal/src/store/reader/internal/own.ts:1: import-boundaries PrivateCodeImported: imports src/store/internal/read.ts, which is private to src/store/: only its index and files in src/store/internal/ may import it",
        "error: [checker-queries] cases/module-internal/src/store/shared/format.ts:1: import-boundaries PrivateCodeImported: imports src/store/internal/read.ts, which is private to src/store/: only its index and files in src/store/internal/ may import it",
        "error: [checker-queries] cases/module-internal/src/store/loose.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/module-internal/src/store/shared/format.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/one-explanation/scripts/shared/tool.ts:1: import-boundaries ModuleInternalsImported: imports src/a/x.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/one-explanation/scripts/shared/tool.ts:2: import-boundaries ModuleInternalsImported: imports src/b/only.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/one-explanation/src/a/loose.ts:1: import-boundaries PrivateCodeImported: imports src/a/internal/kept.ts, which is private to src/a/: only its index and files in src/a/internal/ may import it",
        "error: [checker-queries] cases/one-explanation/src/a/work.ts:1: import-boundaries PrivateCodeImported: imports src/a/internal/helper.ts, which is private to src/a/: only its index and files in src/a/internal/ may import it",
        "error: [checker-queries] cases/one-explanation/src/b/c/index.ts:2: export-placement ScriptOnlyExport: export VALUE is used only by scripts",
        "error: [checker-queries] cases/one-explanation/src/b/only.ts:1: export-placement ScriptOnlyExport: export VALUE is used only by scripts",
        "error: [checker-queries] cases/one-explanation/scripts/shared/tool.ts: export-placement SharedFileWithOneUser: is in scripts/shared/, but no submodule of scripts/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/one-explanation/src/a/loose.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/a/, not in its internal/ or shared/",
        "error: [checker-queries] cases/one-explanation/src/a/work.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/a/, not in its internal/ or shared/",
        "error: [checker-queries] cases/one-explanation/src/a/x.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/a/, not in its internal/ or shared/",
        "error: [checker-queries] cases/one-explanation/src/b/only.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/b/, not in its internal/ or shared/",
        "error: [checker-queries] cases/outermost-internal/scripts/ci.ts:1: import-boundaries PlainDirectoryImported: imports src/links/deep/seed.ts, inside src/links/, which only src/ may import",
        "error: [checker-queries] cases/outermost-internal/scripts/ci.ts:2: import-boundaries PlainDirectoryImported: imports scripts/tools/deep/helper.ts, inside scripts/tools/deep/, which only scripts/tools/ may import",
        "error: [checker-queries] cases/outermost-internal/src/reader.ts:1: import-boundaries PlainDirectoryImported: imports parts/gamma/deep/three.ts, inside parts/gamma/, which only parts/ may import",
        "error: [checker-queries] cases/outermost-internal/parts/gamma/deep/three.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as src/reader.ts",
        "error: [checker-queries] cases/outermost-internal/src/links/deep/seed.ts:1: export-placement ScriptOnlyExport: export VALUE is used only by scripts",
        "error: [checker-queries] cases/outermost-internal/src/reader.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/outermost-internal/scripts/tools/deep/helper.ts: export-placement FileOutsideModuleLayout: sits in scripts/tools/deep/, which is inside the module scripts/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/outermost-internal/src/links/deep/seed.ts: export-placement FileOutsideModuleLayout: sits in src/links/deep/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/plain-internal/src/cli.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/script-entry-points/examples/demo.ts:2: import-boundaries ModuleInternalsImported: imports src/lib/api/index.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/script-entry-points/scripts/internal/list-users.ts:2: import-boundaries ModuleInternalsImported: imports src/lib/api/loose.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/script-entry-points/scripts/run.ts:5: import-boundaries ModuleInternalsImported: imports src/lib/api/loose.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/script-entry-points/scripts/run.ts:6: import-boundaries ModuleInternalsImported: imports src/lib/api/internal/tier.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/script-entry-points/scripts/run.ts:7: import-boundaries ModuleInternalsImported: imports src/shared/index.ts, inside module src/, from outside it",
        "error: [checker-queries] cases/script-entry-points/examples/demo.ts:3: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/script-entry-points/scripts/internal/list-users.ts:3: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/script-entry-points/src/lib/api/loose.ts:1: export-placement ScriptOnlyExport: export VALUE is used only by scripts",
        "error: [checker-queries] cases/script-entry-points/src/shared/index.ts:1: export-placement ScriptOnlyExport: export VALUE is used only by scripts",
        "error: [checker-queries] cases/script-entry-points/src/lib/api/loose.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/lib/api/, not in its internal/ or shared/",
      ],
    });
  }),
});

export const checksNestedModuleVisibility = Task.make({
  name: "Check distinguishes library modules, nested indexes and the test module",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("index-under-shared", {
          "package.json": '{ "name": "nested", "type": "module", "main": "./src/index.ts" }\n',
          "src/index.ts": imports(["./a/index.ts", "./b/index.ts"]),
          "src/a/index.ts": imports([
            "./internal/sub/index.ts",
            "./internal/sub/beside.ts",
            "./shared/sub/index.ts",
            "./part/index.ts",
          ]),
          "src/a/part/index.ts": imports(["../internal/sub/index.ts", "../shared/sub/index.ts"]),
          "src/a/internal/sub/index.ts": importing("./beside.ts"),
          "src/a/internal/sub/beside.ts": VALUE,
          "src/a/shared/sub/index.ts": VALUE,
          "src/b/index.ts": importing("../a/shared/sub/index.ts"),
        }),
        ...nestedCheckFiles("library-modules", {
          "src/index.ts": imports([
            "./lib/tasks/index.ts",
            "./lib/tasks/internal/run.ts",
            "./lib/tasks/lib/layout/index.ts",
          ]),
          "src/shared/words.ts": VALUE,
          "src/internal/read.ts": imports(["../shared/words.ts", "../lib/tasks/index.ts"]),
          "src/lib/tasks/index.ts": imports(["./lib/layout/index.ts", "./internal/run.ts"]),
          "src/lib/tasks/internal/run.ts": imports(["../lib/check/index.ts"]),
          "src/lib/tasks/shared/names.ts": VALUE,
          "src/lib/tasks/lib/layout/index.ts": importing("./internal/find.ts"),
          "src/lib/tasks/lib/layout/internal/find.ts": imports([
            "../../../shared/names.ts",
            "../../../../../shared/words.ts",
            "../../check/index.ts",
            "../../../internal/run.ts",
            "../../check/internal/rules.ts",
          ]),
          "src/lib/tasks/lib/check/index.ts": importing("./internal/rules.ts"),
          "src/lib/tasks/lib/check/internal/rules.ts": VALUE,
        }),
        ...nestedCheckFiles("test-module", {
          "src/index.ts": importing("./internal/value.ts"),
          "src/internal/value.ts": VALUE,
          "scripts/ci.ts": imports([
            "../tests/index.ts",
            "../tests/internal/passes.ts",
            "../tests/shared/helper.ts",
          ]),
          "scripts/shared/runner.ts": VALUE,
          "tests/index.ts": imports(["./internal/passes.ts", "./lib/unit/index.ts"]),
          "tests/internal/passes.ts": imports([
            "../shared/helper.ts",
            "../../src/internal/value.ts",
            "../../scripts/shared/runner.ts",
          ]),
          "tests/shared/helper.ts": VALUE,
          "tests/lib/unit/index.ts": importing("./internal/unit.ts"),
          "tests/lib/unit/internal/unit.ts": imports([
            "../../../shared/helper.ts",
            "../../../internal/passes.ts",
          ]),
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/index-under-shared/src/a/part/index.ts:1: import-boundaries PrivateCodeImported: imports src/a/internal/sub/index.ts, which is private to src/a/: only its index and files in src/a/internal/ may import it",
        "error: [checker-queries] cases/index-under-shared/src/b/index.ts:1: import-boundaries ModuleInternalsImported: imports src/a/shared/sub/index.ts, inside module src/a/, from outside it",
        "error: [checker-queries] cases/library-modules/src/index.ts:2: import-boundaries ModuleInternalsImported: imports src/lib/tasks/internal/run.ts, inside module src/lib/tasks/, from outside it",
        "error: [checker-queries] cases/library-modules/src/index.ts:3: import-boundaries ModuleInternalsImported: imports src/lib/tasks/lib/layout/index.ts, inside module src/lib/tasks/, from outside it",
        "error: [checker-queries] cases/library-modules/src/lib/tasks/lib/layout/internal/find.ts:4: import-boundaries PrivateCodeImported: imports src/lib/tasks/internal/run.ts, which is private to src/lib/tasks/: only its index and files in src/lib/tasks/internal/ may import it",
        "error: [checker-queries] cases/library-modules/src/lib/tasks/lib/layout/internal/find.ts:5: import-boundaries ModuleInternalsImported: imports src/lib/tasks/lib/check/internal/rules.ts, inside module src/lib/tasks/lib/check/, from outside it",
        "error: [checker-queries] cases/library-modules/src/internal/read.ts:3: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] cases/library-modules/src/lib/tasks/shared/names.ts: export-placement SharedFileWithOneUser: is in src/lib/tasks/shared/, but only src/lib/tasks/lib/layout/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/library-modules/src/shared/words.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/lib/tasks/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/test-module/scripts/ci.ts:2: import-boundaries ModuleInternalsImported: imports tests/internal/passes.ts, inside module tests/, from outside it",
        "error: [checker-queries] cases/test-module/scripts/ci.ts:3: import-boundaries ModuleInternalsImported: imports tests/shared/helper.ts, inside module tests/, from outside it",
        "error: [checker-queries] cases/test-module/tests/lib/unit/internal/unit.ts:2: import-boundaries PrivateCodeImported: imports tests/internal/passes.ts, which is private to tests/: only its index and files in tests/internal/ may import it",
      ],
    });
  }),
});

export const importsRespectModulesAndInternalDirectories = Task.make({
  name: "outside a module only its index is importable, at every enclosing module; an internal directory is importable only from its parent's subtree; any file imports a visible index, a package by name and package.json; tests import anything outside tests/, and imports of tests/ follow the same rules",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(SOURCES, "lintConfig({})", PROJECT_FIELDS);
    const { directory } = project;
    yield* fileSystem.makeDirectory(path.join(directory, "apps/web/node_modules/@workspace"), {
      recursive: true,
    });
    yield* fileSystem.symlink(
      path.join(directory, "packages/shared"),
      path.join(directory, "apps/web/node_modules/@workspace/shared"),
    );
    yield* withNestedPackages(directory, ["packages/shared"]);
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
        "error: [checker-queries] apps/web/index.ts:2: import-boundaries ModuleInternalsImported: imports packages/shared/src/inner.ts, inside package packages/shared/, from outside it",
        "error: [checker-queries] apps/web/index.ts:4: import-boundaries ModuleInternalsImported: imports apps/api/server.ts, inside module apps/api/, from outside it",
        "error: [checker-queries] scripts/ci.ts:2: import-boundaries PlainDirectoryImported: imports tests/shared/helper.ts, inside tests/shared/, which only tests/ may import",
        "error: [checker-queries] scripts/ci.ts:5: import-boundaries ModuleInternalsImported: imports src/rules/rule.ts, inside module src/, from outside it",
        "error: [checker-queries] src/index.ts:3: import-boundaries ModuleInternalsImported: imports src/tasks/runner.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] src/index.ts:4: import-boundaries ModuleInternalsImported: imports src/tasks/inner/hidden.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] src/rules/rule.ts:3: import-boundaries ModuleInternalsImported: imports src/tasks/inner/index.ts, inside module src/tasks/, from outside it",
        "error: [checker-queries] src/tasks/runner.ts:2: import-boundaries ModuleInternalsImported: imports src/tasks/inner/hidden.ts, inside module src/tasks/inner/, from outside it",
        "error: [checker-queries] src/tasks/runner.ts:4: import-boundaries PlainDirectoryImported: imports src/rules/private/detail.ts, inside src/rules/private/, which only src/rules/ may import",
        "error: [checker-queries] apps/api/index.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as apps/web/index.ts",
        "error: [checker-queries] apps/api/server.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as apps/web/index.ts",
        "error: [checker-queries] apps/web/index.ts:5: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] scripts/shared/tool.ts: export-placement SharedFileWithOneUser: is in scripts/shared/, but no submodule of scripts/ uses it outside tests and unreached code",
        "error: [checker-queries] src/rules/private/detail.ts: export-placement FileOutsideModuleLayout: sits in src/rules/private/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] src/rules/rule.ts: export-placement FileOutsideModuleLayout: sits in src/rules/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] src/shared/words.ts: export-placement SharedFileWithOneUser: is in src/shared/, but no submodule of src/ uses it outside tests and unreached code",
        "error: [checker-queries] src/tasks/inner/hidden.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/tasks/inner/, not in its internal/ or shared/",
        "error: [checker-queries] src/tasks/runner.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/tasks/, not in its internal/ or shared/",
        "error: [checker-queries] packages/shared/src/inner.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const resolvesPackageImportsAndConditions = Task.make({
  name: "Check follows package names, import maps and Bun and custom conditions through public entries",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      {
        "apps/api/index.ts": VALUE,
        "apps/api/server.ts": VALUE,
        "apps/web/package.json":
          '{ "imports": { "#mapped": "@workspace/mapped/inner", "#deep": "@workspace/loose/src/deep.ts", "#workspace/*": { "browser": "./browser/*.ts", "node": "@workspace/mapped/*" } } }\n',
        "apps/web/named.ts": [
          'import { VALUE as MAPPED } from "@workspace/mapped/inner";',
          'import { VALUE as LOOSE } from "@workspace/loose";',
          'import { VALUE as DEEP } from "@workspace/loose/src/deep.ts";',
          "export const lazy = () => import(`../api/server.ts`);",
          "export const VALUE = [MAPPED, LOOSE, DEEP];",
          "",
        ].join("\n"),
        "apps/web/mapped.ts": imports(["#mapped", "#deep", "#workspace/inner"]),
        "apps/web/conditions.ts": [
          'import { VALUE as BUN } from "@workspace/conditional";',
          'import { VALUE as DEVELOPMENT } from "@workspace/conditional/development";',
          "export const VALUE = [BUN, DEVELOPMENT];",
          "",
        ].join("\n"),
        "packages/conditional/src/bun.ts": VALUE,
        "packages/conditional/src/development.ts": VALUE,
        "packages/conditional/package.json":
          '{ "name": "@workspace/conditional", "exports": { ".": { "bun": "./src/bun.ts", "default": "./dist/index.js" }, "./development": { "development": "./src/development.ts", "default": "./dist/development.js" } } }\n',
        "packages/mapped/package.json":
          '{ "name": "@workspace/mapped", "exports": { "./inner": "./src/inner.ts" } }\n',
        "packages/mapped/src/inner.ts": VALUE,
        "packages/loose/package.json": '{ "name": "@workspace/loose", "main": "./index.ts" }\n',
        "packages/loose/index.ts": VALUE,
        "packages/loose/src/deep.ts": VALUE,
      },
      'lintConfig({ apps: { cannotImport: ["packages/conditional/src"] } })',
      {
        compilerOptions: { ...PROJECT_FIELDS.compilerOptions, customConditions: ["development"] },
      },
    );
    const { directory } = project;
    const installed = path.join(directory, "apps/web/node_modules/@workspace");
    yield* fileSystem.makeDirectory(installed, { recursive: true });
    const packages = ["conditional", "mapped", "loose"];
    for (const name of packages) {
      yield* fileSystem.symlink(path.join(directory, "packages", name), path.join(installed, name));
    }
    yield* withNestedPackages(
      directory,
      packages.map((name) => `packages/${name}`),
    );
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
        "error: [checker-queries] apps/web/conditions.ts:1: import-boundaries CannotImportCrossed: imports packages/conditional/src/bun.ts, and apps cannot import packages/conditional/src",
        "error: [checker-queries] apps/web/conditions.ts:2: import-boundaries CannotImportCrossed: imports packages/conditional/src/development.ts, and apps cannot import packages/conditional/src",
        "error: [checker-queries] apps/web/mapped.ts:2: import-boundaries ModuleInternalsImported: imports packages/loose/src/deep.ts, inside package packages/loose/, from outside it",
        "error: [checker-queries] apps/web/named.ts:3: import-boundaries ModuleInternalsImported: imports packages/loose/src/deep.ts, inside package packages/loose/, from outside it",
        "error: [checker-queries] apps/web/named.ts:4: import-boundaries ModuleInternalsImported: imports apps/api/server.ts, inside module apps/api/, from outside it",
        "error: [checker-queries] apps/api/index.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] apps/api/server.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as apps/web/named.ts",
        "error: [checker-queries] apps/web/conditions.ts:3: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] apps/web/mapped.ts:4: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] apps/web/named.ts:4: export-placement UnusedExport: export lazy is used by nothing",
        "error: [checker-queries] apps/web/named.ts:5: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] packages/loose/src/deep.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const symlinkedDirectoriesAreCheckedOnce = Task.make({
  name: "a directory reached through a symbolic link is checked at its real path, once",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      {
        "package.json": '{ "name": "visibility", "type": "module" }\n',
        "src/worker/index.ts": importing("./hidden.ts"),
        "src/worker/hidden.ts": VALUE,
        "src/reader.ts": importing("./alias/hidden.ts"),
      },
      "lintConfig({})",
    );
    const { directory } = project;
    yield* fileSystem.symlink(
      path.join(directory, "src/worker"),
      path.join(directory, "src/alias"),
    );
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
        "error: [checker-queries] src/reader.ts:1: import-boundaries ModuleInternalsImported: imports src/worker/hidden.ts, inside module src/worker/, from outside it",
        "error: [checker-queries] src/reader.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/worker/hidden.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as src/reader.ts",
        "error: [checker-queries] src/worker/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const checksImportCaseAndExcludedFiles = Task.make({
  name: "Check reports wrong-case and missing paths in URLs, queried imports and files outside the TypeScript program",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        ...nestedCheckFiles("case-url", {
          "package.json": '{ "name": "visibility", "type": "module" }\n',
          "src/feature/index.ts": importing("./hidden.ts"),
          "src/feature/hidden.ts": VALUE,
          "src/reader.ts": [
            'import { VALUE as IMPORTED } from "./Feature/index.ts";',
            'export const LATE = import("./Feature/index.ts");',
            "export const VALUE = IMPORTED;",
            'export const RESOLVED = import.meta.resolve("./Feature/index.ts");',
            "",
          ].join("\n"),
        }),
        ...nestedCheckFiles(
          "excluded-source",
          {
            "package.json": '{ "name": "visibility", "type": "module" }\n',
            "src/index.ts": VALUE,
            "tools/helper.ts": VALUE,
            "src/bare.ts": importing("missing-package-xyz"),
            "tools/index.ts": 'export { VALUE } from "./internal/missing.ts";\n',
            "tools/bare/index.ts": 'export { VALUE } from "missing-package-xyz";\n',
            "tools/blocked/index.ts": 'export { VALUE } from "effect/not-a-subpath";\n',
            "tools/built-ins.ts": [
              'import { readFileSync } from "node:fs";',
              'import { test } from "bun:test";',
              'import { Database } from "bun:sqlite";',
              'import { nope } from "node:nope";',
              'import { other } from "bun:nope";',
              "export const VALUE = [readFileSync, test, Database, nope, other];",
              "",
            ].join("\n"),
            "tools/optional.ts": [
              'import type { Shape } from "missing-types-xyz";',
              "export const load = (): Shape | undefined => {",
              "  try {",
              '    return require("optional-package-xyz");',
              "  } catch {",
              "    return undefined;",
              "  }",
              "};",
              "",
            ].join("\n"),
            "tools/orphan.ts": [
              'import { VALUE as CASED } from "./Helper.ts";',
              'import { VALUE as ABSENT } from "./absent.ts";',
              'export const LATE = import("./missing.ts");',
              "export const VALUE = [CASED, ABSENT];",
              "",
            ].join("\n"),
          },
          { include: ["src/**/*.ts"] },
        ),
        ...nestedCheckFiles(
          "excluded-target",
          {
            "package.json": '{ "name": "visibility", "type": "module" }\n',
            "src/index.ts": [
              'import { VALUE as CASED } from "../tools/Helper.ts";',
              "export const VALUE = CASED;",
              "",
            ].join("\n"),
            "tools/helper.ts": VALUE,
          },
          { include: ["src/**/*.ts"] },
        ),
        ...nestedCheckFiles(
          "query-target",
          {
            "package.json": '{ "name": "visibility", "type": "module" }\n',
            ".gitignore": "node_modules\nbuilt.txt\n",
            "src/ui/index.ts": VALUE,
            "src/ui/internal.ts": VALUE,
            "tools/helper.txt": "helper\n",
            "src/raw-imports.d.ts":
              'declare module "*?raw" {\n  const text: string;\n  export default text;\n}\n',
            "src/page.ts": [
              'import built from "../built.txt?raw";',
              'import helper from "../tools/Helper.txt?raw";',
              'import loose from "@workspace/loose?raw";',
              'export const RESOLVED = import.meta.resolve("./ui/internal.ts?raw");',
              "export const VALUE = [built, helper, loose];",
              "",
            ].join("\n"),
          },
          { include: ["src/**/*.ts"] },
        ),
        ...nestedCheckFiles("resolved-target", {
          "package.json": '{ "name": "visibility", "type": "module" }\n',
          "src/ui/index.tsx": VALUE,
          "src/ui/hidden.ts": VALUE,
          "src/parts/value.ts": VALUE,
          "src/reader.ts": importing("./ui/hidden.ts"),
          "src/cased.ts": 'export const CASED = import.meta.resolve("./parts/Value.js");\n',
        }),
      },
      undefined,
      { exclude: ["node_modules", "oxlint.config.ts"] },
    );
    const outsideDirectory = yield* fileSystem.realPath(
      yield* fileSystem.makeTempDirectoryScoped(),
    );
    yield* writtenFiles(outsideDirectory, {
      "package.json": { name: "@workspace/loose", main: "./index.ts" },
      "index.ts": VALUE,
    });
    const installed = path.join(project.directory, "cases/query-target/node_modules/@workspace");
    yield* fileSystem.makeDirectory(installed, { recursive: true });
    yield* fileSystem.symlink(outsideDirectory, path.join(installed, "loose"));
    const caseInsensitive = yield* fileSystem.exists(
      path.join(project.directory, "cases/case-url/src/FEATURE/index.ts"),
    );
    const { status, tasks, diagnostics } = yield* checkOutput({
      ...project,
      selectors: ["checker-queries"],
      paths: [[outsideDirectory, "<outside>"]],
    });
    const output = {
      status,
      tasks,
      diagnostics: diagnostics.filter(
        (line) => line.includes("import-boundaries ") || line.includes("re-exports "),
      ),
    };
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        caseInsensitive
          ? "error: [checker-queries] cases/case-url/src/reader.ts:4: import-boundaries ImportCaseMismatch: imports ./Feature/index.ts, which differs only in letter case from src/feature/index.ts"
          : "error: [checker-queries] cases/case-url/src/reader.ts:4: import-boundaries ImportResolvesToNoFile: imports ./Feature/index.ts, which resolves to no file",
        ...(caseInsensitive
          ? [
              "error: [checker-queries] cases/excluded-source/tools/orphan.ts:1: import-boundaries ImportCaseMismatch: imports ./Helper.ts, which differs only in letter case from tools/helper.ts",
            ]
          : []),
        "error: [checker-queries] cases/excluded-source/tools/index.ts:1: import-boundaries ImportResolvesToNoFile: imports ./internal/missing.ts, which resolves to no file",
        ...(caseInsensitive
          ? []
          : [
              "error: [checker-queries] cases/excluded-source/tools/orphan.ts:1: import-boundaries ImportResolvesToNoFile: imports ./Helper.ts, which resolves to no file",
            ]),
        "error: [checker-queries] cases/excluded-source/tools/orphan.ts:2: import-boundaries ImportResolvesToNoFile: imports ./absent.ts, which resolves to no file",
        "error: [checker-queries] cases/excluded-source/tools/orphan.ts:3: import-boundaries ImportResolvesToNoFile: imports ./missing.ts, which resolves to no file",
        ...(caseInsensitive
          ? [
              "error: [checker-queries] cases/excluded-target/src/index.ts:1: import-boundaries ImportCaseMismatch: imports ../tools/Helper.ts, which differs only in letter case from tools/helper.ts",
            ]
          : []),
        ...(caseInsensitive
          ? [
              "error: [checker-queries] cases/query-target/src/page.ts:2: import-boundaries ImportCaseMismatch: imports ../tools/Helper.txt, which differs only in letter case from tools/helper.txt",
            ]
          : []),
        "error: [checker-queries] cases/query-target/src/page.ts:4: import-boundaries ModuleInternalsImported: imports src/ui/internal.ts, inside module src/ui/, from outside it",
        "error: [checker-queries] cases/query-target/src/page.ts:1: import-boundaries ImportOfMissingIgnoredFile: imports ../built.txt, but built.txt does not exist and is gitignored",
        ...(caseInsensitive
          ? [
              "error: [checker-queries] cases/resolved-target/src/cased.ts:1: import-boundaries ImportCaseMismatch: imports ./parts/Value.js, which differs only in letter case from src/parts/value.ts",
            ]
          : []),
        "error: [checker-queries] cases/resolved-target/src/reader.ts:1: import-boundaries ModuleInternalsImported: imports src/ui/hidden.ts, inside module src/ui/, from outside it",
        ...(caseInsensitive
          ? []
          : [
              "error: [checker-queries] cases/resolved-target/src/cased.ts:1: import-boundaries ImportResolvesToNoFile: imports ./parts/Value.js, which resolves to no file",
            ]),
      ],
    });
  }).pipe(Effect.scoped),
});

export const onlyANamedPackageJsonMakesAPackage = Task.make({
  name: 'only a package.json with a string name makes a package, so a nested package.json with no name, such as { "type": "module" } or { "sideEffects": false }, leaves its directory in the enclosing package and module: its module\'s index imports its internal/ and an outsider importing it is ModuleInternalsImported, just as when the internal/ has no package.json, while a nested package.json with a name still makes the files below it another package whose internals no outsider imports',
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      {
        "package.json": '{ "name": "unnamed", "type": "module", "main": "./src/index.ts" }\n',
        "src/index.ts": imports([
          "./n/index.ts",
          "./n/internal/x.ts",
          "./p/internal/x.ts",
          "./q/internal/x.ts",
        ]),
        "src/n/index.ts": imports(["./internal/x.ts", "./shared/y.ts"]),
        "src/n/internal/package.json": '{ "type": "module" }\n',
        "src/n/internal/x.ts": VALUE,
        "src/n/shared/package.json": '{ "sideEffects": false }\n',
        "src/n/shared/y.ts": VALUE,
        "src/p/index.ts": imports(["./internal/x.ts"]),
        "src/p/internal/package.json": '{ "name": "nested" }\n',
        "src/p/internal/x.ts": VALUE,
        "src/q/index.ts": imports(["./internal/x.ts"]),
        "src/q/internal/x.ts": VALUE,
      },
      "lintConfig({})",
      PROJECT_FIELDS,
    );
    const { directory } = project;
    yield* withNestedPackages(directory, ["src/p/internal"]);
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
        "error: [checker-queries] src/index.ts:2: import-boundaries ModuleInternalsImported: imports src/n/internal/x.ts, inside module src/n/, from outside it",
        "error: [checker-queries] src/index.ts:3: import-boundaries ModuleInternalsImported: imports src/p/internal/x.ts, inside module src/p/, from outside it",
        "error: [checker-queries] src/index.ts:4: import-boundaries ModuleInternalsImported: imports src/q/internal/x.ts, inside module src/q/, from outside it",
        "error: [checker-queries] src/p/index.ts:1: import-boundaries ModuleInternalsImported: imports src/p/internal/x.ts, inside package src/p/internal/, from outside it",
        "error: [checker-queries] src/p/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/q/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/n/shared/y.ts: export-placement SharedFileWithOneUser: is in src/n/shared/, but no submodule of src/n/ uses it outside tests and unreached code",
        "error: [checker-queries] src/p/internal/x.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const symlinkedCheckoutsKeepTheirBoundaries = Task.make({
  name: "a project reached through a symlinked directory reports the same module violations, require() calls included, as its real path",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(REACH_SOURCES);
    const { directory } = project;
    const linkDirectory = yield* fileSystem.makeTempDirectoryScoped();
    const linked = path.join(linkDirectory, "linked");
    yield* fileSystem.symlink(directory, linked);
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
        "error: [checker-queries] src/index.ts:1: import-boundaries ModuleInternalsImported: imports src/feature/hidden.ts, inside module src/feature/, from outside it",
        "error: [checker-queries] src/shared/required.ts:1: import-boundaries ModuleInternalsImported: imports src/feature/hidden.ts, inside module src/feature/, from outside it",
        "error: [checker-queries] src/feature/hidden.ts:1: export-placement UnusedExport: export VALUE is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/feature/index.ts:1: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/shared/required.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
      ],
    });
    expect(
      yield* checkOutput({
        ...project,
        directory: linked,
        selectors: ["checker-queries"],
        paths: [[directory, "<project>"]],
      }),
    ).toEqual(output);
  }).pipe(Effect.scoped),
});

export const relativeImportsLeavingThePackageAreRefused = Task.make({
  name: "a relative or tsconfig-aliased import that resolves outside the package is ImportOutsidePackage, while installed packages and packages imported by name pass",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const outsideDirectory = yield* fileSystem.realPath(
      yield* fileSystem.makeTempDirectoryScoped(),
    );
    const outsideFile = path.join(outsideDirectory, "outside.ts");
    yield* fileSystem.writeFileString(outsideFile, VALUE);
    const project = yield* makeProject(
      {
        "src/index.ts": 'import { Effect } from "effect";\nexport const VALUE = Effect.void;\n',
        "src/shared/escape.ts": VALUE,
        "src/shared/aliased.ts": importing("@outside/outside.ts"),
      },
      "lintConfig({})",
      {
        compilerOptions: {
          ...PROJECT_FIELDS.compilerOptions,
          paths: { "@outside/*": [`${outsideDirectory}/*`] },
        },
      },
    );
    const relativeImport = path.join(project.directory, "src/shared/escape.ts");
    const specifier = path.relative(path.dirname(relativeImport), outsideFile);
    yield* fileSystem.writeFileString(relativeImport, importing(specifier));
    const output = yield* checkOutput({
      ...project,
      selectors: ["checker-queries"],
      paths: [
        [specifier, "<outside-relative>/outside.ts"],
        [outsideDirectory, "<outside>"],
      ],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] src/shared/aliased.ts:1: import-boundaries ImportOutsidePackage: imports @outside/outside.ts, which resolves to <outside>/outside.ts outside the package",
        "error: [checker-queries] src/shared/escape.ts:1: import-boundaries ImportOutsidePackage: imports <outside-relative>/outside.ts, which resolves to <outside>/outside.ts outside the package",
        "error: [checker-queries] src/index.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/shared/aliased.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
        "error: [checker-queries] src/shared/escape.ts:2: export-placement UnusedExport: export VALUE is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const aMalformedPackageJsonFailsTheCheck = Task.make({
  name: 'a nested package.json whose name is no string, such as { "name": 1 }, or that is no JSON, fails the import-boundary check with PackageManifestUnreadable at that package.json, from the listing of the package\'s files, instead of counting as unnamed',
  run: Effect.gen(function* () {
    for (const [manifest, reason] of [
      ['{ "name": 1, "sideEffects": false }\n', 'Expected string at ["name"]'],
      ["{ name: shared }\n", "Expected a valid JSON string"],
    ] as const) {
      const project = yield* makeProject(
        {
          "package.json": '{ "name": "unnamed", "type": "module", "main": "./src/index.ts" }\n',
          "src/index.ts": imports(["./n/index.ts"]),
          "src/n/index.ts": imports(["./shared/y.ts"]),
          "src/n/shared/package.json": manifest,
          "src/n/shared/y.ts": VALUE,
        },
        "lintConfig({})",
        PROJECT_FIELDS,
      );
      const output = yield* checkOutput({
        ...project,
        selectors: ["checker-queries"],
        groupDiagnosticsByTask: true,
      });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "checker-queries": "failed",
          "typescript-config": "failed",
          "lint-config": "failed",
          "start-directory": "passed",
        },
        diagnostics: [
          `error: [lint-config] src/n/shared/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: ${reason}`,
          `error: [typescript-config] src/n/shared/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: ${reason}`,
        ],
      });
    }
  }).pipe(Effect.scoped),
});
