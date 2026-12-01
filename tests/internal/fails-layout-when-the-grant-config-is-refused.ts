import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { lintConfigSource, makeProject } from "../shared/checked-project.ts";

const MISSPELLED = "hasAnUnlistedFileTyp";

const REFUSAL = `error: [lint-config] oxlint.config.ts: MalformedGrant: "notes.md".permissions[0]: Expected "readsConfig" | "spawnsCommands" | "opensFileHandles" | "importsDynamically" | "exitsTheProcess" | "usesSqlDatabases" | "writesToTheTerminal" | "usesAbbreviations" | "pollsWithADeadline" | "waitsOnTimers" | "isAnUnlistedDirectory" | "patchesADependency" | "hasAnUnlistedFileType" | "trustsUnverifiedTypes" | "handlesEveryFailure" | "fallsBackToFixedValues" | "replacesTheConsole" | "sendsRawProcessSignals" | "isGeneratedByATool", got "${MISSPELLED}"`;

const MISNAMED = "error: [layout] docs/Bad_Name.md: NotKebabCase: Bad_Name.md is not kebab-case";

const layoutOutputWith = (permission: string, files: Readonly<Record<string, string>>) =>
  Effect.gen(function* () {
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\n",
      "oxlint.config.ts": lintConfigSource(`{ "notes.md": { permissions: ["${permission}"] } }`),
      "notes.md": "notes\n",
      ...files,
    });
    return yield* checkOutput({ ...project, selectors: ["layout"] });
  });

export const layoutFailsWhenItCannotReadTheGrants = Task.make({
  name: "check layout fails with the lint-config refusal when oxlint.config.ts is refused, since it cannot check the grants, and still reports the findings that need no grant",
  run: Effect.gen(function* () {
    expect(yield* layoutOutputWith(MISSPELLED, {})).toEqual({
      status: 1,
      tasks: { layout: "failed", "lint-config": "failed", "start-directory": "passed" },
      diagnostics: [REFUSAL],
    });
    expect(yield* layoutOutputWith(MISSPELLED, { "docs/Bad_Name.md": "notes\n" })).toEqual({
      status: 1,
      tasks: { layout: "failed", "lint-config": "failed", "start-directory": "passed" },
      diagnostics: [REFUSAL, MISNAMED],
    });
    expect(yield* layoutOutputWith("hasAnUnlistedFileType", {})).toEqual({
      status: 0,
      tasks: { layout: "passed", "start-directory": "passed" },
      diagnostics: [],
    });
  }),
});
