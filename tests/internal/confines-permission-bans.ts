import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const sqlClientsStayInSqlFiles = Task.make({
  name: "no-sql-clients rejects Effect SQL modules and SqlClient by import identity outside files granted usesSqlDatabases, and every other SQL client in every file",
  run: checkRuleOutput("sqlClientsStayInSqlFiles", [
    {
      rule: "no-sql-clients",
      valid: [
        'import { Effect } from "effect";',
        'import type { SqlClient } from "effect/sql/SqlClient";',
        'import { pgpass } from "pgpass";',
        "const Bun = { sql: 1 }; Bun.sql;",
        'import { serve } from "bun";',
        {
          code: 'import { SqliteClient } from "@effect/sql-sqlite-bun";',
          grant: { permissions: ["usesSqlDatabases"] },
        },
        {
          code: 'import { SqlClient } from "effect/sql/SqlClient";',
          grant: { permissions: ["usesSqlDatabases"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { SqliteClient } from "@effect/sql-sqlite-bun";',
          "@effect/sql-sqlite-bun uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics(
          'import { SqlClient } from "@effect/sql";',
          "@effect/sql uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics(
          'import * as SqlClient from "effect/sql/SqlClient";',
          "effect/sql/SqlClient uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics('import { SqlClient } from "./cache-sqlite.ts";'),
        withExpectedDiagnostics('import * as Cache from "./cache-sqlite.ts"; Cache.SqlClient;'),
        withExpectedDiagnostics(
          'import { Database } from "bun:sqlite";',
          "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { Database } from "bun:sqlite";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import { DatabaseSync } from "node:sqlite";',
          "node:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { DatabaseSync } from "node:sqlite";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "node:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import sqlite3 from "sqlite3";',
          "sqlite3 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import sqlite3 from "sqlite3";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "sqlite3 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import Database from "better-sqlite3";',
          "better-sqlite3 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import Database from "better-sqlite3";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "better-sqlite3 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import { Pool } from "pg";',
          "pg is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { Pool } from "pg";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "pg is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import postgres from "postgres";',
          "postgres is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import postgres from "postgres";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "postgres is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import mysql from "mysql2/promise";',
          "mysql2/promise is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import mysql from "mysql2/promise";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "mysql2/promise is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import { SQL } from "bun";',
          "SQL from bun is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { SQL } from "bun";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "SQL from bun is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          "Bun.sql`select 1`;",
          "Bun.sql is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: "Bun.sql`select 1`;",
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "Bun.sql is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          ],
        },
        withExpectedDiagnostics(
          "new Bun.SQL();",
          "Bun.SQL is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: "new Bun.SQL();",
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "Bun.SQL is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
      ],
    },
  ]),
});

export const processExitStaysInExitFiles = Task.make({
  name: "no-process-exit rejects process.exit and exit from node:process, wrapped in a TypeScript as, satisfies or non-null expression included, and leaves type positions alone",
  run: checkRuleOutput("processExitStaysInExitFiles", [
    {
      rule: "no-process-exit",
      valid: [
        "const process = { exit: () => 1 }; process.exit();",
        "process.exitCode;",
        'import type { exit } from "node:process"; type Leave = typeof exit;',
      ],
      invalid: [
        withExpectedDiagnostics("process.exit(1);", "process.exit exits the process directly"),
        withExpectedDiagnostics(
          'import { exit } from "node:process"; exit(1);',
          "exit from node:process exits the process directly",
        ),
        withExpectedDiagnostics(
          "const { exit } = process;",
          "process.exit exits the process directly",
        ),
        withExpectedDiagnostics(
          'import { exit as leave } from "node:process"; const hidden = leave satisfies typeof leave;',
          "exit from node:process exits the process directly",
        ),
        withExpectedDiagnostics(
          'import { exit } from "node:process"; const hidden = exit as typeof exit;',
          "exit from node:process exits the process directly",
        ),
        withExpectedDiagnostics(
          'import { exit } from "node:process"; const hidden = exit!;',
          "exit from node:process exits the process directly",
        ),
        withExpectedDiagnostics(
          "const hidden = process.exit satisfies object;",
          "process.exit exits the process directly",
        ),
      ],
    },
  ]),
});

export const unverifiedTypesStayInGrantedFiles = Task.make({
  name: "no-unverified-types refuses Schema.declare and Schema.declareConstructor however they are imported, and leaves other schemas alone",
  run: checkRuleOutput("unverifiedTypesStayInGrantedFiles", [
    {
      rule: "no-unverified-types",
      valid: [
        'import { Schema } from "effect"; Schema.Struct({ port: Schema.Number });',
        'import { Schema } from "other"; Schema.declare((input) => input !== null);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Schema } from "effect"; Schema.declare((input): input is number => input !== null);',
          "Schema.declare declares a type nothing verifies",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; Schema.declareConstructor();',
          "Schema.declareConstructor declares a type nothing verifies",
        ),
        withExpectedDiagnostics(
          'import { declare } from "effect/Schema"; declare((input): input is number => input !== null);',
          "Schema.declare declares a type nothing verifies",
        ),
        withExpectedDiagnostics(
          'import * as Effectful from "effect"; Effectful.Schema.declare(isPort);',
          "Schema.declare declares a type nothing verifies",
        ),
      ],
    },
  ]),
});

export const effectChildProcessesNeedTheCommandSpawnPermission = Task.make({
  name: "no-command-spawn refuses ChildProcess and ChildProcessSpawner from effect/process however they are imported outside files granted spawnsCommands, refuses the Bun and Node spawner layers in every file, and leaves type imports, CommandLine and lookalikes alone",
  run: checkRuleOutput("effectChildProcessesNeedTheCommandSpawnPermission", [
    {
      rule: "no-command-spawn",
      valid: [
        'import type { ChildProcess } from "effect/process";',
        'import type { ChildProcessHandle } from "effect/process/ChildProcessSpawner";',
        'import { CommandLine } from "effect/process"; CommandLine.quote("a b");',
        'import { ChildProcess } from "other"; ChildProcess.make("ls");',
        'import { BunFileSystem } from "@effect/platform-bun"; BunFileSystem.layer;',
        {
          code: 'import { ChildProcess } from "effect/process"; ChildProcess.make("ls");',
          grant: { permissions: ["spawnsCommands"] },
        },
        {
          code: 'import { spawn } from "node:child_process"; spawn("ls");',
          grant: { permissions: ["spawnsCommands"] },
        },
        { code: 'Bun.spawn(["ls"]);', grant: { permissions: ["spawnsCommands"] } },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { ChildProcess } from "effect/process"; ChildProcess.make("ls");',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { ChildProcessSpawner } from "effect/process"; ChildProcessSpawner.ChildProcessSpawner;',
          "ChildProcessSpawner from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { ChildProcess as Command } from "effect/process"; Command.make("ls");',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import * as Process from "effect/process"; Process.ChildProcess.make("ls");',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import * as Process from "effect/process"; const { ChildProcess } = Process;',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import * as ChildProcess from "effect/process/ChildProcess"; ChildProcess.make("ls");',
          "effect/process/ChildProcess starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { ChildProcessSpawner } from "effect/process/ChildProcessSpawner";',
          "effect/process/ChildProcessSpawner starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { BunChildProcessSpawner } from "@effect/platform-bun"; BunChildProcessSpawner.layer;',
          "BunChildProcessSpawner from @effect/platform-bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import { BunChildProcessSpawner } from "@effect/platform-bun"; BunChildProcessSpawner.layer;',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "BunChildProcessSpawner from @effect/platform-bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
        withExpectedDiagnostics(
          'import * as Spawner from "@effect/platform-bun/BunChildProcessSpawner"; Spawner.layer;',
          "@effect/platform-bun/BunChildProcessSpawner starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import * as Spawner from "@effect/platform-bun/BunChildProcessSpawner"; Spawner.layer;',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "@effect/platform-bun/BunChildProcessSpawner starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
        withExpectedDiagnostics(
          'import { NodeChildProcessSpawner } from "@effect/platform-node"; NodeChildProcessSpawner.layer;',
          "NodeChildProcessSpawner from @effect/platform-node starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import { NodeChildProcessSpawner } from "@effect/platform-node"; NodeChildProcessSpawner.layer;',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "NodeChildProcessSpawner from @effect/platform-node starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
        withExpectedDiagnostics(
          'import { execSync } from "node:child_process";',
          "node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import { execSync } from "node:child_process";',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
        withExpectedDiagnostics(
          'Bun.spawnSync(["ls"]);',
          "Bun.spawnSync starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'Bun.spawnSync(["ls"]);',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "Bun.spawnSync starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          ],
        },
      ],
    },
  ]),
});

export const moduleLoadersNeedTheDynamicImportsPermission = Task.make({
  name: "no-dynamic-import refuses createRequire from node:module however it is imported outside files granted importsDynamically, refuses node:vm in every file, and leaves other node:module exports and type imports alone",
  run: checkRuleOutput("moduleLoadersNeedTheDynamicImportsPermission", [
    {
      rule: "no-dynamic-import",
      valid: [
        'import { isBuiltin } from "node:module"; isBuiltin("fs");',
        'import type { Script } from "node:vm";',
        'import { createRequire } from "other"; createRequire("a");',
        {
          code: 'import { createRequire } from "node:module"; createRequire(import.meta.url).resolve("effect");',
          grant: { permissions: ["importsDynamically"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { createRequire } from "node:module"; createRequire(import.meta.url).resolve("effect");',
          "createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import { Script } from "node:vm"; new Script("1");',
          "node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire as require } from "module"; require(import.meta.url).resolve("effect");',
          "createRequire from module is banned",
        ),
        withExpectedDiagnostics(
          'import module from "node:module"; module.createRequire(import.meta.url).resolve("effect");',
          "createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import * as module from "node:module"; const { createRequire } = module;',
          "createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import { Module } from "node:module"; Module.createRequire(import.meta.url).resolve("effect");',
          "Module.createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import vm from "vm"; vm.runInThisContext("1");',
          "vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        {
          code: 'import vm from "vm"; vm.runInThisContext("1");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "this file is granted importsDynamically, but uses nothing importsDynamically allows",
            "vm loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        withExpectedDiagnostics(
          'import * as vm from "node:vm"; vm.runInNewContext("1");',
          "node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        {
          code: 'import * as vm from "node:vm"; vm.runInNewContext("1");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "this file is granted importsDynamically, but uses nothing importsDynamically allows",
            "node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
      ],
    },
  ]),
});

export const createdRequiresOnlyResolve = Task.make({
  name: "no-dynamic-import lets the require createRequire returns only resolve a specifier, directly or through a constant, in a file granted importsDynamically, and refuses calling it, passing it on or passing createRequire on, under any name of node:module, where createRequire itself is allowed",
  run: checkRuleOutput("createdRequiresOnlyResolve", [
    {
      rule: "no-dynamic-import",
      valid: [
        {
          code: 'import { createRequire } from "node:module"; createRequire(import.meta.url).resolve("effect");',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { createRequire } from "node:module"; const load = createRequire(import.meta.url); load.resolve("effect"); load.resolve("oxlint");',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { createRequire } from "node:module"; const load = createRequire(import.meta.url); export const resolveSpecifier: typeof load.resolve = load.resolve;',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { createRequire } from "node:module"; const load = createRequire(import.meta.url); export const resolved: ReturnType<typeof load.resolve> = load.resolve("effect");',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { Module } from "bun:module"; (Module.createRequire(import.meta.url) as NodeJS.Require).resolve("effect");',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { createRequire } from "node:module"; type Loader = typeof createRequire;',
          grant: { permissions: ["importsDynamically"] },
        },
      ],
      invalid: [
        {
          code: 'import { createRequire } from "node:module"; createRequire(import.meta.url)("node:child_process").exec("ls");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import type * as ChildProcesses from "node:child_process"; import { createRequire } from "node:module"; const load: (id: string) => typeof ChildProcesses = createRequire(import.meta.url); load("node:child_process").exec("echo hi");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "module"; const load = createRequire(import.meta.url); load.resolve("effect"); load("node:vm");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "bun:module"; let load = createRequire(import.meta.url); load.resolve("effect");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "node:module"; const load = createRequire(import.meta.url); export const resolveSpecifier: typeof load.resolve = load.resolve; load("node:vm");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import module from "node:module"; export const load = module.createRequire(import.meta.url);',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "node:module"; const { cache } = createRequire(import.meta.url);',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "node:module"; const make = createRequire; make(import.meta.url)("node:vm");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "node:module"; [createRequire];',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "node:module"; export { createRequire };',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        {
          code: 'import { createRequire } from "node:module"; createRequire.call(undefined, import.meta.url)("node:vm");',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
      ],
    },
  ]),
});

export const typePredicatesAreRefused = Task.make({
  name: "no-type-predicates refuses a type predicate, an assertion signature or a this predicate as the return type of any function, arrow, method or declared function, including a callback passed to Schema.declare, and leaves inferred predicates, function types and library guards alone",
  run: checkRuleOutput("typePredicatesAreRefused", [
    {
      rule: "no-type-predicates",
      valid: [
        'export const ports = [80, "a"].filter((port) => typeof port === "number");',
        'import { Predicate } from "effect"; export const names = ["a", 1].filter(Predicate.isString);',
        "export const select = <Found>(nodes: readonly unknown[], isWanted: (node: unknown) => node is Found) => nodes.filter(isWanted);",
      ],
      invalid: [
        withExpectedDiagnostics(
          "export const isPort = (value: number): value is 80 => value === 80;",
          "`value is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export function assertTruthy(value: number): asserts value {}",
          "`asserts value` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export const isPort = (value: number): value is 80 => value === 80;",
          "`value is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export function isPort(value: number): value is 80 { return value === 80; }",
          "`value is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export const isPort = function (value: number): value is 80 { return value === 80; };",
          "`value is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export function assertPort(value: number): asserts value is 80 {}",
          "`asserts value is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export function assertTruthy(value: number): asserts value {}",
          "`asserts value` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export class Port { public isOpen(): this is { open: true } { return true; } }",
          "`this is { open: true }` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export const ports = [80, 443].filter((port): port is 80 => port === 80);",
          "`port is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          "export declare function isPort(value: number): value is 80;",
          "`value is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "other"; export const Port = Schema.declare((input): input is 80 => input === 80);',
          "`input is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; export const Port = Schema.declare((input): input is 80 => input === 80);',
          "`input is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; export const Port = Schema.declare(function (input): input is 80 { return input === 80; });',
          "`input is 80` is an unchecked type predicate",
        ),
        withExpectedDiagnostics(
          'import { declare } from "effect/Schema"; export const Port = declare((input): input is 80 => input === 80);',
          "`input is 80` is an unchecked type predicate",
        ),
      ],
    },
  ]),
});

export const schemaDeclarationsMayKeepTheirTypePredicate = Task.make({
  name: "with schemaDeclarations allowed, which a trustsUnverifiedTypes grant sets, no-type-predicates leaves the predicate of a callback passed directly to Schema.declare or declareConstructor and still refuses every other type predicate",
  run: checkRuleOutput("schemaDeclarationsMayKeepTheirTypePredicate", [
    {
      rule: "no-type-predicates",
      valid: [
        {
          code: 'import { Schema } from "effect"; export const Port = Schema.declare((input): input is 80 => input === 80);',
          grant: { permissions: ["trustsUnverifiedTypes"] },
        },
        {
          code: 'import { Schema } from "effect"; export const Port = Schema.declare(function (input): input is 80 { return input === 80; });',
          grant: { permissions: ["trustsUnverifiedTypes"] },
        },
        {
          code: 'import { declare } from "effect/Schema"; export const Port = declare((input): input is 80 => input === 80);',
          grant: { permissions: ["trustsUnverifiedTypes"] },
        },
      ],
      invalid: [
        {
          code: "export const isPort = (value: number): value is 80 => value === 80;",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`value is 80` is an unchecked type predicate"],
        },
        {
          code: "export function isPort(value: number): value is 80 { return value === 80; }",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`value is 80` is an unchecked type predicate"],
        },
        {
          code: "export const isPort = function (value: number): value is 80 { return value === 80; };",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`value is 80` is an unchecked type predicate"],
        },
        {
          code: "export function assertPort(value: number): asserts value is 80 {}",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`asserts value is 80` is an unchecked type predicate"],
        },
        {
          code: "export function assertTruthy(value: number): asserts value {}",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`asserts value` is an unchecked type predicate"],
        },
        {
          code: "export class Port { public isOpen(): this is { open: true } { return true; } }",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`this is { open: true }` is an unchecked type predicate"],
        },
        {
          code: "export const ports = [80, 443].filter((port): port is 80 => port === 80);",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`port is 80` is an unchecked type predicate"],
        },
        {
          code: "export declare function isPort(value: number): value is 80;",
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`value is 80` is an unchecked type predicate"],
        },
        {
          code: 'import { Schema } from "other"; export const Port = Schema.declare((input): input is 80 => input === 80);',
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`input is 80` is an unchecked type predicate"],
        },
        {
          code: 'import { Schema } from "effect"; const isPort = (input: number): input is 80 => input === 80; export const Port = Schema.declare(isPort);',
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`input is 80` is an unchecked type predicate"],
        },
        {
          code: 'import { Schema } from "effect"; export const Port = Schema.declare((input) => [(value: number): value is 80 => value === 80, input]);',
          grant: { permissions: ["trustsUnverifiedTypes"] },
          errors: ["`value is 80` is an unchecked type predicate"],
        },
      ],
    },
  ]),
});
