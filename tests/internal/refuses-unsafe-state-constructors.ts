import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

export const unsafeStateConstructors = Task.make({
  name: "rejects Effect unsafe state constructors by declaration",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/state.ts": `import { Chunk, Deferred, Effect, Latch, PartitionedSemaphore, Ref, Scope, Semaphore, SynchronizedRef, TxChunk, TxRef } from "effect";
import { allocate } from "./forward.ts";
import { makeUnsafe as allocateRef } from "effect/Ref";
const { makeUnsafe: makeLatch } = Latch;
const allocateScope = Scope.makeUnsafe;
const txRef = TxRef.makeUnsafe(Chunk.empty<string>());
export const allocations = [
  Deferred.makeUnsafe<void>(),
  makeLatch(),
  PartitionedSemaphore.makeUnsafe({ permits: 1 }),
  allocateRef(0),
  allocateScope(),
  allocate(1),
  SynchronizedRef["makeUnsafe"](0),
  TxChunk.makeUnsafe(txRef),
];
const makeUnsafe = (value: number) => value;
const local = { makeUnsafe };
export const allowed = [makeUnsafe(1), local.makeUnsafe(1), Ref.make(1), Ref.getUnsafe, Semaphore.make(1)];
export const insideAnEffect = Effect.gen(function* () { return Ref.makeUnsafe(yield* Effect.succeed(0)); });
`,
        "src/forward.ts": 'export { makeUnsafe as allocate } from "effect/Semaphore";\n',
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("UnsafeStateConstructor:"))).toEqual([
      "error: [checker-queries] src/state.ts:6: declared-uses UnsafeStateConstructor: TxRef.makeUnsafe makes the TxRef directly, not as an Effect",
      "error: [checker-queries] src/state.ts:8: declared-uses UnsafeStateConstructor: Deferred.makeUnsafe makes the Deferred directly, not as an Effect",
      "error: [checker-queries] src/state.ts:9: declared-uses UnsafeStateConstructor: Latch.makeUnsafe makes the Latch directly, not as an Effect",
      "error: [checker-queries] src/state.ts:10: declared-uses UnsafeStateConstructor: PartitionedSemaphore.makeUnsafe makes the PartitionedSemaphore directly, not as an Effect",
      "error: [checker-queries] src/state.ts:11: declared-uses UnsafeStateConstructor: Ref.makeUnsafe makes the Ref directly, not as an Effect",
      "error: [checker-queries] src/state.ts:12: declared-uses UnsafeStateConstructor: Scope.makeUnsafe makes the Scope directly, not as an Effect",
      "error: [checker-queries] src/state.ts:13: declared-uses UnsafeStateConstructor: Semaphore.makeUnsafe makes the Semaphore directly, not as an Effect",
      "error: [checker-queries] src/state.ts:14: declared-uses UnsafeStateConstructor: SynchronizedRef.makeUnsafe makes the SynchronizedRef directly, not as an Effect",
      "error: [checker-queries] src/state.ts:15: declared-uses UnsafeStateConstructor: TxChunk.makeUnsafe makes the TxChunk directly, not as an Effect",
      "error: [checker-queries] src/state.ts:20: declared-uses UnsafeStateConstructor: Ref.makeUnsafe makes the Ref directly, not as an Effect",
    ]);
  }),
});

const used = (module: string) =>
  `${module}.makeUnsafe is used as a value, and each call of it makes a ${module} directly, not as an Effect`;

export const refusesUnsafeStateConstructorsPassedAsValues = Task.make({
  name: "rejects an Effect unsafe state constructor used as a value, found by its declaration, whether passed, held in a constant or property, returned or given to new, as well as one that is called",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/counters.ts": `import { Deferred, Latch, Ref } from "effect";
import { makeUnsafe as allocateRef } from "effect/Ref";
export const createCounters = (initial: Iterable<number>) => Array.from(initial, Ref.makeUnsafe);
export const createRefs = (initial: readonly number[]) => initial.map(allocateRef);
export const createSignals = (count: number) => Array.from({ length: count }, () => Deferred.makeUnsafe<void>());
export const makeCounter = Ref.makeUnsafe;
export const factories = { counter: Ref.makeUnsafe };
export const pickFactory = () => Ref.makeUnsafe;
class Holder { public constructor(public readonly create: (value: number) => unknown) {} }
export const holder = new Holder(Ref.makeUnsafe);
const allocateCounter = Ref.makeUnsafe;
export const viaConstant = (initial: readonly number[]) => initial.map(allocateCounter);
const { makeUnsafe: makeLatch } = Latch;
export const latchFactories = [makeLatch, makeLatch()];
const local = { makeUnsafe: (value: number) => value };
export const allowed = (initial: readonly number[]) => [initial.map(local.makeUnsafe), initial.map(Ref.make)];
`,
        "src/shorthand.ts": `import { Latch } from "effect";
import { makeUnsafe } from "effect/Deferred";
export const factories = { makeUnsafe };
const { makeUnsafe: makeOpenLatch } = Latch;
export const latch = makeOpenLatch(true);
`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("UnsafeStateConstructor:"))).toEqual([
      `error: [checker-queries] src/counters.ts:3: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      `error: [checker-queries] src/counters.ts:4: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      "error: [checker-queries] src/counters.ts:5: declared-uses UnsafeStateConstructor: Deferred.makeUnsafe makes the Deferred directly, not as an Effect",
      `error: [checker-queries] src/counters.ts:6: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      `error: [checker-queries] src/counters.ts:7: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      `error: [checker-queries] src/counters.ts:8: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      `error: [checker-queries] src/counters.ts:10: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      `error: [checker-queries] src/counters.ts:12: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
      `error: [checker-queries] src/counters.ts:14: declared-uses UnsafeStateConstructor: ${used("Latch")}`,
      "error: [checker-queries] src/counters.ts:14: declared-uses UnsafeStateConstructor: Latch.makeUnsafe makes the Latch directly, not as an Effect",
      `error: [checker-queries] src/shorthand.ts:3: declared-uses UnsafeStateConstructor: ${used("Deferred")}`,
      "error: [checker-queries] src/shorthand.ts:5: declared-uses UnsafeStateConstructor: Latch.makeUnsafe makes the Latch directly, not as an Effect",
    ]);
  }),
});

export const typeOnlyReferencesAreNotUses = Task.make({
  name: "unsafe state constructors named only in a type, as in import type { makeUnsafe } and typeof makeUnsafe, are not used as values",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "src/registry.ts": `import { Ref } from "effect";
import type { makeUnsafe } from "effect/Ref";
export const has = (factories: ReadonlyMap<string, typeof makeUnsafe>, name: string) => factories.has(name);
export interface Registry { readonly create: typeof makeUnsafe }
export const allocate: typeof makeUnsafe = Ref.makeUnsafe;
`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("UnsafeStateConstructor:"))).toEqual([
      `error: [checker-queries] src/registry.ts:5: declared-uses UnsafeStateConstructor: ${used("Ref")}`,
    ]);
  }),
});
