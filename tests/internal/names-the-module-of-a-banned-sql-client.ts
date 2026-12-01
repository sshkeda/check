import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

export const namesTheModuleOfABannedSqlClient = Task.make({
  name: "no-sql-clients names the public module that declares the SqlClient a file reads, and leaves a local SqlClient alone",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/sqlite-client.ts": `import * as SqlClient from "effect/sql/SqlClient";
export const make = () => SqlClient.SqlClient;
`,
        "src/sql-index.ts": `import { SqlClient } from "effect/sql";
export const make = () => SqlClient.SqlClient;
`,
        "src/look-alike.ts": `const SqlClient = { SqlClient: 1 };
export const make = () => SqlClient.SqlClient;
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("sshkeda(no-sql-clients)"))).toEqual([
      "error: [oxlint] src/sql-index.ts:1:27: sshkeda(no-sql-clients): effect/sql uses a SQL client outside a usesSqlDatabases file",
      "error: [oxlint] src/sql-index.ts:2:27: sshkeda(no-sql-clients): SqlClient from effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
      "error: [oxlint] src/sqlite-client.ts:1:28: sshkeda(no-sql-clients): effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
      "error: [oxlint] src/sqlite-client.ts:2:27: sshkeda(no-sql-clients): SqlClient from effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
    ]);
  }),
});
