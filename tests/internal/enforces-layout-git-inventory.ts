import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { lintConfigSource, makeProject, writtenFiles } from "../shared/checked-project.ts";
import { layoutOf } from "../shared/layout-project.ts";

export const checkReportsLintConfigRefusals = Task.make({
  name: "check reports refused lint config shapes and missing configs without layout grant findings",
  run: Effect.gen(function* () {
    const output = yield* layoutOf(
      {
        "extended-config": {
          files: {
            "scripts/ci.ts":
              'import { build } from "./shared/build.ts";\n\nexport default build;\n',
            "scripts/forged.ts":
              'import { build } from "./shared/build.ts";\n\nexport default build;\n',
          },
          lintConfig:
            'import { lintConfig } from "@sshkeda/check";\nexport default { extends: [lintConfig({ "scripts/ci.ts": { permissions: ["writesToTheTerminal"] } })], overrides: [{ files: ["./scripts/forged.ts"], rules: {} }] };\n',
        },
        "spread-config": {
          files: {
            "scripts/ci.ts":
              'import { build } from "./shared/build.ts";\n\nexport default build;\n',
            "scripts/forged.ts":
              'import { build } from "./shared/build.ts";\n\nexport default build;\n',
          },
          lintConfig:
            'import { lintConfig } from "@sshkeda/check";\nconst granted = { "scripts/ci.ts": { permissions: ["writesToTheTerminal"] } };\nexport default lintConfig({ ...granted });\n',
        },
        "missing-config": {
          files: {
            "scripts/ci.ts":
              'import { build } from "./shared/build.ts";\n\nexport default build;\n',
            "scripts/forged.ts":
              'import { build } from "./shared/build.ts";\n\nexport default build;\n',
          },
          lintConfig: null,
        },
        "empty-config": {
          files: {
            "src/index.ts": "export const MAIN = 1;\n",
          },
          lintConfig:
            'import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({});\n',
        },
      },
      ["layout", "lint-config"],
    );
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        layout: "failed",
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [lint-config] cases/extended-config/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        "error: [lint-config] cases/missing-config/oxlint.config.ts: ConfigFileMissing: does not exist",
        'error: [lint-config] cases/spread-config/oxlint.config.ts:2: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        "error: [lint-config] cases/spread-config/oxlint.config.ts:3: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
      ],
    });
  }),
});

const RUNNABLE = 'import { build } from "./shared/build.ts";\n\nexport default build;\n';

export const layoutUsesGitInventoryAndCurrentGrants = Task.make({
  name: "check reads tracked and untracked files, skips ignored files and reports stale grants after edits",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const grants =
      '"scripts/release.ts": { permissions: ["writesToTheTerminal"] }, "code-review.md": { permissions: ["hasAnUnlistedFileType"] }';
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "ignored\nnode_modules\n",
      "oxlint.config.ts": lintConfigSource(`{ ${grants} }`),
      "scripts/ci.ts": RUNNABLE,
      "scripts/release.ts": RUNNABLE,
      "ignored/NOTES.md": "ignored\n",
      "code-review.md": "# Code Review\n",
    });
    yield* Task.exec("git", ["add", "--", "code-review.md"], { cwd: project.directory });
    const initial = yield* checkOutput({ ...project, selectors: ["layout"] });
    expect(initial).toEqual({
      status: 0,
      tasks: {
        layout: "passed",
        "start-directory": "passed",
      },
      diagnostics: [],
    });
    yield* writtenFiles(project.directory, {
      "NOTES.md": "notes\n",
      "scripts/setup.ts": "export const setup = 1;\n",
    });
    const added = yield* checkOutput({ ...project, selectors: ["layout"] });
    expect(added).toEqual({
      status: 1,
      tasks: {
        layout: "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] NOTES.md: NotKebabCase: NOTES.md is not kebab-case",
        "error: [layout] scripts/setup.ts: TopLevelScriptWithoutDefaultExport: sits directly in scripts/ and has no default export",
        "error: [layout] NOTES.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
      ],
    });
    yield* fileSystem.remove(path.join(project.directory, "scripts/release.ts"));
    yield* writtenFiles(project.directory, {
      "oxlint.config.ts": lintConfigSource(
        `{ ${grants}, "ignored/NOTES.md": { permissions: ["hasAnUnlistedFileType"] } }`,
      ),
    });
    const stale = yield* checkOutput({ ...project, selectors: ["layout"] });
    expect(stale).toEqual({
      status: 1,
      tasks: {
        layout: "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] NOTES.md: NotKebabCase: NOTES.md is not kebab-case",
        "error: [layout] scripts/setup.ts: TopLevelScriptWithoutDefaultExport: sits directly in scripts/ and has no default export",
        "error: [layout] NOTES.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] oxlint.config.ts: GrantedPathMissing: scripts/release.ts is listed but is not a repository file or directory",
        "error: [layout] oxlint.config.ts: GrantedPathMissing: ignored/NOTES.md is listed but is not a repository file or directory",
      ],
    });
  }).pipe(Effect.scoped),
});

export const checkRequiresAGitRepositoryForLayout = Task.make({
  name: "check reports that layout needs a Git repository when started outside one",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const taskStateDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* writtenFiles(directory, { "package.json": { name: "outside" } });
    const output = yield* checkOutput({ directory, taskStateDirectory, selectors: ["layout"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        layout: "failed",
        "start-directory": "failed",
      },
      diagnostics: [
        "error: [start-directory] RepositoryNotFound: <project> is not inside a git repository",
      ],
    });
  }).pipe(Effect.scoped),
});
