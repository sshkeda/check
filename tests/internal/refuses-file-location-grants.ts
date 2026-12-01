import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const MISPLACED_FILES = {
  "custom.config.ts": "export const VALUE = 1;\n",
  "docs/example.ts": "export const VALUE = 1;\n",
  "src/internal/index.ts": "export const VALUE = 1;\n",
  "src/index.ts": "export const VALUE = 1;\n",
} as const;

const PLACEMENT_DIAGNOSTICS = [
  "error: [layout] custom.config.ts: MisplacedAtPackageRoot: is code at the package root",
  "error: [layout] src/internal/index.ts: IndexInInternalOrShared: is an index file directly in internal/",
  "error: [layout] docs/example.ts: MisplacedAtPackageRoot: is not markdown but sits in docs/",
] as const;

export const refusesAFileLocationGrant = Task.make({
  name: "check reports misplaced files and refuses the file-location permission",
  run: Effect.gen(function* () {
    expect(yield* checkOutput({ selectors: ["layout"], files: MISPLACED_FILES })).toEqual({
      status: 1,
      tasks: { layout: "failed", "start-directory": "passed" },
      diagnostics: [...PLACEMENT_DIAGNOSTICS],
    });
    const output = yield* checkOutput({
      selectors: ["layout", "lint-config"],
      groupDiagnosticsByTask: true,
      files: {
        ...MISPLACED_FILES,
        "oxlint.config.ts": `import { lintConfig } from "@sshkeda/check";
export default lintConfig({ "custom.config.ts": { permissions: ["file-location"] } });
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        layout: "failed",
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        ...PLACEMENT_DIAGNOSTICS,
        'error: [lint-config] oxlint.config.ts: MalformedGrant: "custom.config.ts".permissions[0]: Expected "readsConfig" | "spawnsCommands" | "opensFileHandles" | "importsDynamically" | "exitsTheProcess" | "usesSqlDatabases" | "writesToTheTerminal" | "usesAbbreviations" | "pollsWithADeadline" | "waitsOnTimers" | "isAnUnlistedDirectory" | "patchesADependency" | "hasAnUnlistedFileType" | "trustsUnverifiedTypes" | "handlesEveryFailure" | "fallsBackToFixedValues" | "replacesTheConsole" | "sendsRawProcessSignals" | "isGeneratedByATool", got "file-location"',
      ],
    });
  }),
});
