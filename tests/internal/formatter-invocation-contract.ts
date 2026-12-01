import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { encodeFixtureJson, PLUGIN } from "../shared/checked-project.ts";
import { formattedRepository, formattingAt } from "../shared/formatting-project.ts";

const INDEX_DIGITS = 2;
const RUN_COUNT = 3;
const FORMATTED_VALUE = "export const VALUE = 1;\n";

const shimThatRuns = (directory: string, statements: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    yield* fileSystem.writeFileString(
      path.join(directory, "node_modules/@sshkeda/check/index.js"),
      `${statements}\nexport { FORMAT_CONFIG, lintConfig } from ${yield* encodeFixtureJson(PLUGIN)};\n`,
    );
  });

export const passesFilesInTheOrderOfTheListing = Task.make({
  name: "bun fmt gets ./oxfmt.config.ts once and then the listed files in the order of the listing, the same on every run",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const files = Array.from(
      { length: 60 },
      (_slot, index) => `src/file-${String(index).padStart(INDEX_DIGITS, "0")}.ts`,
    );
    const { directory, taskStateDirectory } = yield* formattedRepository(
      Object.fromEntries(files.map((file) => [file, FORMATTED_VALUE])),
    );
    const argumentsFile = path.join(path.dirname(directory), "arguments.jsonl");
    yield* shimThatRuns(
      directory,
      `import { appendFileSync } from "node:fs";\nappendFileSync(${yield* encodeFixtureJson(argumentsFile)}, JSON.stringify(process.argv.filter((argument) => argument.startsWith("./"))) + "\\n");`,
    );
    const outputs = yield* Effect.forEach(Array.from({ length: RUN_COUNT }), () =>
      formattingAt({ directory, taskStateDirectory }).pipe(Effect.map(({ status }) => status)),
    );
    expect(outputs).toEqual([0, 0, 0]);
    const runs = (yield* fileSystem.readFileString(argumentsFile))
      .split("\n")
      .filter((line) => line !== "");
    const expected = yield* encodeFixtureJson(
      ["oxfmt.config.ts", ".gitignore", "package.json", ...files].map((file) => `./${file}`),
    );
    expect(runs.length).toBeGreaterThanOrEqual(RUN_COUNT);
    expect([...new Set(runs)]).toEqual([expected]);
  }).pipe(Effect.scoped),
});
