import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const SERVICES = `import { Context, Effect } from "effect";
export class WorkerPool extends Context.Service<WorkerPool, { readonly run: Effect.Effect<void> }>()("WorkerPool") {}
export class Clock extends Context.Service<Clock, { readonly now: Effect.Effect<number> }>()("Clock") {}
`;

export const checkReportsRepeatedServiceYields = Task.make({
  name: "Check reports repeated service yields on the same path across aliases and built-in services",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "services.ts": SERVICES,
        "imported.ts": `import { Effect } from "effect";
import { WorkerPool as Pool } from "./services.ts";
import * as Services from "./services.ts";
export const program = Effect.gen(function* () {
  const first = yield* Pool;
  const clock = yield* Services.Clock;
  const second = yield* Services.WorkerPool;
  return [first, second, clock];
});
`,
        "built-in.ts": `import { Effect, FileSystem, Path } from "effect";
import { FileSystem as Files } from "effect/FileSystem";
export const program = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const files = yield* Files;
  return [fileSystem, path, files];
});
`,
        "nested.ts": `import { Effect } from "effect";
import { WorkerPool } from "./services.ts";
const work = Effect.succeed(1);
export const program = Effect.gen(function* () {
  const pool = yield* WorkerPool;
  const first = yield* work;
  const second = yield* work;
  const nested = yield* Effect.gen(function* () {
    return yield* WorkerPool;
  });
  return [pool, nested, first, second];
});
`,
        "branches.ts": `import { Effect } from "effect";
import { Clock, WorkerPool } from "./services.ts";
export const endsFirst = (choose: boolean) => Effect.gen(function* () {
  if (choose) {
    const first = yield* WorkerPool;
    return first;
  }
  return yield* WorkerPool;
});
export const choosesOne = (choose: boolean) => Effect.gen(function* () {
  if (choose) {
    yield* WorkerPool;
  } else {
    yield* WorkerPool;
  }
  return choose ? yield* Clock : yield* Clock;
});
export const fallsThrough = (choose: boolean) => Effect.gen(function* () {
  if (choose) {
    yield* WorkerPool;
  }
  return yield* WorkerPool;
});
`,
        "clean.ts": `import { Effect } from "effect";
import { Clock, WorkerPool } from "./services.ts";
export const program = Effect.gen(function* () {
  const pool = yield* WorkerPool;
  const clock = yield* Clock;
  return [pool, clock];
});
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] branches.ts:22:10: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 20:5",
        "error: [checker-queries] built-in.ts:6:17: service-yields RepeatedServiceYield: service FileSystem was already yielded at 4:22",
        "error: [checker-queries] imported.ts:7:18: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 5:17",
      ],
    });
  }),
});
