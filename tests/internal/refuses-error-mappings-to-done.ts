import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const IMPORTS = 'import { Cause, Effect, Stream } from "effect";\n';

const TAGGED_FAILURE = `import { Schema } from "effect";\nclass LineUnreadable extends Schema.TaggedError<LineUnreadable>()("LineUnreadable", {}) {}\nconst failing = Stream.fail(new LineUnreadable());\n`;

export const checkReportsErrorMappingsToDone = Task.make({
  name: "Check reports error mappings and recovery handlers that can fail with Cause.Done",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "mappings/a.ts": `${IMPORTS}export const ended = Stream.fail("failure").pipe(Stream.mapError(() => Cause.Done()), Stream.runDrain);\n`,
        "mappings/b.ts": `${IMPORTS}export const ended = Stream.fromEffectRepeat(Effect.fail("failure").pipe(Effect.mapError(() => Cause.Done()))).pipe(Stream.runDrain);\n`,
        "mappings/c.ts": `${IMPORTS}const toDone = () => Cause.Done();\nexport const ended = Stream.mapError(Stream.fail("failure"), toDone);\n`,
        "mappings/d.ts": `${IMPORTS}export const ended = Stream.fail("failure").pipe(Stream.mapError((error) => (error.length > 0 ? Cause.Done() : new Error(error))));\n`,
        "mappings/e.ts": `${IMPORTS}export const ended = Effect.fail("failure").pipe(Effect.mapBoth({ onFailure: () => Cause.Done(), onSuccess: (value) => value }));\n`,
        "mappings/f.ts": `${IMPORTS}export const mapped = Stream.fail("failure").pipe(Stream.mapError((error) => new Error(error)));\nexport const kept = Effect.fail("failure").pipe(Effect.mapError((error) => error.length));\n`,
        "recoveries/a.ts": `${IMPORTS}${TAGGED_FAILURE}export const ended = failing.pipe(Stream.catchTag("LineUnreadable", () => Stream.fail(Cause.Done())));\n`,
        "recoveries/b.ts": `${IMPORTS}${TAGGED_FAILURE}export const ended = Stream.catchTag(failing, "LineUnreadable", () => Stream.fail(Cause.Done()));\n`,
        "recoveries/c.ts": `${IMPORTS}${TAGGED_FAILURE}export const ended = Stream.fromEffectRepeat(Effect.fail(new LineUnreadable()).pipe(Effect.catchTag("LineUnreadable", () => Effect.fail(Cause.Done()))));\n`,
        "recoveries/d.ts": `${IMPORTS}${TAGGED_FAILURE}export const ended = Stream.fromEffectRepeat(Effect.fail(new LineUnreadable()).pipe(Effect.catchTags({ LineUnreadable: () => Effect.fail(Cause.Done()) })));\n`,
        "recoveries/e.ts": `${IMPORTS}${TAGGED_FAILURE}export const ended = failing.pipe(Stream.catch(() => Stream.fail(Cause.Done())));\n`,
        "recoveries/f.ts": `${IMPORTS}${TAGGED_FAILURE}export const recovered = failing.pipe(Stream.catchTag("LineUnreadable", () => Stream.empty));\nexport const failed = Effect.fail(new LineUnreadable()).pipe(Effect.catch(() => Effect.fail("failure")));\n`,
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
        "error: [checker-queries] mappings/a.ts:2:50: error-mappings ErrorMappedToDone: Stream.mapError can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] mappings/b.ts:2:74: error-mappings ErrorMappedToDone: Effect.mapError can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] mappings/c.ts:3:22: error-mappings ErrorMappedToDone: Stream.mapError can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] mappings/d.ts:2:50: error-mappings ErrorMappedToDone: Stream.mapError can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] mappings/e.ts:2:50: error-mappings ErrorMappedToDone: Effect.mapBoth can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] recoveries/a.ts:5:35: error-mappings ErrorMappedToDone: Stream.catchTag can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] recoveries/b.ts:5:22: error-mappings ErrorMappedToDone: Stream.catchTag can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] recoveries/c.ts:5:85: error-mappings ErrorMappedToDone: Effect.catchTag can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] recoveries/d.ts:5:85: error-mappings ErrorMappedToDone: Effect.catchTags can map a failure to Cause.Done, which ends a stream as if it completed",
        "error: [checker-queries] recoveries/e.ts:5:35: error-mappings ErrorMappedToDone: Stream.catch can map a failure to Cause.Done, which ends a stream as if it completed",
      ],
    });
  }),
});
