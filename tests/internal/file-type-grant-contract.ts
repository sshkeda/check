import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { findFileTypeViolations } from "../../src/lib/tasks/lib/enforce-file-types/internal/find-file-type-violations.ts";
import { ProjectModelLive } from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { recordedGrantsOf } from "../../src/shared/record-and-grant-permissions-by-path.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

export const invalidLintConfigIsReportedByItsOwnTask = Task.make({
  name: "the file-type scanner defers a refused lint config to lint-config",
  run: Effect.gen(function* () {
    const { directory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules/\n",
      "oxlint.config.ts": "not a valid config\n",
      "src/untracked.rs": "",
      "nested/package.json": '{"name":"nested"}',
      "nested/native.cpp": "",
    });
    expect(
      yield* findFileTypeViolations(directory).pipe(Effect.provide(ProjectModelLive)),
    ).toBeUndefined();
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});

export const markdownTypeGrantIsRecorded = Task.make({
  name: "a Markdown file-type grant decodes to an exact path and permission",
  run: Effect.sync(() => {
    expect(
      recordedGrantsOf({ "notes.markdown": { permissions: ["hasAnUnlistedFileType"] } }),
    ).toMatchObject({
      grants: [{ path: "notes.markdown", permissions: ["hasAnUnlistedFileType"] }],
    });
  }),
});
