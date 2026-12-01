import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject, writtenFiles } from "../shared/checked-project.ts";

const SQL_CLIENT_DECLARATION = "export declare const SqlClient: number;\n";

const RE_EXPORTED_SQL_CLIENT = `export { SqlClient } from "@effect/sql-aliases/special";
`;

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
  "sql-default/package.json": {
    name: "@effect/sql-default",
    type: "module",
    types: "./lib/SqlClient.d.ts",
    exports: { ".": "./lib/SqlClient.d.ts" },
  },
  "sql-default/lib/SqlClient.d.ts": `declare const client: { readonly SqlClient: number };
export default client;
`,
  "sql-legacy-index/package.json": {
    name: "@effect/sql-legacy-index",
    type: "module",
    types: "./index.d.ts",
  },
  "sql-legacy-index/index.d.ts": 'export * as SqlClient from "./lib/SqlClient.js";\n',
  "sql-legacy-index/lib/SqlClient.d.ts": SQL_CLIENT_DECLARATION,
} as const;

const RE_EXPORTING_PACKAGE = {
  "db-kit/package.json": {
    name: "db-kit",
    type: "module",
    exports: { ".": "./index.d.ts", "./sub": "./sub.d.ts" },
  },
  "db-kit/index.d.ts": RE_EXPORTED_SQL_CLIENT,
  "db-kit/sub.d.ts": RE_EXPORTED_SQL_CLIENT,
} as const;

const LOCAL_FILES = {
  "src/local.ts": RE_EXPORTED_SQL_CLIENT,
  "src/local-default.ts": `export { default } from "@effect/sql-default";
`,
  "src/local-star.ts": `export * from "@effect/sql-aliases/special";
`,
  "src/forward-sql.ts": 'export { SqlClient as Connector } from "effect/sql/SqlClient";\n',
} as const;

