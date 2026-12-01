import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const MISUSES = [
  'import { createRequire } from "node:module";',
  'import { fileURLToPath } from "node:url";',
  'import path from "node:path";',
  "const base = import.meta.url;",
  "export const file = fileURLToPath(import.meta.url);",
  "export const load = createRequire(import.meta.url);",
  "export const computed = (name: string) => new URL(name, import.meta.url);",
  'export const nested = new URL("./worker.ts", new URL("..", import.meta.url));',
  'export const onDirectory = new URL("./worker.ts", import.meta.dir);',
  `export const printed = \`\${import.meta.url}\`;`,
  `export const templated = \`\${import.meta.dir}/worker.ts\`;`,
  'export const added = import.meta.dirname + "/worker.ts";',
  "export const joined = path.dirname(fileURLToPath(import.meta.url));",
  "export const kept = { base };",
  'import.meta["dirname"];',
  'path.resolve(import.meta.filename, "./worker.ts");',
  'path.normalize(import.meta.path + "/worker.ts");',
  "import.meta.resolve(String(base));",
  "",
].join("\n");

const INLINE_USES = [
  'import { fileURLToPath } from "node:url";',
  'export const worker = new URL("./worker.ts", import.meta.url);',
  "export const templated = new URL(`./worker.ts`, import.meta.url);",
  'export const directory = fileURLToPath(new URL("..", import.meta.url));',
  'export const started = new Worker(new URL("./worker.ts", import.meta.url).href);',
  'export const api = new URL("/api", "https://example.com");',
  'export const relative = (page: URL) => new URL("./next", page);',
  'export const here = [import.meta.path, import.meta.filename, import.meta.resolve("./worker.ts")];',
  "",
].join("\n");

export const modulePathConstructionUsesDeclarationEvidence = Task.make({
  name: "module filename reads require real path construction to be rejected",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/paths.ts": `import { Effect, Path } from "effect";
import nodePath from "node:path";
import { resolve as build } from "node:path";

export const explicit = build(import.meta["filename"], "worker.ts");
const ownFile = import.meta.path;
export const relative = Effect.gen(function* () { const path = yield* Path.Path; return path.join(ownFile, "worker.ts"); });
export const fake = (nodePath: { resolve: (input: string) => string }) => nodePath.resolve(import.meta.filename);
export const keep = { filename: import.meta.filename, path: import.meta.path };
export const directory = nodePath.dirname(import.meta.path);
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("ModulePathFromFile:"))).toEqual([
      "error: [checker-queries] src/paths.ts:5: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
      "error: [checker-queries] src/paths.ts:7: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
      "error: [checker-queries] src/paths.ts:10: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
    ]);
  }),
});

const importBoundaryDiagnostics = (diagnostics: readonly string[]) =>
  diagnostics.filter((line) => line.includes("] src/") && line.includes(" import-boundaries "));

export const urlConstructorsResolveByDeclaration = Task.make({
  name: "the module URL rules treat new URL as the URL constructor only when URL resolves to it",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/worker.ts": "export const WORKER = 1;\n",
        "src/own-url.ts": `class URL {
  public constructor(public readonly href: string) {}
}
export const self = new URL(import.meta.filename);
export const passed = new URL("./worker.ts", import.meta.url);
`,
        "src/node-url.ts": `import { URL } from "node:url";
export const fromFile = new URL(import.meta.filename);
export const inline = new URL("./worker.ts", import.meta.url);
`,
        "src/global-url.ts": "export const fromFile = new URL(import.meta.path);\n",
        "src/global-url-named.ts":
          "export const Constructor = URL;\nexport const fromFile = new URL(import.meta.path);\n",
        "src/dependency-url.ts": `import { URL } from "url-lookalike";
export const self = new URL(import.meta.filename);
export const passed = new URL("./worker.ts", import.meta.url);
`,
        "node_modules/url-lookalike/package.json": { name: "url-lookalike", types: "index.d.ts" },
        "node_modules/url-lookalike/index.d.ts":
          "export declare class URL {\n  constructor(href: string, base?: string);\n  readonly href: string;\n}\n",
      },
    });
    expect(importBoundaryDiagnostics(diagnostics)).toEqual([
      "error: [checker-queries] src/dependency-url.ts:3: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to URL",
      'error: [checker-queries] src/global-url-named.ts:2: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task. Write the URL inline as new URL("global-url-named.ts", import.meta.url).',
      'error: [checker-queries] src/global-url.ts:1: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task. Write the URL inline as new URL("global-url.ts", import.meta.url).',
      'error: [checker-queries] src/node-url.ts:2: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task. Write the URL inline as new URL("node-url.ts", import.meta.url).',
      "error: [checker-queries] src/own-url.ts:5: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to URL",
    ]);
  }),
});

