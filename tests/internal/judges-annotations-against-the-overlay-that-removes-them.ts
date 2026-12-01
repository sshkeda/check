import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

export const anAnnotationKeptForItsTypeChangesTheInferenceOfTheNext = Task.make({
  name: "Check keeps an annotation whose removal would change its type once an earlier annotation it reads is restored, and still reports one beside it whose type stays the same",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "chained.ts": `const source = { value: 1 };
const first: { readonly value: number } = source;
export const second: { value: number } = first;
`,
        "matching.ts": `const source = { value: 1 };
const first: { readonly value: number } = source;
export const second: { value: number } = first;
export const count: number = [second.value].length;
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
        "error: [checker-queries] matching.ts:4:21: inferrable-annotations InferrableTypeAnnotation: count has a type annotation TypeScript can infer",
      ],
    });
  }),
});