const FORMS = [
  {
    file: "src/bare-namespace.ts",
    source: `import * as Sql from "@effect/sql-aliases";
export const CLIENT = Sql.SqlClient;
`,
    reports: [
      { at: "1:22", usage: "@effect/sql-aliases" },
      { at: "2:23", usage: "SqlClient from @effect/sql-aliases" },
    ],
  },
  {
    file: "src/database.ts",
    source:
      'import { Connector as Database } from "./forward-sql.ts";\nexport const connect = Database;',
    reports: [
      { at: "1:10", usage: "SqlClient from effect/sql/SqlClient", reportedOnlySince5: true },
    ],
  },
  {
    file: "src/default-import.ts",
    source: `import Client from "@effect/sql-default";
export const CLIENT = Client.SqlClient;
`,
    reports: [
      { at: "1:20", usage: "@effect/sql-default" },
      { at: "2:23", usage: "SqlClient from @effect/sql-default" },
    ],
  },
  {
    file: "src/default-named.ts",
    source: `import { default as Client } from "./local-default.ts";
export const CLIENT = Client.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from ./local-default.ts" }],
  },
  {
    file: "src/destructured-private.ts",
    source: `import * as Private from "#sql";

const { SqlClient } = Private;
export const CLIENT = SqlClient;
`,
    reports: [{ at: "3:9", usage: "SqlClient from #sql" }],
  },
  {
    file: "src/destructured.ts",
    source: `import * as Local from "./local.ts";

const { SqlClient } = Local;
export const CLIENT = SqlClient;
`,
    reports: [{ at: "3:9", usage: "SqlClient from ./local.ts" }],
  },
  {
    file: "src/element.ts",
    source: `import * as Local from "./local.ts";
export const CLIENT = Local["SqlClient"];
`,
    reports: [{ at: "2:23", usage: "SqlClient from ./local.ts" }],
  },
  {
    file: "src/package-named.ts",
    source: `import { SqlClient } from "db-kit";
export const CLIENT = SqlClient;
`,
    reports: [{ at: "1:10", usage: "SqlClient from db-kit" }],
  },
  {
    file: "src/package-namespace.ts",
    source: `import * as Kit from "db-kit";
export const CLIENT = Kit.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from db-kit" }],
  },
  {
    file: "src/package-subpath-named.ts",
    source: `import { SqlClient } from "db-kit/sub";
export const CLIENT = SqlClient;
`,
    reports: [{ at: "1:10", usage: "SqlClient from db-kit/sub" }],
  },
  {
    file: "src/package-subpath-namespace.ts",
    source: `import * as Kit from "db-kit/sub";
export const CLIENT = Kit.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from db-kit/sub" }],
  },
  {
    file: "src/private-local-namespace.ts",
    source: `import * as Private from "#local";
export const CLIENT = Private.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from #local" }],
  },
  {
    file: "src/private-named.ts",
    source: `import { SqlClient } from "#sql";
export const CLIENT = SqlClient;
`,
    reports: [{ at: "1:10", usage: "SqlClient from #sql" }],
  },
  {
    file: "src/private-namespace.ts",
    source: `import * as Private from "#sql";
export const CLIENT = Private.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from #sql" }],
  },
  {
    file: "src/private-renamed.ts",
    source: `import { SqlClient as Client } from "#sql";
export const CLIENT = Client;
`,
    reports: [{ at: "1:10", usage: "SqlClient from #sql" }],
  },
  {
    file: "src/relative-default.ts",
    source: `import Client from "./local-default.ts";
export const CLIENT = Client.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from ./local-default.ts" }],
  },
  {
    file: "src/relative-named.ts",
    source: `import { SqlClient } from "./local.ts";
export const CLIENT = SqlClient;
`,
    reports: [{ at: "1:10", usage: "SqlClient from ./local.ts" }],
  },
  {
    file: "src/relative-namespace.ts",
    source: `import * as Local from "./local.ts";
export const CLIENT = Local.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from ./local.ts" }],
  },
  {
    file: "src/relative-renamed.ts",
    source: `import { SqlClient as Client } from "./local.ts";
export const CLIENT = Client;
`,
    reports: [{ at: "1:10", usage: "SqlClient from ./local.ts" }],
  },
  {
    file: "src/shadowed.ts",
    source: `import * as Legacy from "@effect/sql-legacy";
import * as Special from "@effect/sql-aliases/special";

export const CLIENT = [Special.SqlClient, ((Special: typeof Legacy) => Special.SqlClient)(Legacy)];
`,
    reports: [
      { at: "1:25", usage: "@effect/sql-legacy" },
      { at: "2:26", usage: "@effect/sql-aliases/special" },
      { at: "4:24", usage: "SqlClient from @effect/sql-aliases/special" },
      { at: "4:72", usage: "SqlClient from @effect/sql-legacy", reportedOnlySince5: true },
    ],
  },
  {
    file: "src/star-named.ts",
    source: `import { SqlClient } from "./local-star.ts";
export const CLIENT = SqlClient;
`,
    reports: [{ at: "1:10", usage: "SqlClient from ./local-star.ts" }],
  },
  {
    file: "src/star-namespace.ts",
    source: `import * as Local from "./local-star.ts";
export const CLIENT = Local.SqlClient;
`,
    reports: [{ at: "2:23", usage: "SqlClient from ./local-star.ts" }],
  },
  {
    file: "src/subpath-named.ts",
    source: `import { SqlClient } from "@effect/sql-aliases/special";
export const CLIENT = SqlClient;
`,
    reports: [{ at: "1:27", usage: "@effect/sql-aliases/special" }],
  },
  {
    file: "src/subpath-namespace.ts",
    source: `import * as Sql from "@effect/sql-aliases/special";
export const CLIENT = Sql.SqlClient;
`,
    reports: [
      { at: "1:22", usage: "@effect/sql-aliases/special" },
      { at: "2:23", usage: "SqlClient from @effect/sql-aliases/special" },
    ],
  },
  {
    file: "src/through-index.ts",
    source: `import { SqlClient } from "@effect/sql-legacy-index";
export const CLIENT = SqlClient.SqlClient;
`,
    reports: [
      { at: "1:27", usage: "@effect/sql-legacy-index" },
      { at: "2:23", usage: "SqlClient from @effect/sql-legacy-index", reportedOnlySince5: true },
    ],
  },
  {
    file: "src/through-named.ts",
    source: `import { SqlClient } from "effect/sql";
export const CLIENT = SqlClient.SqlClient;
`,
    reports: [
      { at: "1:27", usage: "effect/sql" },
      { at: "2:23", usage: "SqlClient from effect/sql/SqlClient", reportedOnlySince5: true },
    ],
  },
  {
    file: "src/wrapped-destructured.ts",
    source: `import * as Local from "./local.ts";

const { SqlClient } = Local as typeof Local;
export const CLIENT = SqlClient;
`,
    reports: [{ at: "3:9", usage: "SqlClient from ./local.ts" }],
  },
  {
    file: "src/wrapped.ts",
    source: `import * as Local from "./local.ts";
export const CLIENT = [(Local).SqlClient, (Local as typeof Local).SqlClient, Local!.SqlClient, (Local satisfies typeof Local).SqlClient, (<typeof Local>Local).SqlClient];
`,
    reports: [
      { at: "2:24", usage: "SqlClient from ./local.ts" },
      { at: "2:43", usage: "SqlClient from ./local.ts" },
      { at: "2:78", usage: "SqlClient from ./local.ts" },
      { at: "2:96", usage: "SqlClient from ./local.ts" },
      { at: "2:138", usage: "SqlClient from ./local.ts" },
    ],
  },
] as const;

export const namesTheImportASqlClientIsReachedThrough = Task.make({
  name: "no-sql-clients follows a SqlClient re-exported through a local file or package to its declaration, and names the import it is read through as written, as 4.5.2 does",
  run: Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
        ".gitignore": "node_modules\n",
        "package.json": {
          name: "checked",
          type: "module",
          imports: { "#sql": "@effect/sql-aliases/special", "#local": "./src/local.ts" },
        },
        ...LOCAL_FILES,
        ...Object.fromEntries(FORMS.map(({ file, source }) => [file, source])),
      });
      const modules = path.join(project.directory, "node_modules");
      const scope = path.join(modules, "@effect");
      const installed = yield* fileSystem.realPath(scope);
      yield* fileSystem.remove(scope);
      yield* fileSystem.makeDirectory(scope);
      for (const entry of yield* fileSystem.readDirectory(installed)) {
        yield* fileSystem.symlink(path.join(installed, entry), path.join(scope, entry));
      }
      yield* writtenFiles(scope, SQL_PACKAGES);
      yield* writtenFiles(modules, RE_EXPORTING_PACKAGE);
      const { diagnostics } = yield* checkOutput({ ...project, selectors: ["oxlint"] });
      expect(diagnostics.filter((line) => line.includes("sshkeda(no-sql-clients)"))).toEqual(
        FORMS.flatMap(({ file, reports }) =>
          reports.map(
            ({ at, usage }) =>
              `error: [oxlint] ${file}:${at}: sshkeda(no-sql-clients): ${usage} uses a SQL client outside a usesSqlDatabases file`,
          ),
        ),
      );
    }),
  ),
});
