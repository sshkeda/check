import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { formattedRepository, formattingAt } from "../shared/formatting-project.ts";

const UNFORMATTED_VALUE = "export   const VALUE=1\n";

export const reportsOnlyTheNewlinePathWhoseLastLineNamesTheFormatConfig = Task.make({
  name: "an unformatted file whose path has a line break and ends in a line named oxfmt.config.ts is reported alone, while the formatted format config is not",
  run: Effect.gen(function* () {
    const output = yield* formattingAt(
      yield* formattedRepository({
        "src/line\noxfmt.config.ts": UNFORMATTED_VALUE,
        "src/index.ts": "export const VALUE = 1;\n",
      }),
    );
    expect(output).toEqual({
      status: 1,
      tasks: {
        formatting: "failed",
        "format-inputs": "passed",
        "bun-fmt": "failed",
        "formatter-files": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        String.raw`error: [bun-fmt] "src/line\noxfmt.config.ts": UnformattedFile: is not formatted`,
      ],
    });
  }).pipe(Effect.scoped),
});
