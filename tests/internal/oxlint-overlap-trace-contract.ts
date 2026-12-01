import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem } from "effect";

import { checkOutputWithTranscript, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";
import { traceFileOf } from "../shared/run-task-files.ts";

const spanTimesIn = (trace: string, name: string) => {
  const times = new RegExp(
    `"name":"${name}","kind":\\d+,"startTimeUnixNano":"(?<start>\\d+)","endTimeUnixNano":"(?<end>\\d+)"`,
    "u",
  ).exec(trace)?.groups;
  return { start: BigInt(times?.["start"] ?? "0"), end: BigInt(times?.["end"] ?? "0") };
};

export const runsOxlintAndTheEnumCheckTogether = Task.make({
  name: "the unsafe enum assignment check starts without waiting for oxlint or catch receiver analysis",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        "src/index.ts": "export const MODE = 0;\n",
      });
      const { printed } = yield* checkOutputWithTranscript({ ...project, selectors: ["oxlint"] });
      const trace = yield* fileSystem.readFileString(traceFileOf(printed));
      const lintRules = spanTimesIn(trace, "lint-rules");
      const enumCheck = spanTimesIn(trace, "unsafe-enum-assignments");
      const catchReceivers = spanTimesIn(trace, "classify-catch-receivers");
      expect(lintRules.end).toBeGreaterThan(lintRules.start);
      expect(enumCheck.start).toBeLessThan(lintRules.end);
      expect(lintRules.start).toBeLessThan(enumCheck.end);
      expect(enumCheck.start).toBeLessThan(catchReceivers.start);
    }),
  ),
});
