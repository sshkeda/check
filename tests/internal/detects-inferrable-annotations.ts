import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const HIDDEN_BOX = `interface HiddenBox { readonly size: number }
export type Box = HiddenBox;
export const makeBox = (): HiddenBox => ({ size: 1 });
`;

export const checkReportsInferrableAnnotations = Task.make({
  name: "Check reports removable annotations on constants and callback returns and leaves the ones TypeScript needs",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "box.ts": HIDDEN_BOX,
        "matching.ts": `const total: number = [1, 2].length;
export const entries: Map<string, number> = new Map([["a", 1]]);
export const doubled = [1, 2].map((value): number => value * 2);
export const labels = [1, 2].map(function (value): string { return String(value); });
export const sizes = [total, entries.size, doubled.length, labels.length];
export const flags: Set<boolean> = new Set([true]);
export const ones = [1, 2].map((): number => 1);
export const counts = [1, 2].map((value): number => { const doubled = value * 2; return doubled; });
enum Level { Low, High }
export const levels: Set<Level> = new Set([Level.Low]);
`,
        "empty-arrays.ts": `declare const b: boolean;
export const pick: [] = b ? [] : [];
export const wrapped: [] = (b ? [] : []);
export const frozen: readonly [] = b ? [] : [];
export const last: [] = (0, []);
export const asserted: [] = (b ? [] : [])!;
export const nested: [] = b ? (b ? [] : []) : [];
export const checked: [] = (b ? [] : []) satisfies [];
export const viaArrow = [1].map((): [] => (b ? [] : []));
export const viaBlock = [1].map((): [] => { return b ? [] : []; });
export const viaComma = [1].map((): [] => (0, []));
`,
        "empty-branches.ts": `declare const results: ReadonlyArray<{ readonly failed: boolean; readonly failure: [string, ...string[]] }>;
export const failures = results.flatMap((result): never[] | [string, ...string[]] =>
  result.failed ? result.failure : [],
);
`,
        "any-neighbors.ts": `declare function g<T>(f: () => T): T;
declare const text: string;
declare const texts: string[];
export const pair = [g((): number => JSON.parse(text)), g((): number => 1)];
export const record = { parsed: [text].map((value): number => JSON.parse(value)), next: [1].map((value): number => value + 1) };
export const chained = texts.map((value): number => JSON.parse(value)).concat([1].map((value): number => value));
export const Holder = class { parsed = [text].map((value): number => JSON.parse(value)); next = [1].map((value): number => value); };
`,
        "needed.ts": `import { makeBox, type Box } from "./box.ts";
export const measured: number = [1].map(() => measured).length;
export const depths = [3].map(function depth(value): number { return value > 0 ? depth(value - 1) : 0; });
export const box: Box = makeBox();
const names: string[] = [];
export const listNames = () => names;
export const lookup: Map<string, number> = new Map();
type Shape = { readonly kind: "circle" } | { readonly kind: "square" };
const describe = (shape: Shape) => shape.kind;
const shapes: Array<Shape> = [{ kind: "circle" }];
export const descriptions = shapes.map(describe);
const severities: Readonly<Record<string, "error" | "off">> = Object.fromEntries(
  ["a"].map((rule): [string, "error" | "off"] => [rule, "error"]),
);
export const severity = severities["a"];
type Status = "idle" | "running";
export const status: Status = "idle";
export const REPLACEMENTS: ReadonlyMap<string, string> = new Map([["a", "b"]]);
export const pairs = ["a"].map((name): [string, "error"] => [name, "error"]);
const readLabel = () => "label";
export const LABEL: string | number = readLabel();
export const labelText = String(LABEL);
export const none: [] = [];
`,
        "out-of-scope.ts": `let count: number = [1].length;
declare const VERSION: string;
export const greeting: string = \`version \${VERSION}\`;
export const ready: boolean = !count;
export const read = (value: string): string => value;
export const numbers = [1, "a"].filter((value): value is number => typeof value === "number");
export const LIMITS: Readonly<Record<string, number>> = { retries: 3 };
count += numbers.length + read(greeting).length + Number(ready);
`,
        "real-any.ts": `export const counters = [1].map((value): { any: number } => ({ any: value }));
const pickMode = (loose: boolean) => (loose ? "any" : "none");
export const modes = [true].map((loose): "any" | "none" => pickMode(loose));
export const parsed = ["1"].map((text): number => JSON.parse(text));
export const loose = [1].map((value): Array<number> => JSON.parse(String(value)));
`,
        "ids.ts": `export const ids: string[] = [];
export const total: number = [1, 2].length;
`,
        "uses-ids.ts": `import { ids } from "./ids.ts";\nids.push("a");\n`,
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
        "error: [checker-queries] any-neighbors.ts:4:63: inferrable-annotations InferrableTypeAnnotation: the callback passed to g has a return type annotation TypeScript can infer",
        "error: [checker-queries] any-neighbors.ts:5:106: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] any-neighbors.ts:6:96: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] any-neighbors.ts:7:114: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] empty-arrays.ts:8:23: inferrable-annotations InferrableTypeAnnotation: checked has a type annotation TypeScript can infer",
        "error: [checker-queries] empty-branches.ts:2:51: inferrable-annotations InferrableTypeAnnotation: the callback passed to flatMap has a return type annotation TypeScript can infer",
        "error: [checker-queries] ids.ts:2:21: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:1:14: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:2:23: inferrable-annotations InferrableTypeAnnotation: entries has a type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:3:44: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:4:52: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:6:21: inferrable-annotations InferrableTypeAnnotation: flags has a type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:7:36: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:8:43: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] matching.ts:10:22: inferrable-annotations InferrableTypeAnnotation: levels has a type annotation TypeScript can infer",
        "error: [checker-queries] real-any.ts:1:42: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
        "error: [checker-queries] real-any.ts:3:42: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
      ],
    });
  }),
});