export const importMetaAliasesResolveByDeclaration = Task.make({
  name: "module path rules follow import.meta through aliases and destructured bindings, but not through shadowing names",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/worker.ts": "export const WORKER = 1;\n",
        "src/aliases.ts": `import nodePath from "node:path";
const { filename, path: ownPath } = import.meta;
const metadata = import.meta;
const { resolve } = import.meta;
const { url: ownUrl } = import.meta;
export const templated = nodePath.normalize(\`\${filename}/../worker.ts\`);
export const added = nodePath.normalize(ownPath + "/../worker.ts");
export const joined = nodePath.join(filename, "worker.ts");
export const fromFile = new URL(metadata.filename);
export const resolvedThroughAlias = (specifier: string) => metadata.resolve(specifier);
export const resolvedThroughBinding = (specifier: string) => resolve(specifier);
export const directory = metadata.dir;
export const base = new URL("./worker.ts", metadata.url);
export const main = filename;
export const self = [ownPath, ownUrl, metadata.path, metadata.resolve("./worker.ts")];
export const shadowed = (filename: string, metadata: { filename: string }) => \`\${filename}/\${metadata.filename}\`;
const { resolve: resolveFromAlias } = metadata;
const second = metadata;
const { filename: secondName } = second;
export const resolvedThroughAliasBinding = (specifier: string) => resolveFromAlias(specifier);
export const resolvedThroughSecondAlias = (specifier: string) => second.resolve(specifier);
export const secondPath = nodePath.normalize(\`\${secondName}/../worker.ts\`);
export const directory2 = second.dir;
export const absentDirect = import.meta.resolve("./absent-direct.ts");
export const absentThroughAlias = metadata.resolve("./absent-alias.ts");
export const absentThroughSecondAlias = second.resolve("./absent-second.ts");
export const absentThroughBinding = resolveFromAlias("./absent-binding.ts");
`,
      },
    });
    expect(importBoundaryDiagnostics(diagnostics)).toEqual([
      "error: [checker-queries] src/aliases.ts:5: import-boundaries ModuleUrlNotInline: stores import.meta.url in a variable",
      'error: [checker-queries] src/aliases.ts:13: import-boundaries ModuleUrlNotInline: uses import.meta.url outside new URL("…", import.meta.url)',
      "error: [checker-queries] src/aliases.ts:12: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
      "error: [checker-queries] src/aliases.ts:23: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
      "error: [checker-queries] src/aliases.ts:6: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
      "error: [checker-queries] src/aliases.ts:7: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
      "error: [checker-queries] src/aliases.ts:8: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
      "error: [checker-queries] src/aliases.ts:9: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
      "error: [checker-queries] src/aliases.ts:22: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
      "error: [checker-queries] src/aliases.ts:10: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
      "error: [checker-queries] src/aliases.ts:11: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
      "error: [checker-queries] src/aliases.ts:20: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
      "error: [checker-queries] src/aliases.ts:21: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
      "error: [checker-queries] src/aliases.ts:24: import-boundaries ImportResolvesToNoFile: imports ./absent-direct.ts, which resolves to no file",
      "error: [checker-queries] src/aliases.ts:25: import-boundaries ImportResolvesToNoFile: imports ./absent-alias.ts, which resolves to no file",
      "error: [checker-queries] src/aliases.ts:26: import-boundaries ImportResolvesToNoFile: imports ./absent-second.ts, which resolves to no file",
      "error: [checker-queries] src/aliases.ts:27: import-boundaries ImportResolvesToNoFile: imports ./absent-binding.ts, which resolves to no file",
    ]);
  }),
});

