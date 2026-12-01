import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const SERVICES = `import { Context, Effect } from "effect";
export class WorkerPool extends Context.Service<WorkerPool, { readonly run: Effect.Effect<void> }>()("WorkerPool") {}
`;

export const switchArmsYieldServicesOnSeparatePaths = Task.make({
  name: "Check leaves a service yielded once in each exclusive switch arm alone, and reports one yielded again after a case falls through or after the switch",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "services.ts": SERVICES,
        "arms.ts": `import { Effect } from "effect";
import { WorkerPool } from "./services.ts";
export const returnsInEachArm = (choose: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true:
      return yield* WorkerPool;
    default:
      return yield* WorkerPool;
  }
});
export const breaksInEachArm = (choose: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true: {
      yield* WorkerPool;
      break;
    }
    default: {
      yield* WorkerPool;
      break;
    }
  }
  return choose;
});
export const fallsThrough = (choose: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true:
      yield* WorkerPool;
    default:
      return yield* WorkerPool;
  }
});
export const yieldsAfterTheSwitch = (choose: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true: {
      yield* WorkerPool;
      break;
    }
    default:
  }
  return yield* WorkerPool;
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
        "error: [checker-queries] arms.ts:29:14: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 27:7",
        "error: [checker-queries] arms.ts:40:10: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 35:7",
      ],
    });
  }),
});
