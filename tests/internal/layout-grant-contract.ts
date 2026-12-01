import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { projectManifestOf } from "../../src/lib/tasks/shared/read-project-manifest.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { lintConfigSource, makeProject } from "../shared/checked-project.ts";

export const decodedLayoutGrantsHaveExactPathsAndPermissions = Task.make({
  name: "the lint config decoder retains the exact paths and permissions for the script and document grants used by layout",
  run: Effect.gen(function* () {
    const { directory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      "scripts/release.ts": "export default {};\n",
      "code-review.md": "# Code Review\n",
      "oxlint.config.ts": lintConfigSource(`{
        "scripts/release.ts": { permissions: ["writesToTheTerminal"] },
        "code-review.md": { permissions: ["hasAnUnlistedFileType"] },
      }`),
    });
    const project = yield* ProjectModel;
    const { grants } = yield* project.lintConfigIn(directory);
    expect(grants).toEqual([
      {
        path: "scripts/release.ts",
        permissions: ["writesToTheTerminal"],
        declaresServices: [],
        cannotImport: [],
      },
      {
        path: "code-review.md",
        permissions: ["hasAnUnlistedFileType"],
        declaresServices: [],
        cannotImport: [],
      },
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const patchMatchingTreatsDecodedGrantPathsLiterally = Task.make({
  name: "a patch grant containing a glob character is matched literally at the decoded-grants boundary",
  run: Effect.sync(() => {
    const violations = RULE_REGISTRY.layoutGrants.patchGrantViolations(
      projectManifestOf(
        "package.json",
        '{"patchedDependencies":{"effect@4.0.5":".patches/effect@4.0.5.patch"}}',
      ).patches,
      [
        {
          path: ".patches/effect@4.0.5.patch*",
          permissions: ["patchesADependency"],
        },
      ],
    );
    expect(violations.map(({ _tag, message }) => [_tag, message])).toEqual([
      [
        "PatchNotGranted",
        "patches effect@4.0.5 with .patches/effect@4.0.5.patch, which oxlint.config.ts doesn't grant patchesADependency",
      ],
      [
        "UnlistedPatchGranted",
        ".patches/effect@4.0.5.patch* is granted patchesADependency, but package.json doesn't list it in patchedDependencies",
      ],
    ]);
  }),
});
