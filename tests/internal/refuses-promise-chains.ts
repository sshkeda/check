import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

export const checkReportsPromiseChains = Task.make({
  name: "Check reports native Promise and thenable calls, including computed and optional methods",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "scripts/run.ts": 'import "../tests/native.ts";\n',
        "native/a.ts":
          "export const settle = (promise: Promise<number>) => {\n  void promise.then((value) => value + 1);\n  void promise.catch(() => 0);\n  void promise.finally(() => undefined);\n};\n",
        "native/b.ts":
          'export const length = fetch("https://example.com")\n  .then((response) => response.text())\n  .then((text) => text.length)\n  .catch(() => 0);\n',
        "native/c.ts":
          'import { Effect } from "effect";\nconst load = () => Promise.resolve(1);\nexport const loaded = Effect.tryPromise({\n  try: () => load().then((value) => value + 1),\n  catch: () => "failed",\n});\n',
        "native/d.ts":
          'export const later = (promise: Promise<number> | undefined) => promise?.then((value) => value);\nexport const maybe = (promise: Promise<number>) => promise.then?.((value) => value);\nexport const keyed = (promise: Promise<number>) => promise["then"]((value) => value);\n',
        "tests/native.ts": "export const settled = Promise.resolve(1).finally(() => undefined);\n",
        "thenables/a.ts":
          "class Query {\n  then(onFulfilled: (rows: readonly string[]) => void) {\n    onFulfilled([]);\n  }\n}\nexport const rows = new Query().then(() => undefined);\n",
        "thenables/b.ts":
          "class Pending extends Promise<number> {}\nexport const settle = (pending: Pending) => pending.finally(() => undefined);\n",
        "thenables/c.ts":
          "export const settle = (value: Promise<number> | { readonly finally: (handler: () => void) => void }) =>\n  value.finally(() => undefined);\n",
        "thenables/d.ts":
          "export const format = (promise: Partial<PromiseLike<number>>) => promise.then?.(String);\n",
        "computed/a.ts":
          'const method = "then";\nexport const keyed = (promise: Promise<number>) => promise[method](String);\nexport const either = (promise: Promise<number>, key: "catch") => promise[key](() => 0);\n',
        "computed/b.ts":
          "export const first = (calls: readonly (() => number)[]) => calls[0]?.();\nexport const read = (record: Record<string, () => number>, key: string) => record[key]?.();\nexport const loose = (promise: Promise<number> & Record<string, () => void>, key: string) => promise[key]?.();\n",
        "other-values/a.ts":
          'import { Effect, Stream } from "effect";\nexport const direct = Effect.catch(Effect.fail("failure"), () => Effect.succeed(0));\nexport const piped = Effect.fail("failure").pipe(Effect.catch(() => Effect.succeed(0)));\nexport const stream = Stream.fail("failure").pipe(Stream.catch(() => Stream.empty));\n',
        "other-values/b.ts":
          'import { Effect as Work } from "effect";\nexport const renamed = Work.catch(Work.fail("failure"), () => Work.succeed(0));\n',
        "other-values/c.ts":
          'import * as Effect from "effect/Effect";\nexport const namespaced = Effect.fail("failure").pipe(Effect.catch(() => Effect.succeed(0)));\n',
        "other-values/d.ts":
          "const handler = { catch: (fallback: number) => fallback, finally: () => undefined };\nexport const caught = handler.catch(1);\nexport const finished = handler.finally();\n",
        "other-values/e.ts":
          'class TextSchema {\n  catch(fallback: string) {\n    return fallback;\n  }\n}\nexport const schema = new TextSchema().catch("default");\n',
        "other-values/f.ts":
          "export const loose = (value: any) => value.then(() => 0);\nexport const unresolved = () => missing.then(() => 0);\n",
        "shared-receiver/a.ts":
          "export const pending = Promise.resolve(1);\nvoid pending.then(String);\nvoid pending.catch(String);\n",
        "shared-receiver/b.ts":
          'import { pending } from "./a.ts";\nvoid pending.finally(() => undefined);\n',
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
        "error: [checker-queries] computed/a.ts:2:60: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] computed/a.ts:3:75: promise-chains PromiseChained: catch is called on a Promise",
        "error: [checker-queries] native/a.ts:2:16: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] native/a.ts:3:16: promise-chains PromiseChained: catch is called on a Promise",
        "error: [checker-queries] native/a.ts:4:16: promise-chains PromiseChained: finally is called on a Promise",
        "error: [checker-queries] native/b.ts:2:4: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] native/b.ts:3:4: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] native/b.ts:4:4: promise-chains PromiseChained: catch is called on a Promise",
        "error: [checker-queries] native/c.ts:4:21: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] native/d.ts:1:73: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] native/d.ts:2:60: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] native/d.ts:3:60: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] shared-receiver/a.ts:2:14: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] shared-receiver/a.ts:3:14: promise-chains PromiseChained: catch is called on a Promise",
        "error: [checker-queries] shared-receiver/b.ts:2:14: promise-chains PromiseChained: finally is called on a Promise",
        "error: [checker-queries] tests/native.ts:1:43: promise-chains PromiseChained: finally is called on a Promise",
        "error: [checker-queries] thenables/a.ts:6:33: promise-chains PromiseChained: then is called on a Promise",
        "error: [checker-queries] thenables/b.ts:2:53: promise-chains PromiseChained: finally is called on a Promise",
        "error: [checker-queries] thenables/c.ts:2:9: promise-chains PromiseChained: finally is called on a Promise",
        "error: [checker-queries] thenables/d.ts:1:74: promise-chains PromiseChained: then is called on a Promise",
      ],
    });
  }),
});
