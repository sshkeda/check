import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  encodeFixtureJson,
  lintConfigSource,
  makeProject,
  writtenFiles,
} from "../shared/checked-project.ts";

const configWith = (grants: Record<string, { readonly permissions: readonly string[] }>) =>
  encodeFixtureJson(grants).pipe(Effect.map(lintConfigSource));

const UNLISTED_TYPE = { permissions: ["hasAnUnlistedFileType"] } as const;
const UNLISTED_DIRECTORY = { permissions: ["isAnUnlistedDirectory"] } as const;
const PATCH = { permissions: ["patchesADependency"] } as const;
const WORKFLOW = ".github/workflows/publish.yml";

const emptyFiles = (files: readonly string[]) =>
  Object.fromEntries(files.map((file) => [file, ""] as const));

const packageFiles = (name: string, files: Readonly<Record<string, Schema.Json>>) =>
  Object.entries({
    "package.json": { name, type: "module" },
    "tsconfig.json": '{ "files": ["oxlint.config.ts"] }',
    ...files,
  }).map(([file, text]) => [`cases/${name}/${file}`, text] as const);

const EXCEPTIONAL_FILES = [
  "src/native.c",
  "src/native.cpp",
  "src/native.rs",
  "src/report.py",
  "src/build.sh",
  "src/build.bash",
  "src/legacy.js",
  "src/legacy.jsx",
  "src/module.mjs",
  "src/module.cjs",
  "src/module.mts",
  "src/module.cts",
  "src/data.json",
  "src/data.unknown",
  "src/no-extension",
  "Dockerfile",
  "Makefile",
  ".eslintrc.cjs",
  ".gitattributes",
  ".editorconfig",
  ".gitmodules",
  "NOTICE",
  ".github/CODEOWNERS",
  "tsconfig.other.json",
  "README.MD",
  "notes.markdown",
] as const;

const PERMITTED_FILES = [
  "src/index.ts",
  "src/components/view.tsx",
  "docs/guide.md",
  "package.json",
  "bun.lock",
  "bunfig.toml",
  "tsconfig.json",
  "tsconfig.build.json",
  "oxlint.config.ts",
  "oxfmt.config.ts",
  "vite.config.ts",
  "bun-env.d.ts",
  ".gitignore",
  "LICENSE",
] as const;

