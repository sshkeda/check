import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject, writtenFiles } from "../shared/checked-project.ts";

const SQL_CLIENT_DECLARATION = "export declare const SqlClient: number;\n";

const SQL_PACKAGES = {
  "sql-legacy/package.json": {
    name: "@effect/sql-legacy",
    type: "module",
    types: "./lib/SqlClient.d.ts",
  },
  "sql-legacy/lib/SqlClient.d.ts": SQL_CLIENT_DECLARATION,
  "sql-aliases/package.json": {
    name: "@effect/sql-aliases",
    type: "module",
    types: "./lib/SqlClient.d.ts",
    exports: { ".": "./lib/SqlClient.d.ts", "./special": "./lib/SqlClient.d.ts" },
  },
  "sql-aliases/lib/SqlClient.d.ts": SQL_CLIENT_DECLARATION,
  "sql-legacy-index/package.json": {
    name: "@effect/sql-legacy-index",
    type: "module",
    types: "./index.d.ts",
  },
  "sql-legacy-index/index.d.ts": 'export * as SqlClient from "./lib/SqlClient.js";\n',
  "sql-legacy-index/lib/SqlClient.d.ts": SQL_CLIENT_DECLARATION,
} as const;

const SOURCES = {
  "src/index.ts": `import * as Legacy from "@effect/sql-legacy";
import * as Special from "@effect/sql-aliases/special";

export const CLIENT = [Legacy.SqlClient, Special.SqlClient];
`,
  "src/through-index.ts": `import { SqlClient } from "@effect/sql-legacy-index";
export const CLIENT = SqlClient.SqlClient;
`,
  "src/other-forms.ts": `import * as Special from "@effect/sql-aliases/special";

const { SqlClient } = Special;
export const CLIENT = [SqlClient, Special["SqlClient"]];
`,
  "src/shadowed.ts": `import * as Legacy from "@effect/sql-legacy";
import * as Special from "@effect/sql-aliases/special";

export const CLIENT = [Special.SqlClient, ((Special: typeof Legacy) => Special.SqlClient)(Legacy)];
`,
} as const;

const usesASqlClient = (location: string, usage: string) =>
  `error: [oxlint] ${location}: sshkeda(no-sql-clients): ${usage} uses a SQL client outside a usesSqlDatabases file`;

export const namesTheWrittenModuleOfASqlClient = Task.make({
  name: "no-sql-clients names the module a SQL client is read through as the import wrote it, and the declaring package for a package without exports",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
        ".gitignore": "node_modules\n",
        ...SOURCES,
      });
      const scope = path.join(project.directory, "node_modules", "@effect");
      const installed = yield* fileSystem.realPath(scope);
      yield* fileSystem.remove(scope);
      yield* fileSystem.makeDirectory(scope);
      for (const entry of yield* fileSystem.readDirectory(installed)) {
        yield* fileSystem.symlink(path.join(installed, entry), path.join(scope, entry));
      }
      yield* writtenFiles(scope, SQL_PACKAGES);
      const { diagnostics } = yield* checkOutput({ ...project, selectors: ["oxlint"] });
      expect(diagnostics.filter((line) => line.includes("sshkeda(no-sql-clients)"))).toEqual([
        usesASqlClient("src/index.ts:1:25", "@effect/sql-legacy"),
        usesASqlClient("src/index.ts:2:26", "@effect/sql-aliases/special"),
        usesASqlClient("src/index.ts:4:24", "SqlClient from @effect/sql-legacy"),
        usesASqlClient("src/index.ts:4:42", "SqlClient from @effect/sql-aliases/special"),
        usesASqlClient("src/other-forms.ts:1:26", "@effect/sql-aliases/special"),
        usesASqlClient("src/other-forms.ts:3:9", "SqlClient from @effect/sql-aliases/special"),
        usesASqlClient("src/other-forms.ts:4:35", "SqlClient from @effect/sql-aliases/special"),
        usesASqlClient("src/shadowed.ts:1:25", "@effect/sql-legacy"),
        usesASqlClient("src/shadowed.ts:2:26", "@effect/sql-aliases/special"),
        usesASqlClient("src/shadowed.ts:4:24", "SqlClient from @effect/sql-aliases/special"),
        usesASqlClient("src/shadowed.ts:4:72", "SqlClient from @effect/sql-legacy"),
        usesASqlClient("src/through-index.ts:1:27", "@effect/sql-legacy-index"),
        usesASqlClient("src/through-index.ts:2:23", "SqlClient from @effect/sql-legacy-index"),
      ]);
    }),
  ),
});
