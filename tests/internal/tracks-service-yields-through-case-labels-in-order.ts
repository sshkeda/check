import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const SERVICES = `import { Context } from "effect";

export class WorkerPool extends Context.Service<WorkerPool, { readonly mode: number }>()("WorkerPool") {}
`;

const pickWith = (clauses: string) => `import { Effect } from "effect";

import { WorkerPool } from "./services.ts";

export const pick = (mode: number) =>
  Effect.gen(function* () {
    switch (mode) {
${clauses}
    }
    return mode;
  });
`;

const ROWS = [
  {
    row: "first-label-then-default",
    clauses: `      case (yield* WorkerPool).mode:
        break;
      default:
        yield* WorkerPool;
        break;`,
    reports: [{ at: "11:9", first: "8:13", by: "4.5.2 and 5.0" }],
  },
  {
    row: "second-label-then-default",
    clauses: `      case 1:
        break;
      case (yield* WorkerPool).mode:
        break;
      default:
        yield* WorkerPool;
        break;`,
    reports: [{ at: "13:9", first: "10:13", by: "4.5.2 and 5.0" }],
  },
  {
    row: "fall-through-without-label-yield",
    clauses: `      case 1:
        yield* WorkerPool;
      case 2:
        yield* WorkerPool;
        break;`,
    reports: [{ at: "11:9", first: "9:9", by: "4.5.2 and 5.0" }],
  },
  {
    row: "fall-through-skips-a-label-yield",
    clauses: `      case 1:
        yield* WorkerPool;
      case (yield* WorkerPool).mode:
        break;`,
    reports: [{ at: "10:13", first: "9:9", by: "4.5.2 only" }],
  },
  {
    row: "fall-through-into-a-label-yield-body",
    clauses: `      case 1:
        break;
      case (yield* WorkerPool).mode:
        yield* WorkerPool;
        break;`,
    reports: [{ at: "11:9", first: "10:13", by: "4.5.2 and 5.0" }],
  },
  {
    row: "default-in-the-middle",
    clauses: `      case 1:
        break;
      default:
        yield* WorkerPool;
        break;
      case (yield* WorkerPool).mode:
        break;`,
    reports: [
      { at: "13:13", first: "11:9", by: "4.5.2 only" },
      { at: "11:9", first: "13:13", by: "5.0 only" },
    ],
  },
  {
    row: "no-default",
    clauses: `      case (yield* WorkerPool).mode:
        break;
      case 2:
        yield* WorkerPool;
        break;`,
    reports: [{ at: "11:9", first: "8:13", by: "4.5.2 and 5.0" }],
  },
  {
    row: "matched-label-then-break",
    clauses: `      case (yield* WorkerPool).mode:
        break;
      case 2:
        break;`,
    reports: [],
  },
] as const;

export const caseLabelsYieldServicesInJavaScriptOrder = Task.make({
  name: "Check carries a service yielded in a case label that does not match to the later labels and to the default, and carries a body that falls through to the next body without its label, in the order JavaScript runs them",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "services.ts": SERVICES,
        ...Object.fromEntries(ROWS.map(({ row, clauses }) => [`${row}.ts`, pickWith(clauses)])),
      },
    });
    const expected = ROWS.flatMap(({ row, reports }) =>
      reports.flatMap(({ at, first, by }) =>
        by === "4.5.2 only"
          ? []
          : [
              `error: [checker-queries] ${row}.ts:${at}: service-yields RepeatedServiceYield: service WorkerPool was already yielded at ${first}`,
            ],
      ),
    );
    expect(output.diagnostics).toEqual(expected.toSorted());
  }),
});
