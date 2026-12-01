import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Ref } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { runChecksOverOneTypeScriptProject } from "../../src/lib/tasks/internal/run-checks-over-one-typescript-project.ts";
import { findImportBoundaryViolations } from "../../src/lib/tasks/lib/check-import-boundaries/internal/find-import-boundary-violations.ts";
import { findDeclaredUseViolations } from "../../src/lib/tasks/lib/check-uses-by-their-declarations/internal/find-declared-use-violations.ts";
import { findUngrantedStdioUses } from "../../src/lib/tasks/lib/confine-stdio-to-granted-files/internal/find-ungranted-stdio-uses.ts";
import { findInferrableAnnotations } from "../../src/lib/tasks/lib/detect-inferrable-annotations/internal/find-inferrable-annotations.ts";
import { findRepeatedServiceYields } from "../../src/lib/tasks/lib/detect-repeated-service-yields/internal/find-repeated-service-yields.ts";
import { findIndexReExportViolations } from "../../src/lib/tasks/lib/judge-index-re-exports/internal/find-index-re-export-violations.ts";
import { findExportPlacementViolations } from "../../src/lib/tasks/lib/place-exports-in-the-narrowest-directory/internal/find-export-placement-violations.ts";
import { findErrorMappingsToDone } from "../../src/lib/tasks/lib/refuse-error-mappings-that-end-streams/internal/find-error-mappings-to-done.ts";
import { findUnobservedForkFailures } from "../../src/lib/tasks/lib/refuse-forks-whose-failures-nothing-observes/internal/find-unobserved-fork-failures.ts";
import { findPromiseChains } from "../../src/lib/tasks/lib/refuse-promise-chains/internal/find-promise-chains.ts";
import { findServiceLayerViolations } from "../../src/lib/tasks/lib/require-separate-service-layers/internal/find-service-layer-violations.ts";
import { ProjectModelLive } from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { moduleResolverFor } from "../../src/lib/tasks/shared/create-the-module-resolver.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { openTypeScriptProjects } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { shareSourceFileRequests } from "../../src/lib/tasks/shared/watch-the-typescript-api-process.ts";
import { makeProject as makeProjectWith } from "../shared/checked-project.ts";
import { failureAsValue, outcomeOf } from "../shared/failure-as-value.ts";

const { requiredOptions: REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT } =
  RULE_REGISTRY.typescriptConfig;

const makeProject = makeProjectWith.bind(undefined, REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT);

export const checksQueryOneSharedProject = Task.make({
  name: "the checks that query TypeScript take the project set opened once for the run, so none opens its own",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "a.ts": 'import { Effect } from "effect";\nexport const RUN = Effect.void;\n',
    });
    const opened = yield* openTypeScriptProjects(tsconfigFile);
    const reads = yield* Ref.make(0);
    const openedProjects = Ref.update(reads, (count) => count + 1).pipe(Effect.as(opened));
    const results = yield* Effect.all([
      outcomeOf(findRepeatedServiceYields(tsconfigFile, openedProjects)),
      outcomeOf(findServiceLayerViolations(tsconfigFile, openedProjects)),
      outcomeOf(findUngrantedStdioUses(tsconfigFile, openedProjects)),
      outcomeOf(findDeclaredUseViolations(tsconfigFile, openedProjects)),
      outcomeOf(findExportPlacementViolations(tsconfigFile, openedProjects)),
      outcomeOf(findInferrableAnnotations(tsconfigFile, openedProjects)),
      outcomeOf(findUnobservedForkFailures(tsconfigFile, openedProjects)),
      outcomeOf(findPromiseChains(tsconfigFile, openedProjects)),
    ]);
    expect(yield* Ref.get(reads)).toBe(results.length);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const checksShareEachCallsSignature = Task.make({
  name: "the checks that read each call's declaration resolve every call's signature once between them",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "a.ts":
        'import { Effect } from "effect";\nexport const RUN = Effect.void.pipe(Effect.as(1), Effect.map((value) => value + 1));\n',
    });
    const opened = yield* openTypeScriptProjects(tsconfigFile);
    const resolvedCalls: unknown[] = [];
    for (const { checker } of opened) {
      const resolve = checker.getResolvedSignature.bind(checker);
      checker.getResolvedSignature = (node) => {
        resolvedCalls.push(node);
        return resolve(node);
      };
    }
    const openedProjects = Effect.succeed(opened);
    yield* outcomeOf(findDeclaredUseViolations(tsconfigFile, openedProjects));
    const resolvedByOneCheck = resolvedCalls.length;
    yield* outcomeOf(findErrorMappingsToDone(tsconfigFile, openedProjects));
    expect(resolvedByOneCheck).toBeGreaterThan(0);
    expect(resolvedCalls.length).toBe(resolvedByOneCheck);
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});

export const pendingSourceFilesAreShared = Task.make({
  name: "concurrent TypeScript source-file reads for the same path share one unfinished request",
  run: Effect.gen(function* () {
    const read = Promise.withResolvers<undefined>();
    const reads: string[] = [];
    const file = "/src/index.ts";
    const sourceAt = shareSourceFileRequests(() => {
      reads.push(file);
      return read.promise;
    });
    const first = sourceAt(file);
    expect(sourceAt(file)).toBe(first);
    expect(reads).toEqual([file]);
    const NO_SOURCE_FILE = undefined;
    read.resolve(NO_SOURCE_FILE);
    yield* Effect.promise(() => first);
    yield* Effect.promise(() => sourceAt(file));
    expect(reads).toEqual([file, file]);
  }),
});

export const checksShareEachModuleResolution = Task.make({
  name: "import boundaries, export placement and index re-exports resolve each module request of a file once between them",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "src/index.ts": 'export { B } from "./internal/b.ts";\n',
      "src/internal/b.ts": "export const B = 1;\n",
    });
    const resolver = yield* moduleResolverFor([]);
    const resolve = resolver.resolveFileAsync.bind(resolver);
    const resolvedRequests: string[] = [];
    resolver.resolveFileAsync = (importingFile, request) => {
      resolvedRequests.push(request);
      return resolve(importingFile, request);
    };
    yield* outcomeOf(findImportBoundaryViolations(tsconfigFile));
    const resolvedByOneCheck = [...resolvedRequests];
    yield* outcomeOf(
      findExportPlacementViolations(tsconfigFile, openTypeScriptProjects(tsconfigFile)),
    );
    yield* outcomeOf(findIndexReExportViolations(tsconfigFile));
    resolver.resolveFileAsync = resolve;
    expect(resolvedByOneCheck).toContain("./internal/b.ts");
    expect(resolvedRequests).toEqual(resolvedByOneCheck);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const oneCrashingCheckLeavesTheOthersReporting = Task.make({
  name: "a checker query that dies is reported as that check's CheckCrashed while every other check over the same project still reports its violations, each named by its check",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject({
      "a.ts": `import { Context, Effect } from "effect";
export class WorkerPool extends Context.Service<WorkerPool, { readonly run: Effect.Effect<void> }>()("WorkerPool") {}
export const program = Effect.gen(function* () {
  const first = yield* WorkerPool;
  const second = yield* WorkerPool;
  return [first, second];
});
`,
    });
    const failure = yield* runChecksOverOneTypeScriptProject(tsconfigFile, {
      crashing: () => Effect.die(new Error("the check broke")),
      [RULE_REGISTRY.serviceYields.check]: findRepeatedServiceYields,
    }).pipe(failureAsValue);
    expect(failure.reportedErrors.map(({ tag }) => tag).toSorted()).toEqual([
      "crashing CheckCrashed",
      "service-yields RepeatedServiceYield",
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});
