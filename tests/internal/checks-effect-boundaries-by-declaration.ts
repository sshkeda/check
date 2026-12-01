import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";

export const effectBoundaryDeclarations = Task.make({
  name: "Check uses declarations for Effect callbacks, library failures and SQL services",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/callbacks.ts": `import { Effect } from "effect";
import { tryPromise as fromPromise, sync as fromSync } from "effect/Effect";
const capture = (value: { count: number }) => String(value.count);
fromPromise({ try: () => Promise.resolve("ok"), catch: (failure: unknown) => String(failure) });
const dispatch = (options: { catch: (cause: unknown) => string }) => options;
dispatch({ catch: (cause: unknown) => String(cause) });
const state = { count: 0 };
fromSync(() => { state.count++; });
const timing = { count: 0 };
Effect.fn("timed")(function* () { timing.count++; yield* Effect.void; });
const other = { count: 0 };
const local = { isEffect: (run: () => void) => run, runWith: () => (run: () => void) => run };
local.isEffect(() => { other.count++; });
local.runWith()(() => { other.count++; });
Effect.isEffect(() => { other.count++; });
capture(other);
`,
        "src/recoveries.ts": `import { Effect } from "effect";
import { PlatformError as HostError } from "effect/PlatformError";
import { Data } from "effect";
import { CommandFailed as ProcessFailed } from "@sshkeda/task/errors";

export const read = (job: Effect.Effect<string, HostError>) =>
  job.pipe(Effect.catchTag("PlatformError", () => Effect.succeed("hidden")));
export const run = (job: Effect.Effect<string, ProcessFailed>) =>
  Effect.catchTag(job, "CommandFailed", () => Effect.succeed("hidden"));

class DomainError extends Data.TaggedError("DomainError") {}
class RemoteCommandFailed extends Data.TaggedError("CommandFailed") {}
export const domain = (job: Effect.Effect<string, DomainError | RemoteCommandFailed>) =>
  job.pipe(Effect.catchTags({ DomainError: () => Effect.succeed("domain"), CommandFailed: () => Effect.succeed("domain") }));
`,
        "src/forward-sql.ts": 'export { SqlClient as Connector } from "effect/sql/SqlClient";\n',
        "src/database.ts":
          'import { Connector as Database } from "./forward-sql.ts";\nexport const connect = Database;',
        "src/granted.ts":
          'import { Connector as Database } from "./forward-sql.ts";\nexport const connect = Database;',
        "src/lookalike.ts": 'import { SqlClient } from "email";\nexport const connect = SqlClient;',
        "node_modules/email/package.json": { name: "email", types: "index.d.ts" },
        "node_modules/email/index.d.ts": "export declare class SqlClient {}",
        "oxlint.config.ts": lintConfigSource(
          '{ "src/granted.ts": { permissions: ["usesSqlDatabases"] } }',
        ),
      },
    });
    expect(
      diagnostics
        .filter((line) =>
          /sshkeda\(no-(?:fixed-fallbacks|shared-holders|sql-clients|unknown-boundaries)\)/u.test(
            line,
          ),
        )
        .map((line) => line.replace(/:\d+:\d+:/u, ":")),
    ).toEqual([
      "error: [oxlint] src/callbacks.ts: sshkeda(no-unknown-boundaries): parameter cause is typed unknown",
      "error: [oxlint] src/callbacks.ts: sshkeda(no-shared-holders): state is written inside a function passed to Effect.sync, which can run it concurrently or later",
      "error: [oxlint] src/callbacks.ts: sshkeda(no-shared-holders): timing is written inside a function passed to Effect.fn, which can run it concurrently or later",
      "error: [oxlint] src/database.ts: sshkeda(no-sql-clients): SqlClient from effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
      'error: [oxlint] src/recoveries.ts: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value "hidden" and never reads the failure',
      'error: [oxlint] src/recoveries.ts: sshkeda(no-fixed-fallbacks): Effect.catchTag answers CommandFailed with the fixed value "hidden" and never reads the failure',
    ]);
  }),
});