export const moduleUrlsAreWrittenInline = Task.make({
  name: "Check requires literal inline module URLs in source, scripts, tests and test helpers",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/worker.ts": "export const WORKER = 1;\n",
        "src/misuses.ts": MISUSES,
        "scripts/build.ts": MISUSES,
        "tests/misuses.ts": MISUSES,
        "tests/shared/misuses.ts": MISUSES,
        "src/inline.ts": INLINE_USES,
        "tests/inline.ts": INLINE_USES,
        "tests/worker.ts": "export const WORKER = 1;\n",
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
        "error: [checker-queries] scripts/build.ts:4: import-boundaries ModuleUrlNotInline: stores import.meta.url in a variable",
        "error: [checker-queries] scripts/build.ts:5: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] scripts/build.ts:6: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to createRequire",
        "error: [checker-queries] scripts/build.ts:7: import-boundaries ModuleUrlNotInline: builds a module URL from a computed path",
        'error: [checker-queries] scripts/build.ts:10: import-boundaries ModuleUrlNotInline: uses import.meta.url outside new URL("…", import.meta.url)',
        "error: [checker-queries] scripts/build.ts:13: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] scripts/build.ts:8: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "error: [checker-queries] scripts/build.ts:9: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] scripts/build.ts:11: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] scripts/build.ts:12: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] scripts/build.ts:15: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] scripts/build.ts:16: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "error: [checker-queries] scripts/build.ts:17: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "error: [checker-queries] scripts/build.ts:18: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
        "error: [checker-queries] src/misuses.ts:4: import-boundaries ModuleUrlNotInline: stores import.meta.url in a variable",
        "error: [checker-queries] src/misuses.ts:5: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] src/misuses.ts:6: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to createRequire",
        "error: [checker-queries] src/misuses.ts:7: import-boundaries ModuleUrlNotInline: builds a module URL from a computed path",
        'error: [checker-queries] src/misuses.ts:10: import-boundaries ModuleUrlNotInline: uses import.meta.url outside new URL("…", import.meta.url)',
        "error: [checker-queries] src/misuses.ts:13: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] src/misuses.ts:8: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "error: [checker-queries] src/misuses.ts:9: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] src/misuses.ts:11: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] src/misuses.ts:12: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] src/misuses.ts:15: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] src/misuses.ts:16: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "error: [checker-queries] src/misuses.ts:17: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "error: [checker-queries] src/misuses.ts:18: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
        "error: [checker-queries] tests/misuses.ts:4: import-boundaries ModuleUrlNotInline: stores import.meta.url in a variable",
        "error: [checker-queries] tests/misuses.ts:5: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] tests/misuses.ts:6: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to createRequire",
        "error: [checker-queries] tests/misuses.ts:7: import-boundaries ModuleUrlNotInline: builds a module URL from a computed path",
        'error: [checker-queries] tests/misuses.ts:10: import-boundaries ModuleUrlNotInline: uses import.meta.url outside new URL("…", import.meta.url)',
        "error: [checker-queries] tests/misuses.ts:13: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] tests/misuses.ts:8: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "error: [checker-queries] tests/misuses.ts:9: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] tests/misuses.ts:11: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] tests/misuses.ts:12: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] tests/misuses.ts:15: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] tests/misuses.ts:16: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "error: [checker-queries] tests/misuses.ts:17: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "error: [checker-queries] tests/misuses.ts:18: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
        "error: [checker-queries] tests/shared/misuses.ts:4: import-boundaries ModuleUrlNotInline: stores import.meta.url in a variable",
        "error: [checker-queries] tests/shared/misuses.ts:5: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] tests/shared/misuses.ts:6: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to createRequire",
        "error: [checker-queries] tests/shared/misuses.ts:7: import-boundaries ModuleUrlNotInline: builds a module URL from a computed path",
        'error: [checker-queries] tests/shared/misuses.ts:10: import-boundaries ModuleUrlNotInline: uses import.meta.url outside new URL("…", import.meta.url)',
        "error: [checker-queries] tests/shared/misuses.ts:13: import-boundaries ModuleUrlPassedToFunction: passes import.meta.url to fileURLToPath",
        "error: [checker-queries] tests/shared/misuses.ts:8: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "error: [checker-queries] tests/shared/misuses.ts:9: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] tests/shared/misuses.ts:11: import-boundaries ModuleDirectoryRead: reads import.meta.dir, which hides module paths from Task",
        "error: [checker-queries] tests/shared/misuses.ts:12: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] tests/shared/misuses.ts:15: import-boundaries ModuleDirectoryRead: reads import.meta.dirname, which hides module paths from Task",
        "error: [checker-queries] tests/shared/misuses.ts:16: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "error: [checker-queries] tests/shared/misuses.ts:17: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "error: [checker-queries] tests/shared/misuses.ts:18: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
        "error: [checker-queries] tests/inline.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] tests/misuses.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] tests/shared/misuses.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] tests/worker.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] src/inline.ts:2: export-placement UnusedExport: export worker is used by nothing",
        "error: [checker-queries] src/inline.ts:3: export-placement UnusedExport: export templated is used by nothing",
        "error: [checker-queries] src/inline.ts:4: export-placement UnusedExport: export directory is used by nothing",
        "error: [checker-queries] src/inline.ts:5: export-placement UnusedExport: export started is used by nothing",
        "error: [checker-queries] src/inline.ts:6: export-placement UnusedExport: export api is used by nothing",
        "error: [checker-queries] src/inline.ts:7: export-placement UnusedExport: export relative is used by nothing",
        "error: [checker-queries] src/inline.ts:8: export-placement UnusedExport: export here is used by nothing",
        "error: [checker-queries] src/misuses.ts:5: export-placement UnusedExport: export file is used by nothing",
        "error: [checker-queries] src/misuses.ts:6: export-placement UnusedExport: export load is used by nothing",
        "error: [checker-queries] src/misuses.ts:7: export-placement UnusedExport: export computed is used by nothing",
        "error: [checker-queries] src/misuses.ts:8: export-placement UnusedExport: export nested is used by nothing",
        "error: [checker-queries] src/misuses.ts:9: export-placement UnusedExport: export onDirectory is used by nothing",
        "error: [checker-queries] src/misuses.ts:10: export-placement UnusedExport: export printed is used by nothing",
        "error: [checker-queries] src/misuses.ts:11: export-placement UnusedExport: export templated is used by nothing",
        "error: [checker-queries] src/misuses.ts:12: export-placement UnusedExport: export added is used by nothing",
        "error: [checker-queries] src/misuses.ts:13: export-placement UnusedExport: export joined is used by nothing",
        "error: [checker-queries] src/misuses.ts:14: export-placement UnusedExport: export kept is used by nothing",
        "error: [checker-queries] src/worker.ts:1: export-placement UnusedExport: export WORKER is used only by unreached code, such as src/inline.ts",
      ],
    });
  }),
});

