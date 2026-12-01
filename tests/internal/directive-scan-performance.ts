import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Duration, Effect, FileSystem, Path } from "effect";

import { disableDirectivesIn } from "../../src/lib/tasks/lib/refuse-disable-directives/internal/find-disable-directives.ts";

const DIRECTIVES_IN_A_LARGE_FILE = 25_000;
const MOST_MILLISECONDS_TO_SCAN_A_LARGE_FILE = 5000;
const LINES_PER_DIRECTIVE = 2;

export const directivesTaskCountsLinesOncePerFile = Task.make({
  name: "the directives task reports the line of each of 25,000 directives in a 50,000-line file in under 5 seconds",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const file = path.join(directory, "main.ts");
    yield* fileSystem.writeFileString(
      file,
      Array.from(
        { length: DIRECTIVES_IN_A_LARGE_FILE },
        (_directive, index) =>
          `// oxlint-disable-next-line no-console\nexport const VALUE_${index} = ${index};\n`,
      ).join(""),
    );
    const [elapsed, violations] = yield* Effect.timed(disableDirectivesIn(file));
    expect(violations.map(({ location }) => location)).toEqual(
      Array.from(
        { length: DIRECTIVES_IN_A_LARGE_FILE },
        (_directive, index) => `${file}:${index * LINES_PER_DIRECTIVE + 1}`,
      ),
    );
    expect(Duration.toMillis(elapsed)).toBeLessThan(MOST_MILLISECONDS_TO_SCAN_A_LARGE_FILE);
  }).pipe(Effect.scoped),
});