export const foreignCodeAndUnknownFilesNeedExactGrants = Task.make({
  name: "check reports unlisted file types and accepts exact file and manifest patch grants",
  run: Effect.gen(function* () {
    const cases = {
      "directory-grant": {
        [WORKFLOW]: "",
        "src/native.c": "",
        "oxlint.config.ts": yield* configWith({
          ".github": UNLISTED_DIRECTORY,
          src: UNLISTED_DIRECTORY,
        }),
      },
      "exact-grant": {
        [WORKFLOW]: "",
        "src/native.c": "",
        "src/other.c": "",
        "notes.markdown": "",
        "oxlint.config.ts": yield* configWith({
          ".github": UNLISTED_DIRECTORY,
          [WORKFLOW]: UNLISTED_TYPE,
          "src/native.c": UNLISTED_TYPE,
          "notes.markdown": UNLISTED_TYPE,
        }),
      },
      "patch-grant": {
        ...emptyFiles([
          "patches/effect@4.1.0.patch",
          "patches/@effect%2Fsql-sqlite-bun@4.1.0.patch",
          "patches/notes.patch",
          "patches/notes.txt",
          "fixes/is-number.patch",
          "other/is-odd.patch",
        ]),
        "package.json": {
          name: "patch-grant",
          patchedDependencies: {
            "effect@4.1.0": "patches/effect@4.1.0.patch",
            "@effect/sql-sqlite-bun@4.1.0": "patches/@effect%2Fsql-sqlite-bun@4.1.0.patch",
            "is-number": "fixes/is-number.patch",
            "is-odd": "other/is-odd.patch",
          },
        },
        "oxlint.config.ts": yield* configWith({
          patches: PATCH,
          "patches/effect@4.1.0.patch": PATCH,
          "patches/notes.patch": PATCH,
          "fixes/is-number.patch": PATCH,
        }),
      },
    };
    const output = yield* checkOutput({
      selectors: ["file-types"],
      files: {
        ...emptyFiles(PERMITTED_FILES),
        ...emptyFiles(EXCEPTIONAL_FILES),
        ".gitignore": "node_modules/\n",
        "tsconfig.json": '{ "files": ["oxlint.config.ts"] }',
        "oxlint.config.ts": lintConfigSource("{}"),
        "oxfmt.config.ts": "export {};\n",
        "package.json": '{ "name": "checked", "type": "module" }',
        ...Object.fromEntries(
          Object.entries(cases).flatMap(([name, files]) => packageFiles(name, files)),
        ),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "file-types": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [file-types] .editorconfig: FileTypeNotGranted: has file type .editorconfig, which is not allowed by default",
        "error: [file-types] .eslintrc.cjs: FileTypeNotGranted: has file type .cjs, which is not allowed by default",
        "error: [file-types] .gitattributes: FileTypeNotGranted: has file type .gitattributes, which is not allowed by default",
        "error: [file-types] .github/CODEOWNERS: FileTypeNotGranted: has file type CODEOWNERS, which is not allowed by default",
        "error: [file-types] .gitmodules: FileTypeNotGranted: has file type .gitmodules, which is not allowed by default",
        "error: [file-types] Dockerfile: FileTypeNotGranted: has file type Dockerfile, which is not allowed by default",
        "error: [file-types] Makefile: FileTypeNotGranted: has file type Makefile, which is not allowed by default",
        "error: [file-types] NOTICE: FileTypeNotGranted: has file type NOTICE, which is not allowed by default",
        "error: [file-types] README.MD: FileTypeNotGranted: has file type .MD, which is not allowed by default",
        "error: [file-types] notes.markdown: FileTypeNotGranted: has file type .markdown, which is not allowed by default",
        "error: [file-types] src/build.bash: FileTypeNotGranted: has file type .bash, which is not allowed by default",
        "error: [file-types] src/build.sh: FileTypeNotGranted: has file type .sh, which is not allowed by default",
        "error: [file-types] src/data.json: FileTypeNotGranted: has file type .json, which is not allowed by default",
        "error: [file-types] src/data.unknown: FileTypeNotGranted: has file type .unknown, which is not allowed by default",
        "error: [file-types] src/legacy.js: FileTypeNotGranted: has file type .js, which is not allowed by default",
        "error: [file-types] src/legacy.jsx: FileTypeNotGranted: has file type .jsx, which is not allowed by default",
        "error: [file-types] src/module.cjs: FileTypeNotGranted: has file type .cjs, which is not allowed by default",
        "error: [file-types] src/module.cts: FileTypeNotGranted: has file type .cts, which is not allowed by default",
        "error: [file-types] src/module.mjs: FileTypeNotGranted: has file type .mjs, which is not allowed by default",
        "error: [file-types] src/module.mts: FileTypeNotGranted: has file type .mts, which is not allowed by default",
        "error: [file-types] src/native.c: FileTypeNotGranted: has file type .c, which is not allowed by default",
        "error: [file-types] src/native.cpp: FileTypeNotGranted: has file type .cpp, which is not allowed by default",
        "error: [file-types] src/native.rs: FileTypeNotGranted: has file type .rs, which is not allowed by default",
        "error: [file-types] src/no-extension: FileTypeNotGranted: has file type no-extension, which is not allowed by default",
        "error: [file-types] src/report.py: FileTypeNotGranted: has file type .py, which is not allowed by default",
        "error: [file-types] tsconfig.other.json: FileTypeNotGranted: has file type .json, which is not allowed by default",
        "error: [file-types] cases/directory-grant/.github/workflows/publish.yml: FileTypeNotGranted: has file type .yml, which is not allowed by default",
        "error: [file-types] cases/directory-grant/src/native.c: FileTypeNotGranted: has file type .c, which is not allowed by default",
        "error: [file-types] cases/exact-grant/src/other.c: FileTypeNotGranted: has file type .c, which is not allowed by default",
        "error: [file-types] cases/patch-grant/other/is-odd.patch: FileTypeNotGranted: has file type .patch, which is not allowed by default",
        "error: [file-types] cases/patch-grant/patches/@effect%2Fsql-sqlite-bun@4.1.0.patch: FileTypeNotGranted: has file type .patch, which is not allowed by default",
        "error: [file-types] cases/patch-grant/patches/notes.patch: FileTypeNotGranted: has file type .patch, which is not allowed by default",
        "error: [file-types] cases/patch-grant/patches/notes.txt: FileTypeNotGranted: has file type .txt, which is not allowed by default",
      ],
    });
  }),
});

