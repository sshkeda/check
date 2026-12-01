import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const BLOCKING_PACKAGE = {
  "node_modules/blocking/package.json": '{ "name": "blocking", "types": "index.d.ts" }\n',
  "node_modules/blocking/index.d.ts": `export declare class Store {
  loadSync(key: string): string;
  load(key: string): Promise<string>;
}
export declare function fetchSync(url: string): string;
export declare const sync: (url: string) => string;
export declare function decodeSync(text: string): string;
export declare function writeFileSync(file: string, text: string): void;
`,
} as const;

export const syncCallsNeedASyncGrant = Task.make({
  name: "check reports synchronous package calls made directly, through destructuring or through an alias",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...BLOCKING_PACKAGE,
        "package.json": `{
  "name": "checked",
  "type": "module",
  "exports": { "./load": "./load.ts", "./other": "./other.ts" }
}
`,
        "load.ts": `import { decodeSync, fetchSync, Store, sync, writeFileSync } from "blocking";
const store = new Store();
export const loaded = store.loadSync("a");
const { loadSync } = store;
export const destructured = loadSync("a");
const fetchNow = fetchSync;
export const fetched = fetchNow("a");
export const later = store.load("a");
export const plain = sync("a");
export const decoded = decodeSync("a");
writeFileSync("a", "b");
const localSync = () => 1;
export const local = localSync();
`,
        "other.ts": `import { Store } from "blocking";
export const loaded = new Store().loadSync("a");
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] load.ts:3: declared-uses SyncCall: Store.loadSync runs synchronously",
        "error: [checker-queries] load.ts:5: declared-uses SyncCall: Store.loadSync runs synchronously",
        "error: [checker-queries] load.ts:7: declared-uses SyncCall: fetchSync runs synchronously",
        "error: [checker-queries] other.ts:2: declared-uses SyncCall: Store.loadSync runs synchronously",
      ],
    });
  }),
});