export const namesTheModuleFileOnlyWhenTheRuleKnowsIt = Task.make({
  name: "the module path message gives new URL with the file's own name only when import.meta.path or import.meta.filename is the whole module path, and gives no code when other text or a path function builds the path",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/internal/work.ts": `import nodePath from "node:path";
export const work = () => import(\`\${import.meta.path}\`);
export const own = new URL(import.meta.filename);
export const sibling = nodePath.normalize(\`\${import.meta.path}/../worker.ts\`);
export const joined = nodePath.normalize(import.meta.path + ".map");
export const resolved = nodePath.resolve(import.meta.path, "worker.ts");
`,
      },
    });
    const fact = "which hides it from Task";
    expect(diagnostics.filter((line) => line.includes("ModulePathFromFile:")).toSorted()).toEqual(
      [
        `2: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, ${fact}. Write the URL inline as new URL("work.ts", import.meta.url).`,
        `3: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, ${fact}. Write the URL inline as new URL("work.ts", import.meta.url).`,
        `4: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, ${fact}`,
        `5: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, ${fact}`,
        `6: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, ${fact}`,
      ].map((line) => `error: [checker-queries] src/internal/work.ts:${line}`),
    );
  }),
});

export const reportsAModuleFilePathOnlyWhereItIsUsedAsAPath = Task.make({
  name: "module path rules report a value built from import.meta.path or import.meta.filename only when TypeScript shows it reaches an import, a URL, a path function or a file or worker API, and not a log message or a label",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/internal/load.ts": `import { readFileSync } from "node:fs";
import { Worker } from "node:worker_threads";
export const describeLoad = (count: number) => \`Loaded \${count} records in \${import.meta.filename}\`;
export const label = import.meta.path + " (main)";
export const loadSibling = () => import(\`\${import.meta.path}/../sibling.ts\`);
export const readMap = () => readFileSync(import.meta.path + ".map");
const dataFile = \`\${import.meta.filename}/../data.json\`;
export const readData = () => readFileSync(dataFile);
export const startWorker = () => new Worker(\`\${import.meta.path}/../worker.ts\`);
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("ModulePathFromFile:")).toSorted()).toEqual(
      [
        "5: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "6: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "7: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "9: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
      ].map((line) => `error: [checker-queries] src/internal/load.ts:${line}`),
    );
  }),
});

export const onlyPathParametersArePathUses = Task.make({
  name: "module path rules count an argument of a file-system function as a path only when its parameter is declared as a path, so text written to a file is not a module path",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/internal/log.ts": `import { appendFileSync, writeFileSync } from "node:fs";
import type { FileHandle } from "node:fs/promises";
import nodePath from "node:path";
export const record = (handle: FileHandle) => handle.writeFile(\`Loaded records in \${import.meta.filename}\\n\`);
export const append = (logFile: string) => appendFileSync(logFile, \`Loaded \${import.meta.path}\\n\`);
export const writeSidecar = () => writeFileSync(\`\${import.meta.path}.map\`, "{}");
export const sibling = () => nodePath.join(import.meta.path, "..", "data.json");
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("ModulePathFromFile:")).toSorted()).toEqual(
      [
        "6: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
        "7: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
      ].map((line) => `error: [checker-queries] src/internal/log.ts:${line}`),
    );
  }),
});

export const effectFileSystemAndBunResolveArePathUses = Task.make({
  name: "module path rules count a path passed to Effect's FileSystem or to Bun.resolve and Bun.resolveSync as a path use",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/internal/sidecar.ts": `import { Effect, FileSystem } from "effect";
export const readMap = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  return yield* fileSystem.readFileString(\`\${import.meta.filename}.map\`);
});
export const resolveSelf = () => Bun.resolve(\`file://\${import.meta.filename}\`, ".");
export const resolveNow = () => Bun.resolveSync(\`\${import.meta.path}/../work.ts\`, ".");
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("ModulePathFromFile:")).toSorted()).toEqual(
      [
        "4: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "6: import-boundaries ModulePathFromFile: builds a module path from import.meta.filename, which hides it from Task",
        "7: import-boundaries ModulePathFromFile: builds a module path from import.meta.path, which hides it from Task",
      ].map((line) => `error: [checker-queries] src/internal/sidecar.ts:${line}`),
    );
  }),
});

export const allowsAPackageDirectoryUrl = Task.make({
  name: "the module URL rules allow a directory URL built on import.meta.resolve of a literal specifier and still report a module path built on it",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/internal/directories.ts": `export const packageDirectory = new URL(".", import.meta.resolve("effect")).pathname;
export const slashedDirectory = new URL("./", import.meta.resolve("effect")).pathname;
export const parentDirectory = new URL("../", import.meta.resolve("effect")).pathname;
export const templatedDirectory = new URL(\`.\`, import.meta.resolve(\`effect\`)).pathname;
export const packageModule = new URL("./index.js", import.meta.resolve("effect")).pathname;
export const parentModule = new URL("..", import.meta.resolve("effect")).pathname;
export const computedDirectory = (specifier: string) => new URL(".", import.meta.resolve(specifier));
export const computedPath = (name: string) => new URL(\`\${name}/\`, import.meta.resolve("effect"));
export const nestedDirectory = new URL("./", new URL("..", import.meta.url));
export const resolvedPart = new URL(".", \`\${import.meta.resolve("effect")}/\`);
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("import-boundaries")).toSorted()).toEqual(
      [
        "10: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "5: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "6: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "7: import-boundaries ComputedModuleResolution: passes a computed specifier to import.meta.resolve, which hides the module path from Task",
        "7: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "8: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
        "9: import-boundaries ModuleUrlNotInline: builds a module URL on a base other than import.meta.url itself",
      ].map((line) => `error: [checker-queries] src/internal/directories.ts:${line}`),
    );
  }),
});