export const typeGrantsDoNotChangeTheLayout = Task.make({
  name: "check layout still reports misplaced tools and TypeScript when file types pass",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["layout", "file-types"],
      groupDiagnosticsByTask: true,
      files: {
        ".gitignore": "node_modules/\n",
        ...emptyFiles([
          "README.md",
          "Dockerfile",
          "docs/Dockerfile",
          "docs/tsconfig.json",
          "src/README.md",
          "src/internal/tsconfig.json",
          "scripts/tsconfig.json",
          "referenced/tsconfig.build.json",
          "src/LICENSE",
          "src/bun.lock",
          "src/native.py",
          "notes.markdown",
        ]),
        "unknown.config.ts": "export {};\n",
        ".custom.ts": "export {};\n",
        "globals.d.ts": "export {};\n",
        "scripts/oxlint.config.ts": "export {};\n",
        "src/oxlint.config.ts": "export {};\n",
        "src/index.ts": "export {};\n",
        "oxlint.config.ts": yield* configWith({
          Dockerfile: UNLISTED_TYPE,
          "scripts/oxlint.config.ts": UNLISTED_TYPE,
          "docs/Dockerfile": UNLISTED_TYPE,
          "src/LICENSE": UNLISTED_TYPE,
          "src/bun.lock": UNLISTED_TYPE,
          "src/native.py": UNLISTED_TYPE,
          "notes.markdown": UNLISTED_TYPE,
          "missing.c": UNLISTED_TYPE,
          src: UNLISTED_TYPE,
          referenced: UNLISTED_DIRECTORY,
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "file-types": "passed",
        layout: "failed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] .custom.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] docs/Dockerfile: MisplacedToolFile: is a tool file that belongs in the package root",
        "error: [layout] globals.d.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] scripts/oxlint.config.ts: MisplacedToolFile: is a tool file that belongs in the package root",
        "error: [layout] src/LICENSE: MisplacedToolFile: is a tool file that belongs in the package root",
        "error: [layout] src/bun.lock: MisplacedToolFile: is a tool file that belongs in the package root",
        "error: [layout] src/oxlint.config.ts: MisplacedToolFile: is a tool file that belongs in the package root",
        "error: [layout] unknown.config.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] docs/tsconfig.json: MisplacedAtPackageRoot: is not markdown but sits in docs/",
        "error: [layout] src/README.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] oxlint.config.ts: GrantedPathMissing: missing.c is listed but is not a repository file or directory",
        "error: [layout] oxlint.config.ts: DirectoryGrantedPermissions: src is a directory but is granted file permissions or services",
      ],
    });
  }),
});

export const fileTypesFollowTheNextInventory = Task.make({
  name: "check reads exact grants, skips ignored files and reports new untracked files on its next run",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      "src/index.ts": "export {};\n",
      ".gitignore": "ignored/\nnode_modules/\n",
      "src/tracked.c": "",
      "ignored/hidden.py": "",
      "nested/package.json": '{"name":"nested"}',
      "nested/tsconfig.json": '{ "files": ["oxlint.config.ts"] }',
      "nested/native.cpp": "",
      "oxlint.config.ts": yield* configWith({ "src/tracked.c": UNLISTED_TYPE }),
      "nested/oxlint.config.ts": yield* configWith({ "native.cpp": UNLISTED_TYPE }),
    });
    const { directory } = project;
    yield* Task.exec("git", ["add", "src/tracked.c"], { cwd: directory });
    const fixture = { ...project, selectors: ["file-types"] };
    {
      const output = yield* checkOutput(fixture);
      expect(output).toEqual({
        status: 0,
        tasks: {
          "file-types": "passed",
          "lint-config": "passed",
          "start-directory": "passed",
        },
        diagnostics: [],
      });
    }
    yield* writtenFiles(directory, {
      "src/untracked.rs": "",
      "src/untracked.c": "",
      "nested/oxlint.config.ts": lintConfigSource("{}"),
    });
    {
      const output = yield* checkOutput(fixture);
      expect(output).toEqual({
        status: 1,
        tasks: {
          "file-types": "failed",
          "lint-config": "passed",
          "start-directory": "passed",
        },
        diagnostics: [
          "error: [file-types] src/untracked.c: FileTypeNotGranted: has file type .c, which is not allowed by default",
          "error: [file-types] src/untracked.rs: FileTypeNotGranted: has file type .rs, which is not allowed by default",
          "error: [file-types] nested/native.cpp: FileTypeNotGranted: has file type .cpp, which is not allowed by default",
        ],
      });
    }
    yield* fileSystem.remove(path.join(directory, "oxlint.config.ts"));
    yield* writtenFiles(directory, { "bad.c": "" });
    yield* Task.exec("git", ["add", "bad.c"], { cwd: directory });
    {
      const output = yield* checkOutput(fixture);
      expect(output).toEqual({
        status: 1,
        tasks: {
          "file-types": "failed",
          "lint-config": "failed",
          "start-directory": "passed",
        },
        diagnostics: ["error: [lint-config] oxlint.config.ts: ConfigFileMissing: does not exist"],
      });
    }
  }).pipe(Effect.scoped),
});
