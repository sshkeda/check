import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const bunNamedImportsCountAsBunMembers = Task.make({
  name: "bun named, default and namespace imports count as the Bun members they reach, a literal import() of node:child_process is refused like its static import, and import {} is left to no-import-type-side-effects",
  run: checkRuleOutput("bunNamedImportsCountAsBunMembers", [
    {
      rule: "no-command-spawn",
      valid: [
        'import { Glob } from "bun";',
        'import type { Subprocess } from "bun";',
        'import { type Subprocess } from "bun";',
        'import Runtime from "bun"; new Runtime.Glob("*.ts");',
        'export { Glob } from "bun";',
        "const Runtime = { spawn: () => 1 }; Runtime.spawn();",
        'import {} from "node:child_process";',
        'const loaded = import("bun");',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { spawn } from "bun";',
          "spawn from bun starts a command directly",
        ),
        withExpectedDiagnostics(
          'import Runtime from "bun"; Runtime.spawn(["git"]);',
          "Bun.spawn starts a command directly",
        ),
        withExpectedDiagnostics(
          'import Runtime from "bun"; const { spawn } = Runtime;',
          "Bun.spawn starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { spawnSync as run } from "bun";',
          "spawnSync from bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import { $ } from "bun";',
          "$ from bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import { default as Runtime } from "bun"; Runtime.$`git`;',
          "Bun.$ starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import * as Runtime from "bun"; Runtime.spawnSync(["git"]);',
          "Bun.spawnSync starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'const loaded = import("node:child_process");',
          "node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          "const loaded = import(`child_process`);",
          "child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
      ],
    },
  ]),
});

export const runtimeModuleImportsCountForEveryPermissionBan = Task.make({
  name: "bun and node:process imports are refused for config, exit and SQL like the global members",
  run: checkRuleOutput("runtimeModuleImportsCountForEveryPermissionBan", [
    {
      rule: "no-config-reads",
      valid: ['import { cwd } from "node:process";', 'import { Glob } from "bun";'],
      invalid: [
        withExpectedDiagnostics(
          'import { env } from "bun";',
          "env from bun reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { env } from "node:process";',
          "env from node:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { env } from "process";',
          "env from process reads configuration",
        ),
        withExpectedDiagnostics(
          'import processModule from "node:process"; processModule.env.HOME;',
          "process.env reads configuration",
        ),
        withExpectedDiagnostics(
          'import * as processModule from "node:process"; processModule.env;',
          "process.env reads configuration",
        ),
      ],
    },
  ]),
});

export const reExportsAreLeftToNoReExports = Task.make({
  name: "re-exports of banned modules and names, Node built-ins included, are left to no-re-exports, which reports every re-export, so the site is reported once",
  run: checkRuleOutput("reExportsAreLeftToNoReExports", [
    {
      rule: "no-command-spawn",
      valid: [
        'export { Glob } from "bun";',
        'export type * from "bun";',
        'export { spawn } from "node:child_process";',
        'export * from "node:child_process";',
        'export * as childProcess from "node:child_process";',
        'export { spawn as run } from "bun";',
        'export * from "bun";',
        'export { default as Runtime } from "bun";',
      ],
      invalid: [],
    },
    {
      rule: "no-process-exit",
      valid: [
        'export { exit } from "node:process";',
        'export * as processModule from "node:process";',
        'export { default as processModule } from "node:process";',
      ],
      invalid: [],
    },
    {
      rule: "no-sql-clients",
      valid: [
        'export { SQL } from "bun";',
        'export * from "bun:sqlite";',
        'export { SqlClient } from "./cache-sqlite.ts";',
      ],
      invalid: [],
    },
    {
      rule: "no-node-path",
      valid: [
        'export type { ParsedPath } from "node:path";',
        'export { join } from "node:path";',
        'export * as path from "node:path";',
      ],
      invalid: [],
    },
    {
      rule: "no-node-os",
      valid: ['export * from "node:os";'],
      invalid: [],
    },
  ]),
});
