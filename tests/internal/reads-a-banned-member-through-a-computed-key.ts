import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject, writtenFiles } from "../shared/checked-project.ts";

const MESSAGE_ENDINGS = {
  "no-sync-file-access": "reaches the file system synchronously",
  "no-unnamed-recovery": "handles failures it does not name",
  "no-sql-clients": "uses a SQL client outside a usesSqlDatabases file",
} as const;

const RECEIVERS = [
  {
    receiver: "fs-namespace",
    rule: "no-sync-file-access",
    member: "readFileSync",
    importLine: 'import * as X from "node:fs";',
  },
  {
    receiver: "fs-default",
    rule: "no-sync-file-access",
    member: "readFileSync",
    importLine: 'import X from "node:fs";',
  },
  {
    receiver: "fs-local",
    rule: "no-sync-file-access",
    member: "readFileSync",
    importLine: 'import * as X from "../../barrels/fs.ts";',
  },
  {
    receiver: "fs-package",
    rule: "no-sync-file-access",
    member: "readFileSync",
    importLine: 'import * as X from "fs-kit";',
  },
  {
    receiver: "run-namespace",
    rule: "no-unnamed-recovery",
    member: "runPromise",
    importLine: 'import * as X from "effect/Effect";',
  },
  {
    receiver: "run-default",
    rule: "no-unnamed-recovery",
    member: "runPromise",
    importLine: 'import X from "../../barrels/run-default.ts";',
  },
  {
    receiver: "run-local",
    rule: "no-unnamed-recovery",
    member: "runPromise",
    importLine: 'import * as X from "../../barrels/run.ts";',
  },
  {
    receiver: "fs-named",
    rule: "no-sync-file-access",
    member: "readFileSync",
    importLine: 'import { Files as X } from "../../barrels/files-namespace.ts";',
  },
  {
    receiver: "run-named",
    rule: "no-unnamed-recovery",
    member: "runPromise",
    importLine: 'import { Effect as X } from "effect";',
  },
  {
    receiver: "sql-namespace",
    rule: "no-sql-clients",
    member: "SqlClient",
    importLine: 'import * as X from "effect/sql/SqlClient";',
  },
  {
    receiver: "sql-default",
    rule: "no-sql-clients",
    member: "SqlClient",
    importLine: 'import X from "../../barrels/sql-default.ts";',
  },
  {
    receiver: "sql-local",
    rule: "no-sql-clients",
    member: "SqlClient",
    importLine: 'import * as X from "../../barrels/sql.ts";',
  },
] as const;

const SHARED_FILES = {
  "src/barrels/files-namespace.ts": 'export * as Files from "node:fs";\n',
  "src/barrels/fs.ts": 'export { readFileSync, statSync } from "node:fs";\n',
  "src/barrels/run-default.ts": 'export * as default from "effect/Effect";\n',
  "src/barrels/run.ts": 'export { runPromise, runSync } from "effect/Effect";\n',
  "src/barrels/sql-default.ts": 'export * as default from "effect/sql/SqlClient";\n',
  "src/barrels/sql.ts": 'export { SqlClient } from "effect/sql/SqlClient";\n',
  "src/keys.ts": `export const READFILESYNC = "readFileSync";
export const RUNPROMISE = "runPromise";
export const SQLCLIENT = "SqlClient";
export const READFILESYNC_WIDE: string = "readFileSync";
export const RUNPROMISE_WIDE: string = "runPromise";
export const SQLCLIENT_WIDE: string = "SqlClient";
`,
} as const;

const RE_EXPORTING_PACKAGE = {
  "fs-kit/package.json": { name: "fs-kit", type: "module", exports: "./index.d.ts" },
  "fs-kit/index.d.ts": `export { readFileSync, statSync } from "node:fs";
`,
} as const;

