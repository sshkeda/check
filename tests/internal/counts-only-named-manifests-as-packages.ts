import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const BUN_LOCK = '{ "lockfileVersion": 1, "workspaces": { "": {} }, "packages": {} }\n';

const UNNAMED_MANIFEST = '{ "type": "module" }\n';

const NAMED_MANIFEST = '{ "name": "chat", "type": "module" }\n';

const LOOSE_TSCONFIG = '{ "compilerOptions": { "strict": false } }\n';

const ROOT_INDEX = "export const ROOT = 1;\n";

const LOOSE_OPTIONS = [
  "strict resolves to false",
  "noUncheckedIndexedAccess resolves to false",
  "exactOptionalPropertyTypes resolves to false",
  "allowImportingTsExtensions resolves to false",
  "noImplicitReturns resolves to false",
  "noUnusedLocals resolves to false",
  "noUnusedParameters resolves to false",
  "noPropertyAccessFromIndexSignature resolves to false",
  "noImplicitOverride resolves to false",
  "noFallthroughCasesInSwitch resolves to false",
  "allowUnreachableCode is unset",
  "allowUnusedLabels is unset",
  "noEmit is unset",
] as const;

const otherPackageFiles = (manifest: string) => ({
  "src/index.ts": ROOT_INDEX,
  "src/internal/other/package.json": manifest,
  "src/internal/other/bun.lock": BUN_LOCK,
  "src/internal/other/value.ts": "export const VALUE = 1;\n",
});

const exampleFiles = (manifest: string) => ({
  "src/index.ts": ROOT_INDEX,
  "examples/chat/package.json": manifest,
  "examples/chat/bun.lock": BUN_LOCK,
  "examples/chat/tsconfig.json": LOOSE_TSCONFIG,
  "examples/chat/src/server.ts": 'export const WRONG: number = "wrong";\n',
});

const benchFiles = (manifest: string) => ({
  "oxlint.config.ts":
    'import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({ "src/internal/bench/bench.mts": { permissions: ["hasAnUnlistedFileType"] } });\n',
  "src/index.ts": ROOT_INDEX,
  "src/internal/bench/package.json": manifest,
  "src/internal/bench/bun.lock": BUN_LOCK,
  "src/internal/bench/bench.mts": "export const BENCH = 1;\n",
});

export const anUnnamedManifestWithALockfileNeedsNoConfig = Task.make({
  name: "a nested package.json without a name is no package even with a bun.lock beside it, so lint-config asks it for no config, while a named one is asked",
  run: Effect.gen(function* () {
    expect(
      yield* checkOutput({
        selectors: ["lint-config"],
        files: otherPackageFiles(UNNAMED_MANIFEST),
      }),
    ).toEqual({
      status: 0,
      tasks: { "lint-config": "passed", "start-directory": "passed" },
      diagnostics: [],
    });
    expect(
      yield* checkOutput({ selectors: ["lint-config"], files: otherPackageFiles(NAMED_MANIFEST) }),
    ).toEqual({
      status: 1,
      tasks: { "lint-config": "failed", "start-directory": "passed" },
      diagnostics: [
        "error: [lint-config] src/internal/other/oxlint.config.ts: ConfigFileMissing: does not exist",
      ],
    });
  }),
});

export const anUnnamedExampleKeepsTheRootTypedTasksRunning = Task.make({
  name: "an unnamed example directory with its own bun.lock and a loose tsconfig is not judged as a package, so the root's typescript-config gate passes and the root type-check reads the example, while a named one is judged",
  run: Effect.gen(function* () {
    expect(
      yield* checkOutput({
        selectors: ["typescript-config", "type-check"],
        files: exampleFiles(UNNAMED_MANIFEST),
      }),
    ).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [type-check] ToolExited: bun exited with code 1",
        "error: [type-check] examples/chat/src/server.ts:1:14: TS2322: Type 'string' is not assignable to type 'number'.",
      ],
    });
    expect(
      yield* checkOutput({
        selectors: ["typescript-config", "type-check"],
        files: exampleFiles(NAMED_MANIFEST),
      }),
    ).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "start-directory": "passed",
        "type-check": "failed",
        "typescript-config": "failed",
      },
      diagnostics: LOOSE_OPTIONS.map(
        (option) =>
          `error: [typescript-config] examples/chat/tsconfig.json: LooseCompilerOption: ${option}`,
      ),
    });
  }),
});

export const aGrantInsideAnUnnamedDirectoryNamesAnExistingFile = Task.make({
  name: "a root grant on a file inside an unnamed directory with its own bun.lock names a file of the root package, so it is no GrantedPathMissing and the grant lifts the file-type ban, while a named directory's file is missing from the root",
  run: Effect.gen(function* () {
    expect(
      yield* checkOutput({
        selectors: ["layout", "file-types"],
        files: benchFiles(UNNAMED_MANIFEST),
      }),
    ).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "file-types": "passed",
        layout: "failed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] src/internal/bench/bun.lock: MisplacedToolFile: is a tool file that belongs in the package root",
        "error: [layout] src/internal: DirectoryInInternalOrShared: holds the directory src/internal/bench/",
        "error: [layout] src/internal: DirectoryHoldsOnlyADirectory: holds only the directory bench/",
      ],
    });
    expect(
      yield* checkOutput({
        selectors: ["layout", "file-types"],
        files: benchFiles(NAMED_MANIFEST),
      }),
    ).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "file-types": "failed",
        layout: "failed",
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [lint-config] src/internal/bench/oxlint.config.ts: ConfigFileMissing: does not exist",
        "error: [layout] src/internal: DirectoryHoldsOnlyADirectory: holds only the directory bench/",
        "error: [layout] oxlint.config.ts: GrantedPathMissing: src/internal/bench/bench.mts is listed but is not a repository file or directory",
        "error: [layout] src/internal/bench/bench.mts: MisplacedAtPackageRoot: is code at the package root",
      ],
    });
  }),
});
