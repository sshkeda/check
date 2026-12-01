import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const isAboutTestingHelpersOrReExports = (line: string) =>
  line.includes("sshkeda(no-testing-helpers):") || line.includes("sshkeda(no-re-exports):");

export const reportsATestingHelperReExportOnce = Task.make({
  name: "a named or star re-export of an Effect testing helper that no-re-exports reports gets that one finding, while an import of the helper and a re-export in an index file, which no-re-exports leaves alone, still get the testing-helper finding",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/named.ts": 'export { TestClock } from "effect/testing";\n',
        "src/star.ts": 'export * from "effect/testing";\n',
        "src/namespace.ts": 'export * as Testing from "effect/testing";\n',
        "src/imported.ts":
          'import { TestClock } from "effect/testing";\n\nexport const LAYERS = [TestClock.layer];\n',
        "src/entry/index.ts": 'export { TestClock } from "effect/testing";\n',
        "src/entry/namespace/index.ts": 'export * as Testing from "effect/testing";\n',
      },
    });
    expect(diagnostics.filter((line) => isAboutTestingHelpersOrReExports(line))).toEqual([
      "error: [oxlint] src/entry/index.ts:1:27: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
      "error: [oxlint] src/entry/namespace/index.ts:1:26: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
      "error: [oxlint] src/imported.ts:1:27: sshkeda(no-testing-helpers): uses Effect's testing helper effect/testing outside tests/",
      "error: [oxlint] src/named.ts:1:1: sshkeda(no-re-exports): export from effect/testing re-exports another module",
      "error: [oxlint] src/namespace.ts:1:1: sshkeda(no-re-exports): export * as Testing from effect/testing re-exports another module",
      "error: [oxlint] src/star.ts:1:1: sshkeda(no-re-exports): export * from effect/testing re-exports another module",
    ]);
  }),
});
