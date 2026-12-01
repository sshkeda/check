import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject as makeProjectWith } from "../shared/checked-project.ts";

const makeProject = makeProjectWith.bind(undefined, STRICT_COMPILER_OPTIONS);

const BOUNDARIES = `lintConfig({
  src: { cannotImport: ["src/generated", "scripts/shared"] },
  "src/worker-thread": { cannotImport: ["src/main-thread", "src/generated/b.ts"] },
  "src/main-thread": { cannotImport: ["src/worker-thread", "src/shared/secret.ts"] },
})`;

const SOURCES = {
  "src/main-thread/y.ts": 'import { Z } from "../shared/z.ts";\nexport const Y = Z;\n',
  "src/main-thread/own.ts": 'import { Y } from "./y.ts";\nexport const OWN = Y;\n',
  "src/main-thread/secret-reader.ts":
    'import { SECRET } from "../shared/secret.ts";\nexport const READ = SECRET;\n',
  "src/main-thread/generated-reader.ts":
    'import { B } from "../generated/b.ts";\nexport const READ = B;\n',
  "src/shared/z.ts": "export const Z = 1;\n",
  "src/shared/secret.ts": "export const SECRET = 1;\n",
  "src/generated/a.ts": 'import { B } from "./b.ts";\nexport const A = B;\n',
  "src/generated/b.ts": "export const B = 1;\n",
  "src/worker-thread/static.ts": 'import { Y } from "../main-thread/y.ts";\nexport const X = Y;\n',
  "src/worker-thread/typed.ts":
    'import type { Y } from "../main-thread/y.ts";\nexport type Typed = typeof Y;\n',
  "src/worker-thread/named-re-export.ts": 'export { Y } from "../main-thread/y.ts";\n',
  "src/worker-thread/star-re-export.ts": 'export * from "../main-thread/own.ts";\n',
  "src/worker-thread/dynamic.ts": [
    'export const literal = () => import("../main-thread/y.ts");',
    "export const template = () => import(`../main-thread/own.ts`);",
    "export const computed = (name: string) => import(name);",
    "",
  ].join("\n"),
  "src/worker-thread/alias.ts": 'import { Y } from "@main/y.ts";\nexport const ALIASED = Y;\n',
  "src/worker-thread/directory-index.ts":
    'import { INDEXED } from "../main-thread";\nexport const FROM_INDEX = INDEXED;\n',
  "src/main-thread/index.ts": "export const INDEXED = 1;\n",
  "src/worker-thread/tool-user.ts":
    'import { TOOL } from "../../scripts/tool.ts";\nexport const USED = TOOL;\n',
  "src/worker-thread/generated-reader.ts":
    'import { B } from "../generated/b.ts";\nexport const READ = B;\n',
  "src/worker-thread/shared-user.ts":
    'import { Z } from "../shared/z.ts";\nexport const SHARED = Z;\n',
  "src/worker-thread/type-position.ts":
    'export type Positioned = typeof import("../main-thread/y.ts").Y;\n',
  "src/main-thread/linked/leaf.ts": "export const LEAF = 1;\n",
  "src/worker-thread/through-link.ts":
    'import { LEAF } from "./link/leaf.ts";\nexport const LINKED = LEAF;\n',
  "src/main-thread/settings.json": '{ "mode": 1 }\n',
  "src/worker-thread/json-user.ts":
    'import settings from "../main-thread/settings.json";\nexport const MODE = settings.mode;\n',
  "src/main-thread/side-effect.ts": "const SIDE_EFFECT = 1;\n",
  "src/worker-thread/side-effect-user.ts": 'import "../main-thread/side-effect.ts";\n',
  "src/worker-thread/missing.ts":
    'export const MISSING = import.meta.resolve("./missing-file.ts");\n',
  "scripts/tool.ts": "export const TOOL = 1;\n",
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
    paths: { "@main/*": ["./src/main-thread/*"] },
  },
} as const;

