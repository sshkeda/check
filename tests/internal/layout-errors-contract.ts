import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { findFileLayoutViolations } from "../../src/lib/tasks/lib/enforce-file-layout/internal/find-file-layout-violations.ts";
import { manifestViolations } from "../../src/lib/tasks/lib/enforce-file-layout/internal/find-manifest-layout-violations.ts";
import { ProjectModelLive } from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { projectManifestOf } from "../../src/lib/tasks/shared/read-project-manifest.ts";
import { formattedError, printableError } from "../../src/shared/format-reported-failures.ts";
import { failureAsValue } from "../shared/failure-as-value.ts";

export const layoutRequiresAGitRoot = Task.make({
  name: "layout reports RepositoryRootNotFound when called outside Git",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    yield* fileSystem.writeFileString(path.join(directory, "package.json"), '{ "name": "a" }\n');
    const failure = yield* failureAsValue(
      findFileLayoutViolations(directory).pipe(Effect.provide(ProjectModelLive)),
    );
    expect(failure._tag).toBe("RepositoryRootNotFound");
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});

export const layoutDistinguishesMalformedManifests = Task.make({
  name: "layout distinguishes invalid manifest JSON from JSON that does not hold an object",
  run: Effect.gen(function* () {
    const repository = { root: "/repository", packageDirectory: "/repository" };
    const cases = [
      ["{", "PackageManifestUnparsable: is not valid JSON: Expected a valid JSON string"],
      ...["[]", "null", "1"].map(
        (text) =>
          [text, "PackageManifestNotObject: does not hold a JSON object: Expected object"] as const,
      ),
    ] as const;
    for (const [text, expected] of cases) {
      const violations = yield* manifestViolations(
        "package.json",
        projectManifestOf("package.json", text),
        repository,
      );
      expect(violations.map((violation) => formattedError(printableError(violation)))).toEqual([
        `package.json: error ${expected}`,
      ]);
    }
  }),
});
