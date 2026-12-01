import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Duration, Effect } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { findExportPlacementViolations } from "../../src/lib/tasks/lib/place-exports-in-the-narrowest-directory/internal/find-export-placement-violations.ts";
import { ProjectModelLive } from "../../src/lib/tasks/shared/build-the-project-model.ts";
import {
  isDeclarationFile,
  isDirectScriptPath,
  isScript,
  isTopLevelScript,
} from "../../src/lib/tasks/shared/classify-files-by-role.ts";
import { openTypeScriptProjects } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { formattedError, printableError } from "../../src/shared/format-reported-failures.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const placementViolationsIn = (sources: Readonly<Record<string, string>>) =>
  Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      "package.json": { name: "placement", type: "module", main: "./src/index.ts" },
      ...sources,
    });
    return yield* findExportPlacementViolations(
      tsconfigFile,
      openTypeScriptProjects(tsconfigFile),
    ).pipe(
      Effect.as([]),
      Effect.catchTag("ExportPlacementViolations", ({ violations }) =>
        Effect.succeed(
          violations.map((violation) => formattedError(printableError(violation))).toSorted(),
        ),
      ),
    );
  });

const unused = (location: string, name: string) =>
  `${location}: error UnusedExport: export ${name} is used by nothing`;

const EXPORTS_IN_A_LARGE_FILE = 20_000;

const MOST_MILLISECONDS_TO_PLACE_EXPORTS_OF_A_LARGE_FILE = 30_000;

export const exportsOfALargeFileArePlacedInLinearTime = Task.make({
  name: "export placement reports each of 20,000 unused exports in one file, each with its line, in under 30 seconds",
  run: Effect.gen(function* () {
    const [elapsed, violations] = yield* Effect.timed(
      placementViolationsIn({
        "src/index.ts":
          'import { VALUE_0 } from "./internal/table.ts";\nexport const MAIN = VALUE_0;\n',
        "src/internal/table.ts": Array.from(
          { length: EXPORTS_IN_A_LARGE_FILE },
          (_value, index) => `export const VALUE_${index} = ${index};\n`,
        ).join(""),
      }),
    );
    expect(violations).toEqual(
      Array.from({ length: EXPORTS_IN_A_LARGE_FILE }, (_value, index) =>
        unused(`src/internal/table.ts:${index + 1}`, `VALUE_${index}`),
      )
        .slice(1)
        .toSorted(),
    );
    expect(Duration.toMillis(elapsed)).toBeLessThan(
      MOST_MILLISECONDS_TO_PLACE_EXPORTS_OF_A_LARGE_FILE,
    );
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const subdivisionDependsOnSubdirectoriesAlone = Task.make({
  name: "whether a directory has subdirectories that hold code depends only on those subdirectories, not on a package.json among the paths it is given, since those paths already leave out every directory whose package.json has a string name",
  run: Effect.sync(() => {
    const isSubdivided = RULE_REGISTRY.exportPlacement.isSubdividedAmong(
      ["tools/package.json", "tools/run.ts", "tools/gen/make.ts"],
      isScript,
    );
    expect(isSubdivided("tools")).toBe(true);
  }),
});

export const subdivisionIncludesHiddenAndConventionallyNamedDirectories = Task.make({
  name: "the subdivision index includes hidden directories and directories named test or __tests__",
  run: Effect.sync(() => {
    expect(
      RULE_REGISTRY.exportPlacement.isSubdividedAmong(["tools/.child/index.ts"], isScript)("tools"),
    ).toBe(true);
    for (const name of ["__tests__", "test"]) {
      expect(
        RULE_REGISTRY.exportPlacement.isSubdividedAmong(
          [`src/suite/${name}/fixtures/data.ts`],
          isScript,
        )(`src/suite/${name}`),
      ).toBe(true);
    }
  }),
});

export const placementKeepsDirectorySegmentsAndEntryKindsDistinct = Task.make({
  name: "placement keeps nested tests segments, package test roots and direct scripts distinct",
  run: Effect.sync(() => {
    const { exportPlacement, exportRoots } = RULE_REGISTRY;
    const isSubdivided = exportPlacement.isSubdividedAmong(
      ["src/suite/tests/fixtures/data.ts", "src/suite/tests-extra/fixtures/data.ts"],
      isScript,
    );
    expect(isSubdivided("src/suite/tests")).toBe(false);
    expect(isSubdivided("src/suite/tests-extra")).toBe(true);

    const roots = exportRoots.otherRoots(
      [
        "tests/case.ts",
        "src/suite/tests/case.ts",
        "packages/example/tests/case.ts",
        "tests-extra/case.ts",
        "src/index.d.ts",
      ],
      isDeclarationFile,
    );
    expect(roots).toEqual(["tests/case.ts", "src/index.d.ts"]);
    expect(exportRoots.countsUse("tests/case.ts", "src/index.ts")).toBe(false);
    expect(exportRoots.countsUse("src/suite/tests/case.ts", "src/index.ts")).toBe(true);
    expect(exportRoots.countsUse("tests/case.ts", "src-extra/index.ts")).toBe(true);

    expect(isDirectScriptPath("scripts/README.md")).toBe(true);
    expect(isTopLevelScript("scripts/README.md")).toBe(false);
    expect(isTopLevelScript("scripts/run.ts")).toBe(true);
    expect(isTopLevelScript("scripts/internal/run.ts")).toBe(false);
    expect(isTopLevelScript("packages/example/scripts/run.ts")).toBe(false);
    expect(isTopLevelScript("scripts-extra/run.ts")).toBe(false);
  }),
});
