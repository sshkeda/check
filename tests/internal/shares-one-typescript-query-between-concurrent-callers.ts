import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, References } from "effect";
import type { Node } from "typescript/unstable/ast";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import {
  callSignatureAt,
  callsIn,
  openTypeScriptProjects,
  packageCalleesIn,
} from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { makeProject as makeProjectWith } from "../shared/checked-project.ts";

const { requiredOptions: REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT } =
  RULE_REGISTRY.typescriptConfig;

const makeProject = makeProjectWith.bind(undefined, REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT);

const YIELD_AFTER_EVERY_STEP = 1;

const openedSource = Effect.gen(function* () {
  const { directory, tsconfigFile } = yield* makeProject({
    "a.ts":
      'import { Effect } from "effect";\nexport const RUN = Effect.void.pipe(Effect.as(1));\n',
  });
  const project = (yield* openTypeScriptProjects(tsconfigFile)).find(
    ({ sourceFiles }) => sourceFiles.length > 0,
  );
  const [opened] = project?.sourceFiles ?? [];
  const compilesNoSource = project === undefined || opened === undefined;
  if (compilesNoSource) {
    return yield* Effect.die("the fixture project compiles no source file");
  }
  return { directory, checker: project.checker, sourceFile: opened.sourceFile };
});

export const concurrentCallersShareOneSignatureRequest = Task.make({
  name: "two checks that ask for the same call's signature at the same time send one TypeScript request between them, even when the scheduler yields after every step",
  run: Effect.gen(function* () {
    const { checker, sourceFile } = yield* openedSource;
    const resolvedCalls: Node[] = [];
    const resolve = checker.getResolvedSignature.bind(checker);
    checker.getResolvedSignature = (node) => {
      resolvedCalls.push(node);
      return resolve(node);
    };
    const [call] = callsIn(sourceFile);
    if (call === undefined) {
      return yield* Effect.die("the fixture source holds no call");
    }
    yield* Effect.all([callSignatureAt(checker, call), callSignatureAt(checker, call)], {
      concurrency: "unbounded",
    }).pipe(Effect.provideService(References.MaxOpsBeforeYield, YIELD_AFTER_EVERY_STEP));
    expect(resolvedCalls.map((resolved) => resolved === call)).toEqual([true]);
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});

export const concurrentCallersShareOnePackageCalleeList = Task.make({
  name: "two checks that list the package callees of one source file at the same time share one list, even when the scheduler yields after every step",
  run: Effect.gen(function* () {
    const { directory, checker, sourceFile } = yield* openedSource;
    const [first, second] = yield* Effect.all(
      [
        packageCalleesIn(checker, directory, sourceFile),
        packageCalleesIn(checker, directory, sourceFile),
      ],
      { concurrency: "unbounded" },
    ).pipe(Effect.provideService(References.MaxOpsBeforeYield, YIELD_AFTER_EVERY_STEP));
    expect(first === second).toBe(true);
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});
