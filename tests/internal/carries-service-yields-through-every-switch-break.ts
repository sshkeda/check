import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const SERVICES = `import { Context, Effect } from "effect";
export class WorkerPool extends Context.Service<WorkerPool, { readonly run: Effect.Effect<void> }>()("WorkerPool") {}
`;

export const switchBreaksCarryServiceYields = Task.make({
  name: "Check carries the services yielded before every break that leaves a switch, at any depth inside an arm, to the code after the switch",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "services.ts": SERVICES,
        "breaks.ts": `import { Effect } from "effect";
import { WorkerPool } from "./services.ts";
export const breaksEarly = (choose: boolean, early: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true:
      if (early) {
        yield* WorkerPool;
        break;
      }
      return choose;
    default:
      return choose;
  }
  return yield* WorkerPool;
});
export const breaksFromABlock = (choose: boolean, early: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true: {
      yield* WorkerPool;
      if (early) {
        break;
      }
      return choose;
    }
    default:
  }
  return yield* WorkerPool;
});
export const breaksBeforeTheYield = (choose: boolean, early: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true:
      if (early) {
        break;
      }
      yield* WorkerPool;
      return choose;
    default:
      return choose;
  }
  return yield* WorkerPool;
});
export const breaksOutOfAnInnerSwitch = (choose: boolean, early: boolean) => Effect.gen(function* () {
  switch (choose) {
    case true:
      switch (early) {
        case true:
          yield* WorkerPool;
          break;
        default:
      }
      return choose;
    default:
      return choose;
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
        "error: [checker-queries] breaks.ts:14:10: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 7:9",
        "error: [checker-queries] breaks.ts:27:10: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 19:7",
      ],
    });
  }),
});
