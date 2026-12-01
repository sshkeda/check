import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { findPromiseChains } from "../../src/lib/tasks/lib/refuse-promise-chains/internal/find-promise-chains.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { openTypeScriptProjects } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const CALLS_ON_ONE_RECEIVER_TYPE = 3;

export const eachReceiverTypeIsReadOnce = Task.make({
  name: "the compiler reads the apparent type of a shared Promise receiver once across three calls in two files",
  run: Effect.gen(function* () {
    const { tsconfigFile } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      "a.ts":
        "export const pending = Promise.resolve(1);\nvoid pending.then(String);\nvoid pending.catch(String);\n",
      "b.ts": 'import { pending } from "./a.ts";\nvoid pending.finally(() => undefined);\n',
    });
    const opened = yield* openTypeScriptProjects(tsconfigFile);
    const readTypes: unknown[] = [];
    for (const { checker } of opened) {
      const apparentTypeOf = checker.getApparentType.bind(checker);
      checker.getApparentType = (type) => {
        readTypes.push(type);
        return apparentTypeOf(type);
      };
    }
    const reported = yield* findPromiseChains(tsconfigFile, Effect.succeed(opened)).pipe(
      Effect.as(0),
      Effect.catchTag("PromiseChainsRefused", ({ violations }) =>
        Effect.succeed(violations.length),
      ),
    );
    expect(reported).toBe(CALLS_ON_ONE_RECEIVER_TYPE);
    expect(readTypes).toHaveLength(1);
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});