const KEY_FORMS = [
  {
    form: "string-literal",
    extension: "ts",
    lines: ['export const pick = () => X["{member}"];'],
    reports: [
      {
        receiver: "fs-namespace",
        at: "3:27",
        usage: "readFileSync from node:fs",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-default",
        at: "3:27",
        usage: "readFileSync from node:fs",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-local",
        at: "3:27",
        usage: "readFileSync from ../../barrels/fs.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-package",
        at: "3:27",
        usage: "readFileSync from fs-kit",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "run-namespace",
        at: "3:27",
        usage: "Effect.runPromise",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "run-default", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "3:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-default",
        at: "3:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "3:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "run-named",
        at: "3:27",
        usage: "Effect.runPromise",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    form: "template-literal",
    extension: "ts",
    lines: ["export const pick = () => X[`{member}`];"],
    reports: [
      {
        receiver: "fs-namespace",
        at: "3:27",
        usage: "readFileSync from node:fs",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-default",
        at: "3:27",
        usage: "readFileSync from node:fs",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-local",
        at: "3:27",
        usage: "readFileSync from ../../barrels/fs.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-package",
        at: "3:27",
        usage: "readFileSync from fs-kit",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "run-namespace",
        at: "3:27",
        usage: "Effect.runPromise",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "run-default", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "3:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-default",
        at: "3:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "3:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "run-named",
        at: "3:27",
        usage: "Effect.runPromise",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    form: "literal-as-string-at-use",
    extension: "ts",
    lines: ['export const pick = () => X["{member}" as string];'],
    reports: [
      { receiver: "fs-namespace", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "literal-angle-string-at-use",
    extension: "ts",
    lines: ['export const pick = () => X[<string>"{member}"];'],
    reports: [
      { receiver: "fs-namespace", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "3:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "3:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-literal",
    extension: "ts",
    lines: ['const KEY = "{member}";', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "4:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-default",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-as-const",
    extension: "ts",
    lines: ['const KEY = "{member}" as const;', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "4:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-default",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-as-keyof",
    extension: "ts",
    lines: ['const KEY = "{member}" as keyof typeof X;', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-as-string",
    extension: "ts",
    lines: ['const KEY = "{member}" as string;', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-annotated-string",
    extension: "ts",
    lines: ['const KEY: string = "{member}";', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-satisfies-string",
    extension: "ts",
    lines: ['const KEY = "{member}" satisfies string;', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "4:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-default",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-parenthesized-as-string",
    extension: "ts",
    lines: ['const KEY = ("{member}") as string;', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-template",
    extension: "ts",
    lines: ["const KEY = `{member}`;", "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "4:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-default",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-template-as-string",
    extension: "ts",
    lines: ["const KEY = `{member}` as string;", "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-literal-as-keyof-at-use",
    extension: "ts",
    lines: ['const KEY = "{member}";', "export const pick = () => X[KEY as keyof typeof X];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-as-string-non-null-at-use",
    extension: "ts",
    lines: ['const KEY = "{member}" as string;', "export const pick = () => X[KEY!];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "const-alias-chain",
    extension: "ts",
    lines: [
      'const NAME = "{member}";',
      "const KEY = NAME as string;",
      "export const pick = () => X[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "let-literal",
    extension: "ts",
    lines: ['let key = "{member}";', "export const pick = () => X[key];"],
    reports: [
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    form: "parameter",
    extension: "ts",
    lines: ["export const pick = (key: keyof typeof X) => X[key];"],
    reports: [
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "3:46",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
    ],
  },
  {
    form: "imported-literal-const",
    extension: "ts",
    lines: [
      'import { {MEMBER} as KEY } from "../../keys.ts";',
      "export const pick = () => X[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "5.0 only" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "5.0 only" },
      {
        receiver: "fs-local",
        at: "4:27",
        usage: "readFileSync from ../../barrels/fs.ts",
        reportedBy: "5.0 only",
      },
      {
        receiver: "fs-package",
        at: "4:27",
        usage: "readFileSync from fs-kit",
        reportedBy: "5.0 only",
      },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "5.0 only" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "5.0 only" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "5.0 only" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "4:27",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-default",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "5.0 only",
      },
      {
        receiver: "sql-local",
        at: "4:27",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "5.0 only" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "5.0 only" },
    ],
  },
  {
    form: "imported-wide-const",
    extension: "ts",
    lines: [
      'import { {MEMBER}_WIDE as KEY } from "../../keys.ts";',
      "export const pick = () => X[KEY];",
    ],
    reports: [
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    form: "destructured-wide-const",
    extension: "ts",
    lines: [
      'const KEY = "{member}" as string;',
      "const { [KEY]: picked } = X;",
      "export const pick = () => picked;",
    ],
    reports: [
      {
        receiver: "fs-namespace",
        at: "4:9",
        usage: "readFileSync from node:fs",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-default",
        at: "4:9",
        usage: "readFileSync from node:fs",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-local",
        at: "4:9",
        usage: "readFileSync from ../../barrels/fs.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "fs-package",
        at: "4:9",
        usage: "readFileSync from fs-kit",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "run-namespace", at: "4:9", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:9", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:9", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-namespace",
        at: "4:9",
        usage: "SqlClient from effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-default",
        at: "4:9",
        usage: "SqlClient from ../../barrels/sql-default.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "4:9",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:9", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:9", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "shadowed-by-parameter",
    extension: "ts",
    lines: [
      'const KEY = "{member}" as string;',
      "export const outer = KEY;",
      "export const pick = (KEY: keyof typeof X) => X[KEY];",
    ],
    reports: [
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        receiver: "sql-local",
        at: "5:46",
        usage: "SqlClient from ../../barrels/sql.ts",
        reportedBy: "5.0 only",
      },
    ],
  },
  {
    form: "same-name-in-two-functions",
    extension: "ts",
    lines: [
      'export const first = () => { const KEY = "{member}" as string; return X[KEY]; };',
      'export const second = () => { const KEY = "{member}" as string; return X[KEY]; };',
    ],
    reports: [
      { receiver: "fs-namespace", at: "3:75", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-namespace", at: "4:76", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "3:75", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:76", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "3:75", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:76", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "3:75", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:76", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "3:73", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:74", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "3:73", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:74", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "3:73", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:74", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "3:75", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-named", at: "4:76", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "3:73", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:74", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "aliased-receiver",
    extension: "ts",
    lines: [
      "const ALIAS = X;",
      'const KEY = "{member}" as string;',
      "export const pick = () => ALIAS[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "aliased-receiver-twice",
    extension: "ts",
    lines: [
      "const ALIAS = X;",
      "const NESTED = ALIAS;",
      'const KEY = "{member}" as string;',
      "export const pick = () => NESTED[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "aliased-receiver-three-times",
    extension: "ts",
    lines: [
      "const ALIAS = X;",
      "const NESTED = ALIAS;",
      "const DEEPER = NESTED;",
      'const KEY = "{member}" as string;',
      "export const pick = () => DEEPER[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "aliased-receiver-cycle",
    extension: "ts",
    lines: [
      "const FIRST = SECOND;",
      "const SECOND = FIRST;",
      'const KEY = "{member}" as string;',
      "export const unused = X;",
      "export const pick = () => FIRST[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-default", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-local", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-package", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-namespace", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-default", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-local", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "7:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-named", at: "7:27", usage: "runPromise", reportedBy: "4.5.2 only" },
    ],
  },
  {
    form: "aliased-receiver-shadowed",
    extension: "ts",
    lines: [
      "const ALIAS = X;",
      'const KEY = "{member}" as string;',
      "export const outer = ALIAS;",
      "export const pick = (choose: () => typeof X) => { const ALIAS = choose(); return ALIAS[KEY]; };",
    ],
    reports: [
      { receiver: "fs-namespace", at: "6:82", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-default", at: "6:82", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-local", at: "6:82", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-package", at: "6:82", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-namespace", at: "6:82", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-default", at: "6:82", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-local", at: "6:82", usage: "runPromise", reportedBy: "4.5.2 only" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "6:82", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-named", at: "6:82", usage: "runPromise", reportedBy: "4.5.2 only" },
    ],
  },
  {
    form: "aliased-receiver-let",
    extension: "ts",
    lines: [
      "let ALIAS = X;",
      'const KEY = "{member}" as string;',
      "export const pick = () => ALIAS[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-default", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-local", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-package", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-namespace", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-default", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-local", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-named", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 only" },
    ],
  },
  {
    form: "for-initializer-const",
    extension: "ts",
    lines: [
      'export const pick = () => { for (const KEY = "{member}" as string; ; ) { return X[KEY]; } };',
    ],
    reports: [
      { receiver: "fs-namespace", at: "3:85", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "3:85", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "3:85", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "3:85", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "3:83", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "3:83", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "3:83", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "3:85", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "3:83", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "for-initializer-let",
    extension: "ts",
    lines: [
      'export const pick = () => { for (let key = "{member}" as string; ; ) { return X[key]; } };',
    ],
    reports: [
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    form: "local-object-same-name",
    extension: "ts",
    lines: [
      "const LOCAL = { {member}: () => 1 };",
      'const KEY = "{member}" as string;',
      "export const unused = X;",
      "export const pick = () => LOCAL[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-default", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-local", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "fs-package", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-namespace", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-default", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      { receiver: "run-local", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 only" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "6:27", usage: "readFileSync", reportedBy: "4.5.2 only" },
      { receiver: "run-named", at: "6:27", usage: "runPromise", reportedBy: "4.5.2 only" },
    ],
  },
  {
    form: "jsdoc-type-tag-const",
    extension: "js",
    lines: [
      "/** @type {string} */",
      'const KEY = "{member}";',
      "export const pick = () => X[KEY];",
    ],
    reports: [
      { receiver: "fs-namespace", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "5:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "5:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
  {
    form: "jsdoc-cast-const",
    extension: "js",
    lines: ['const KEY = /** @type {string} */ ("{member}");', "export const pick = () => X[KEY];"],
    reports: [
      { receiver: "fs-namespace", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-default", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-local", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "fs-package", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-namespace", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-default", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-local", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
      {
        receiver: "sql-namespace",
        at: "1:20",
        usage: "effect/sql/SqlClient",
        reportedBy: "4.5.2 and 5.0",
      },
      { receiver: "fs-named", at: "4:27", usage: "readFileSync", reportedBy: "4.5.2 and 5.0" },
      { receiver: "run-named", at: "4:27", usage: "runPromise", reportedBy: "4.5.2 and 5.0" },
    ],
  },
] as const;

const rowFile = (receiver: string, { form, extension }: (typeof KEY_FORMS)[number]) =>
  `src/rows/${receiver}/${form}.${extension}`;

const rowSource = (
  { importLine, member }: (typeof RECEIVERS)[number],
  { lines }: (typeof KEY_FORMS)[number],
) => {
  const written = lines.map((line) =>
    line.replaceAll("{member}", member).replaceAll("{MEMBER}", member.toUpperCase()),
  );
  const imports = written.filter((line) => line.startsWith("import "));
  const body = written.filter((line) => !line.startsWith("import "));
  return [importLine, ...imports, "", ...body, ""].join("\n");
};

const reportsOf = (
  keyForm: (typeof KEY_FORMS)[number],
): readonly {
  readonly receiver: string;
  readonly at: string;
  readonly usage: string;
  readonly reportedBy: string;
}[] => keyForm.reports;

const ROWS = RECEIVERS.flatMap((receiver) =>
  KEY_FORMS.map((keyForm) => ({
    receiver,
    file: rowFile(receiver.receiver, keyForm),
    source: rowSource(receiver, keyForm),
    reports: reportsOf(keyForm).filter((report) => report.receiver === receiver.receiver),
  })),
).toSorted((first, second) => (first.file < second.file ? -1 : 1));

export const readsABannedMemberThroughAComputedKey = Task.make({
  name: "no-sync-file-access, no-unnamed-recovery and no-sql-clients read a banned member through a computed key whose exact string a constant in the file gives, even when the key's type is wider, check the member's declaration and print what 4.5.2 printed for every key form 4.5.2 reports",
  run: Effect.scoped(
    Effect.gen(function* () {
      const path = yield* Path.Path;
      const project = yield* makeProject(
        { ...STRICT_COMPILER_OPTIONS, allowJs: true, checkJs: true },
        {
          ".gitignore": "node_modules\n",
          ...SHARED_FILES,
          ...Object.fromEntries(ROWS.map(({ file, source }) => [file, source])),
        },
        "lintConfig({})",
        { include: ["**/*.ts", "**/*.js"] },
      );
      yield* writtenFiles(path.join(project.directory, "node_modules"), RE_EXPORTING_PACKAGE);
      const { diagnostics } = yield* checkOutput({ ...project, selectors: ["oxlint"] });
      expect(
        diagnostics.filter((line) =>
          /^error: \[oxlint\] src\/rows\/.*: sshkeda\((?:no-sync-file-access|no-unnamed-recovery|no-sql-clients)\): /u.test(
            line,
          ),
        ),
      ).toEqual(
        ROWS.flatMap(({ receiver, file, reports }) =>
          reports.flatMap((report) =>
            report.reportedBy === "4.5.2 only"
              ? []
              : [
                  `error: [oxlint] ${file}:${report.at}: sshkeda(${receiver.rule}): ${report.usage} ${MESSAGE_ENDINGS[receiver.rule]}`,
                ],
          ),
        ),
      );
    }),
  ),
});