export const importsAcrossBoundariesAreRefused = Task.make({
  name: "static, type, re-exported, literal dynamic, aliased, directory-index, symlinked, JSON and side-effect script imports across a boundary are refused, unresolvable relative imports are reported, overlapping grants add up, and the built-in src-to-scripts ban is reported once",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      {
        ...SOURCES,
        "src/reader.ts":
          'import { HELPER } from "../scripts/shared/helper.ts";\nexport const READER = HELPER;\n',
        "scripts/shared/helper.ts": "export const HELPER = 1;\n",
      },
      BOUNDARIES,
      PROJECT_FIELDS,
    );
    const { directory } = project;
    yield* fileSystem.symlink(
      path.join(directory, "src/main-thread/linked"),
      path.join(directory, "src/worker-thread/link"),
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
        "error: [checker-queries] src/main-thread/generated-reader.ts:1: import-boundaries CannotImportCrossed: imports src/generated/b.ts, and src cannot import src/generated",
        "error: [checker-queries] src/main-thread/secret-reader.ts:1: import-boundaries CannotImportCrossed: imports src/shared/secret.ts, and src/main-thread cannot import src/shared/secret.ts",
        "error: [checker-queries] src/reader.ts:1: import-boundaries CannotImportCrossed: imports scripts/shared/helper.ts, and src cannot import scripts",
        "error: [checker-queries] src/worker-thread/alias.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/y.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/alias.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/directory-index.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/index.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/dynamic.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/y.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/dynamic.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/dynamic.ts:2: import-boundaries CannotImportCrossed: imports src/main-thread/own.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/dynamic.ts:2: import-boundaries ModuleInternalsImported: imports src/main-thread/own.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/generated-reader.ts:1: import-boundaries CannotImportCrossed: imports src/generated/b.ts, and src cannot import src/generated",
        "error: [checker-queries] src/worker-thread/generated-reader.ts:1: import-boundaries CannotImportCrossed: imports src/generated/b.ts, and src/worker-thread cannot import src/generated/b.ts",
        "error: [checker-queries] src/worker-thread/json-user.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/settings.json, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/json-user.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/settings.json, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/named-re-export.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/y.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/named-re-export.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/side-effect-user.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/side-effect.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/side-effect-user.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/side-effect.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/star-re-export.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/own.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/star-re-export.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/own.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/static.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/y.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/static.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/through-link.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/linked/leaf.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/through-link.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/linked/leaf.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/tool-user.ts:1: import-boundaries CannotImportCrossed: imports scripts/tool.ts, and src cannot import scripts",
        "error: [checker-queries] src/worker-thread/type-position.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/y.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/type-position.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/typed.ts:1: import-boundaries CannotImportCrossed: imports src/main-thread/y.ts, and src/worker-thread cannot import src/main-thread",
        "error: [checker-queries] src/worker-thread/typed.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/missing.ts:1: import-boundaries ImportResolvesToNoFile: imports ./missing-file.ts, which resolves to no file",
        "error: [checker-queries] scripts/shared/helper.ts:1: export-placement UnusedExport: export HELPER is used only by unreached code, such as src/reader.ts",
        "error: [checker-queries] src/generated/a.ts:2: export-placement UnusedExport: export A is used by nothing",
        "error: [checker-queries] src/generated/b.ts:1: export-placement UnusedExport: export B is used only by unreached code, such as src/generated/a.ts",
        "error: [checker-queries] src/main-thread/generated-reader.ts:2: export-placement UnusedExport: export READ is used by nothing",
        "error: [checker-queries] src/main-thread/index.ts:1: export-placement UnusedExport: export INDEXED is used only by unreached code, such as src/worker-thread/directory-index.ts",
        "error: [checker-queries] src/main-thread/linked/leaf.ts:1: export-placement UnusedExport: export LEAF is used only by unreached code, such as src/worker-thread/through-link.ts",
        "error: [checker-queries] src/main-thread/own.ts:2: export-placement UnusedExport: export OWN is used only by unreached code, such as src/worker-thread/dynamic.ts",
        "error: [checker-queries] src/main-thread/secret-reader.ts:2: export-placement UnusedExport: export READ is used by nothing",
        "error: [checker-queries] src/main-thread/y.ts:2: export-placement UnusedExport: export Y is used only by unreached code, such as src/main-thread/own.ts",
        "error: [checker-queries] src/reader.ts:2: export-placement UnusedExport: export READER is used by nothing",
        "error: [checker-queries] src/shared/secret.ts:1: export-placement UnusedExport: export SECRET is used only by unreached code, such as src/main-thread/secret-reader.ts",
        "error: [checker-queries] src/shared/z.ts:1: export-placement UnusedExport: export Z is used only by unreached code, such as src/main-thread/y.ts",
        "error: [checker-queries] src/worker-thread/alias.ts:2: export-placement UnusedExport: export ALIASED is used by nothing",
        "error: [checker-queries] src/worker-thread/directory-index.ts:2: export-placement UnusedExport: export FROM_INDEX is used by nothing",
        "error: [checker-queries] src/worker-thread/dynamic.ts:1: export-placement UnusedExport: export literal is used by nothing",
        "error: [checker-queries] src/worker-thread/dynamic.ts:2: export-placement UnusedExport: export template is used by nothing",
        "error: [checker-queries] src/worker-thread/dynamic.ts:3: export-placement UnusedExport: export computed is used by nothing",
        "error: [checker-queries] src/worker-thread/generated-reader.ts:2: export-placement UnusedExport: export READ is used by nothing",
        "error: [checker-queries] src/worker-thread/json-user.ts:2: export-placement UnusedExport: export MODE is used by nothing",
        "error: [checker-queries] src/worker-thread/missing.ts:1: export-placement UnusedExport: export MISSING is used by nothing",
        "error: [checker-queries] src/worker-thread/named-re-export.ts:1: export-placement UnusedExport: export Y is used by nothing",
        "error: [checker-queries] src/worker-thread/shared-user.ts:2: export-placement UnusedExport: export SHARED is used by nothing",
        "error: [checker-queries] src/worker-thread/static.ts:2: export-placement UnusedExport: export X is used by nothing",
        "error: [checker-queries] src/worker-thread/through-link.ts:2: export-placement UnusedExport: export LINKED is used by nothing",
        "error: [checker-queries] src/worker-thread/tool-user.ts:2: export-placement UnusedExport: export USED is used by nothing",
        "error: [checker-queries] src/worker-thread/type-position.ts:1: export-placement UnusedExport: export Positioned is used by nothing",
        "error: [checker-queries] src/worker-thread/typed.ts:2: export-placement UnusedExport: export Typed is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const projectsWithoutBoundariesPass = Task.make({
  name: "apart from the built-in module and internal-directory rules and the built-in ban on src/ importing scripts/, a config without cannotImport reports only unresolvable relative imports, and imports that stay inside their own banned directory pass",
  run: Effect.gen(function* () {
    const project = yield* makeProject(SOURCES, "lintConfig({})", PROJECT_FIELDS);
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
        "error: [checker-queries] src/worker-thread/alias.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/dynamic.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/dynamic.ts:2: import-boundaries ModuleInternalsImported: imports src/main-thread/own.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/json-user.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/settings.json, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/named-re-export.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/side-effect-user.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/side-effect.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/star-re-export.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/own.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/static.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/tool-user.ts:1: import-boundaries CannotImportCrossed: imports scripts/tool.ts, and src cannot import scripts",
        "error: [checker-queries] src/worker-thread/type-position.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/typed.ts:1: import-boundaries ModuleInternalsImported: imports src/main-thread/y.ts, inside module src/main-thread/, from outside it",
        "error: [checker-queries] src/worker-thread/missing.ts:1: import-boundaries ImportResolvesToNoFile: imports ./missing-file.ts, which resolves to no file",
        "error: [checker-queries] src/generated/a.ts:2: export-placement UnusedExport: export A is used by nothing",
        "error: [checker-queries] src/generated/b.ts:1: export-placement UnusedExport: export B is used only by unreached code, such as src/generated/a.ts",
        "error: [checker-queries] src/main-thread/generated-reader.ts:2: export-placement UnusedExport: export READ is used by nothing",
        "error: [checker-queries] src/main-thread/index.ts:1: export-placement UnusedExport: export INDEXED is used only by unreached code, such as src/worker-thread/directory-index.ts",
        "error: [checker-queries] src/main-thread/linked/leaf.ts:1: export-placement UnusedExport: export LEAF is used by nothing",
        "error: [checker-queries] src/main-thread/own.ts:2: export-placement UnusedExport: export OWN is used only by unreached code, such as src/worker-thread/dynamic.ts",
        "error: [checker-queries] src/main-thread/secret-reader.ts:2: export-placement UnusedExport: export READ is used by nothing",
        "error: [checker-queries] src/main-thread/y.ts:2: export-placement UnusedExport: export Y is used only by unreached code, such as src/main-thread/own.ts",
        "error: [checker-queries] src/shared/secret.ts:1: export-placement UnusedExport: export SECRET is used only by unreached code, such as src/main-thread/secret-reader.ts",
        "error: [checker-queries] src/shared/z.ts:1: export-placement UnusedExport: export Z is used only by unreached code, such as src/main-thread/y.ts",
        "error: [checker-queries] src/worker-thread/alias.ts:2: export-placement UnusedExport: export ALIASED is used by nothing",
        "error: [checker-queries] src/worker-thread/directory-index.ts:2: export-placement UnusedExport: export FROM_INDEX is used by nothing",
        "error: [checker-queries] src/worker-thread/dynamic.ts:1: export-placement UnusedExport: export literal is used by nothing",
        "error: [checker-queries] src/worker-thread/dynamic.ts:2: export-placement UnusedExport: export template is used by nothing",
        "error: [checker-queries] src/worker-thread/dynamic.ts:3: export-placement UnusedExport: export computed is used by nothing",
        "error: [checker-queries] src/worker-thread/generated-reader.ts:2: export-placement UnusedExport: export READ is used by nothing",
        "error: [checker-queries] src/worker-thread/json-user.ts:2: export-placement UnusedExport: export MODE is used by nothing",
        "error: [checker-queries] src/worker-thread/missing.ts:1: export-placement UnusedExport: export MISSING is used by nothing",
        "error: [checker-queries] src/worker-thread/named-re-export.ts:1: export-placement UnusedExport: export Y is used by nothing",
        "error: [checker-queries] src/worker-thread/shared-user.ts:2: export-placement UnusedExport: export SHARED is used by nothing",
        "error: [checker-queries] src/worker-thread/static.ts:2: export-placement UnusedExport: export X is used by nothing",
        "error: [checker-queries] src/worker-thread/through-link.ts:2: export-placement UnusedExport: export LINKED is used by nothing",
        "error: [checker-queries] src/worker-thread/tool-user.ts:2: export-placement UnusedExport: export USED is used by nothing",
        "error: [checker-queries] src/worker-thread/type-position.ts:1: export-placement UnusedExport: export Positioned is used by nothing",
        "error: [checker-queries] src/worker-thread/typed.ts:2: export-placement UnusedExport: export Typed is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const sourceImportsOfDevOnlyPackagesAreRefused = Task.make({
  name: "a src/ file importing a package that package.json lists only in devDependencies is refused, while peer, optional and runtime dependencies and imports from scripts/ pass; npm aliases use their manifest keys",
  run: Effect.gen(function* () {
    const project = yield* makeProject({
      "package.json": {
        name: "checked",
        type: "module",
        dependencies: { "oxc-parser": "0.153.0", "runtime-alias": "npm:actual-lib@1.0.0" },
        devDependencies: {
          "@sshkeda/task": "0.26.0",
          "@tools/dev-alias": "npm:actual-lib@1.0.0",
          "actual-lib": "1.0.0",
          "isolated-dev": "npm:only-lib@1.0.0",
          "@types/bun": "1.4.3",
          effect: "4.0.5",
          typescript: "7.0.2",
        },
        peerDependencies: { effect: "^4.0.5" },
        optionalDependencies: { typescript: "7.0.2" },
        imports: { "#task": "@sshkeda/task" },
      },
      "src/runner.ts": 'import { Task } from "@sshkeda/task";\nexport const RUN = Task.exec;\n',
      "src/errors.ts": 'export type Reported = typeof import("@sshkeda/task/errors");\n',
      "src/lazy.ts": 'export const load = () => import("@sshkeda/task");\n',
      "src/resolved.ts": 'export const RESOLVED = import.meta.resolve("@sshkeda/task");\n',
      "src/aliased.ts": 'import { task } from "#task";\nexport const ALIASED = task;\n',
      "src/peer.ts": 'import { Effect } from "effect";\nexport const PEER = Effect.void;\n',
      "src/optional.ts": 'import ts from "typescript";\nexport const OPTIONAL = ts;\n',
      "src/runtime.ts":
        'import { parseSync } from "oxc-parser";\nexport const PARSE = parseSync;\n',
      "src/bun.ts": 'import { file } from "bun";\nexport const FILE = file;\n',
      "scripts/tool.ts": 'import { Task } from "@sshkeda/task";\nexport const TOOL = Task.exec;\n',
      "tests/runs.ts": 'import { Task } from "@sshkeda/task";\nexport const RUNS = Task.make;\n',
      ...Object.fromEntries(
        [
          ["runtime-alias", "actual-lib"],
          ["@tools/dev-alias", "actual-lib"],
          ["isolated-dev", "only-lib"],
        ].flatMap(([name, installedName]) => [
          [
            `node_modules/${name}/package.json`,
            `{ "name": "${installedName}", "type": "module", "exports": { ".": "./index.ts", "./extra": "./index.ts" } }`,
          ],
          [`node_modules/${name}/index.ts`, "export const VALUE = 1;\n"],
        ]),
      ),
      "src/runtime-alias.ts":
        'import { VALUE } from "runtime-alias";\nexport const RUNTIME = VALUE;\n',
      "src/isolated.ts": 'import { VALUE } from "isolated-dev";\nexport const ISOLATED = VALUE;\n',
      "src/development.ts":
        'import { VALUE } from "@tools/dev-alias";\nexport const DEVELOPMENT = VALUE;\n',
      "src/subpath.ts":
        'import { VALUE } from "@tools/dev-alias/extra";\nexport const SUBPATH = VALUE;\n',
      "scripts/alias-tool.ts":
        'import { VALUE } from "@tools/dev-alias";\nexport const TOOL = VALUE;\n',
    });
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
        "error: [checker-queries] src/aliased.ts:1: import-boundaries DevDependencyImported: imports #task, but package.json lists @sshkeda/task only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/development.ts:1: import-boundaries DevDependencyImported: imports @tools/dev-alias, but package.json lists @tools/dev-alias only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/errors.ts:1: import-boundaries DevDependencyImported: imports @sshkeda/task/errors, but package.json lists @sshkeda/task only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/isolated.ts:1: import-boundaries DevDependencyImported: imports isolated-dev, but package.json lists isolated-dev only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/lazy.ts:1: import-boundaries DevDependencyImported: imports @sshkeda/task, but package.json lists @sshkeda/task only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/resolved.ts:1: import-boundaries DevDependencyImported: imports @sshkeda/task, but package.json lists @sshkeda/task only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/runner.ts:1: import-boundaries DevDependencyImported: imports @sshkeda/task, but package.json lists @sshkeda/task only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] src/subpath.ts:1: import-boundaries DevDependencyImported: imports @tools/dev-alias/extra, but package.json lists @tools/dev-alias only in devDependencies, and src cannot import a dev dependency",
        "error: [checker-queries] tests/runs.ts: export-placement TestNotRun: is a test that no file directly in scripts/ reaches through its imports",
        "error: [checker-queries] src/aliased.ts:2: export-placement UnusedExport: export ALIASED is used by nothing",
        "error: [checker-queries] src/bun.ts:2: export-placement UnusedExport: export FILE is used by nothing",
        "error: [checker-queries] src/development.ts:2: export-placement UnusedExport: export DEVELOPMENT is used by nothing",
        "error: [checker-queries] src/errors.ts:1: export-placement UnusedExport: export Reported is used by nothing",
        "error: [checker-queries] src/isolated.ts:2: export-placement UnusedExport: export ISOLATED is used by nothing",
        "error: [checker-queries] src/lazy.ts:1: export-placement UnusedExport: export load is used by nothing",
        "error: [checker-queries] src/optional.ts:2: export-placement UnusedExport: export OPTIONAL is used by nothing",
        "error: [checker-queries] src/peer.ts:2: export-placement UnusedExport: export PEER is used by nothing",
        "error: [checker-queries] src/resolved.ts:1: export-placement UnusedExport: export RESOLVED is used by nothing",
        "error: [checker-queries] src/runner.ts:2: export-placement UnusedExport: export RUN is used by nothing",
        "error: [checker-queries] src/runtime-alias.ts:2: export-placement UnusedExport: export RUNTIME is used by nothing",
        "error: [checker-queries] src/runtime.ts:2: export-placement UnusedExport: export PARSE is used by nothing",
        "error: [checker-queries] src/subpath.ts:2: export-placement UnusedExport: export SUBPATH is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const localModulesNamedLikeDevOnlyPackagesPass = Task.make({
  name: "a src/ file importing a name that package.json lists only in devDependencies passes when tsconfig paths resolve that name to a file in the package, and imports within a banned directory pass",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      {
        "package.json": {
          name: "checked",
          type: "module",
          devDependencies: { "@sshkeda/task": "0.26.0" },
          exports: { ".": "./src/index.ts", "./generated": "./src/generated/index.ts" },
        },
        "src/index.ts": [
          'import { RUN } from "./internal/runner.ts";',
          "export const ENTRY = [RUN];",
        ].join("\n"),
        "src/internal/task.ts": "export const Task = { make: 1 };\n",
        "src/generated/index.ts": 'import { B } from "./internal/b.ts";\nexport const A = B;\n',
        "src/generated/internal/b.ts": "export const B = 1;\n",
        "src/internal/runner.ts":
          'import { Task } from "@sshkeda/task";\nexport const RUN = Task.make;\n',
      },
      'lintConfig({ src: { cannotImport: ["src/generated"] } })',
      {
        compilerOptions: {
          ...PROJECT_FIELDS.compilerOptions,
          paths: { "@sshkeda/task": ["./src/internal/task.ts"] },
        },
      },
    );
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    expect(output).toEqual({
      status: 0,
      tasks: {
        "checker-queries": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [],
    });
  }).pipe(Effect.scoped),
});
