import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  FULL_CHECK_PASSED,
} from "../shared/check-output.ts";
import { committedWorktreeProject } from "../shared/worktree-project.ts";

export const checksAWorktreeOnlyWhenStartedInsideIt = Task.make({
  name: "check ignores a worktree nested in its checkout and reports its violations relative to the worktree when started inside it",
  run: Effect.gen(function* () {
    const { root, worktree, taskStateDirectory } = yield* committedWorktreeProject;
    const { printed, ...outer } = yield* checkOutputWithTranscript({
      directory: root,
      taskStateDirectory,
    });
    expect(outer).toEqual(FULL_CHECK_PASSED);
    expect(printed).not.toContain("worktrees");
    expect(printed).not.toContain("Bad_Name");
    const inner = yield* checkOutput({
      directory: worktree,
      taskStateDirectory,
      groupDiagnosticsByTask: true,
    });
    expect(inner).toEqual({
      status: 1,
      tasks: {
        check: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "typed-checks": "failed",
        formatting: "passed",
        layout: "failed",
        "file-types": "passed",
        "duplicate-functions": "passed",
        "format-inputs": "passed",
        "bun-fmt": "passed",
        "formatter-files": "passed",
        "type-check": "passed",
        oxlint: "passed",
        "effect-tsgo": "passed",
        directives: "passed",
        "checker-queries": "failed",
        "linted-files-type-checked": "passed",
      },
      diagnostics: [
        "error: [checker-queries] src/Bad_Name.ts:1: export-placement UnusedExport: export BAD is used by nothing",
        "error: [layout] src/Bad_Name.ts: NotKebabCase: Bad_Name.ts is not kebab-case",
        "error: [layout] src/Bad_Name.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] oxlint.config.ts: GrantedPathMissing: src/images.bin is listed but is not a repository file or directory",
      ],
    });
  }).pipe(Effect.scoped),
});
