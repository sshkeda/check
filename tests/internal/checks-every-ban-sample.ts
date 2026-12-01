import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";
import {
  assertPermissionBanSamples,
  checkDeclaredMemberBanSamples,
} from "../shared/permission-ban-samples-contract.ts";

export const everyDeclaredMemberBanCatchesRealUses = Task.make({
  name: "every declared member ban reports calls and destructuring from real declarations",
  run: checkDeclaredMemberBanSamples,
});

const checkPermissionBanMatrix = (rules: Parameters<typeof checkRuleOutput>[1]) =>
  Effect.andThen(
    assertPermissionBanSamples(rules),
    checkRuleOutput("everyBanCatchesItsSamplesOnly", rules),
  );

export const everyBanCatchesItsSamplesOnly = Task.make({
  name: "every permission ban reports a sample of each entry and spares each exception it lists",
  run: checkPermissionBanMatrix([
    {
      rule: "no-config-reads",
      valid: [
        "const process = { env: 1 }; process.env;",
        "const process = { argv: 1 }; process.argv;",
        'import { Config } from "effect"; Config.ConfigError;',
        'import { Config } from "effect"; Config.isConfigError;',
      ],
      invalid: [
        withExpectedDiagnostics("process.env;", "process.env reads configuration"),
        withExpectedDiagnostics(
          'import { env } from "node:process";',
          "env from node:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { env } from "process";',
          "env from process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { env } from "bun:process";',
          "env from bun:process reads configuration",
        ),
        withExpectedDiagnostics("process.argv;", "process.argv reads configuration"),
        withExpectedDiagnostics(
          'import { argv } from "node:process";',
          "argv from node:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { argv } from "process";',
          "argv from process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { argv } from "bun:process";',
          "argv from bun:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { Config } from "effect"; Config;',
          "Config reads configuration",
        ),
      ],
    },
    {
      rule: "no-config-reads",
      grant: { permissions: ["readsConfig"] },
      valid: [
        "const process = { argv0: 1 }; process.argv0;",
        "const Bun = { env: 1 }; Bun.env;",
        "const Bun = { argv: 1 }; Bun.argv;",
      ],
      invalid: [
        withExpectedDiagnostics(
          "process.argv0;",
          "process.argv0 reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { argv0 } from "node:process";',
          "argv0 from node:process reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { argv0 } from "process";',
          "argv0 from process reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { argv0 } from "bun:process";',
          "argv0 from bun:process reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "Bun.env;",
          "Bun.env reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { env } from "bun";',
          "env from bun reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "Bun.argv;",
          "Bun.argv reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { argv } from "bun";',
          "argv from bun reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "import.meta.env;",
          "import.meta.env reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { parseArgs } from "node:util"; parseArgs;',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "node:util"; const { "parseArgs": alias } = moduleNamespace;',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { parseArgs } from "util"; parseArgs;',
          "parseArgs from util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "util"; const { "parseArgs": alias } = moduleNamespace;',
          "parseArgs from util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { parseArgs } from "bun:util"; parseArgs;',
          "parseArgs from bun:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "bun:util"; const { "parseArgs": alias } = moduleNamespace;',
          "parseArgs from bun:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
      ],
    },
    {
      rule: "no-command-spawn",
      valid: ["const Bun = { spawn: 1 }; Bun.spawn;"],
      invalid: [
        withExpectedDiagnostics(
          'import moduleValue from "effect/process/ChildProcess";',
          "effect/process/ChildProcess starts a command directly",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "effect/process/ChildProcessSpawner";',
          "effect/process/ChildProcessSpawner starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { ChildProcess } from "effect/process"; ChildProcess;',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "effect/process"; const { "ChildProcess": alias } = moduleNamespace;',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { ChildProcessSpawner } from "effect/process"; ChildProcessSpawner;',
          "ChildProcessSpawner from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "effect/process"; const { "ChildProcessSpawner": alias } = moduleNamespace;',
          "ChildProcessSpawner from effect/process starts a command directly",
        ),
        withExpectedDiagnostics("Bun.spawn;", "Bun.spawn starts a command directly"),
        withExpectedDiagnostics(
          'import { spawn } from "bun";',
          "spawn from bun starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { spawn } from "node:child_process"; spawn;',
          "spawn from node:child_process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { spawn } from "child_process"; spawn;',
          "spawn from child_process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { spawn } from "bun:child_process"; spawn;',
          "spawn from bun:child_process starts a command directly",
        ),
      ],
    },
    {
      rule: "no-command-spawn",
      grant: { permissions: ["spawnsCommands"] },
      valid: [
        'import { spawn } from "node:child_process";',
        'import { spawn } from "child_process";',
        'import { spawn } from "bun:child_process";',
      ],
      invalid: [
        withExpectedDiagnostics(
          "const Bun = { spawnSync: 1 }; Bun.spawnSync;",
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        ),
        withExpectedDiagnostics(
          "const Bun = { $: 1 }; Bun.$;",
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "node:child_process";',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "child_process";',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "bun:child_process";',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "bun:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "@effect/platform-sample/sampleChildProcessSpawner";',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "@effect/platform-sample/sampleChildProcessSpawner starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import { BunChildProcessSpawner } from "@effect/platform-sample"; BunChildProcessSpawner;',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "BunChildProcessSpawner from @effect/platform-sample starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "@effect/platform-sample"; const { "BunChildProcessSpawner": alias } = moduleNamespace;',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "BunChildProcessSpawner from @effect/platform-sample starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import { NodeChildProcessSpawner } from "@effect/platform-sample"; NodeChildProcessSpawner;',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "NodeChildProcessSpawner from @effect/platform-sample starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "@effect/platform-sample"; const { "NodeChildProcessSpawner": alias } = moduleNamespace;',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "NodeChildProcessSpawner from @effect/platform-sample starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          "Bun.spawnSync;",
          "Bun.spawnSync starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        ),
        withExpectedDiagnostics(
          'import { spawnSync } from "bun";',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "spawnSync from bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          "Bun.$;",
          "Bun.$ starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
        ),
        withExpectedDiagnostics(
          'import { $ } from "bun";',
          "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
          "$ from bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
      ],
    },
    {
      rule: "no-node-file-system",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import { constants } from "node:fs"; constants;',
          "constants from node:fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants } from "fs"; constants;',
          "constants from fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants } from "bun:fs"; constants;',
          "constants from bun:fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { open } from "node:fs/promises"; open;',
          "open from node:fs/promises reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { open } from "fs/promises"; open;',
          "open from fs/promises reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { open } from "bun:fs/promises"; open;',
          "open from bun:fs/promises reaches the file system directly",
        ),
      ],
    },
    {
      rule: "no-node-file-system",
      grant: { permissions: ["opensFileHandles"] },
      valid: [
        'import { constants } from "node:fs";',
        'import { constants } from "fs";',
        'import { constants } from "bun:fs";',
        'import { open } from "node:fs/promises";',
        'import { open } from "fs/promises";',
        'import { open } from "bun:fs/promises";',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { appendFileSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writeFileSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writeSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writevSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fsyncSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fdatasyncSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { openSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { closeSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { accessSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { existsSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fstatSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { lstatSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { opendirSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readFileSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readdirSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readlinkSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readvSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { realpathSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { statSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { statfsSync } from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { appendFileSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writeFileSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writeSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writevSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fsyncSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fdatasyncSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { openSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { closeSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { accessSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { existsSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fstatSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { lstatSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { opendirSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readFileSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readdirSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readlinkSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readvSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { realpathSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { statSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { statfsSync } from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { appendFileSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writeFileSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writeSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { writevSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fsyncSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fdatasyncSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { openSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { closeSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { accessSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { existsSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { fstatSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { lstatSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { opendirSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readFileSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readdirSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readlinkSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { readvSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { realpathSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { statSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import { statfsSync } from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "node:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
          "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "bun:fs";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
          "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "node:fs/promises";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
          "node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "fs/promises";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
          "fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "bun:fs/promises";',
          "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
          "bun:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
      ],
    },
    {
      rule: "no-dynamic-import",
      valid: [],
      invalid: [
        withExpectedDiagnostics('import("sample");', "dynamic import() is banned"),
        withExpectedDiagnostics(
          'import { createRequire } from "node:module"; createRequire;',
          "createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "node:module"; const { "createRequire": alias } = moduleNamespace;',
          "createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import { Module } from "node:module"; Module.createRequire;',
          "Module.createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "node:module"; const { "createRequire": alias } = moduleNamespace.Module;',
          "Module.createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "module"; createRequire;',
          "createRequire from module is banned",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "module"; const { "createRequire": alias } = moduleNamespace;',
          "createRequire from module is banned",
        ),
        withExpectedDiagnostics(
          'import { Module } from "module"; Module.createRequire;',
          "Module.createRequire from module is banned",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "module"; const { "createRequire": alias } = moduleNamespace.Module;',
          "Module.createRequire from module is banned",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "bun:module"; createRequire;',
          "createRequire from bun:module is banned",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "bun:module"; const { "createRequire": alias } = moduleNamespace;',
          "createRequire from bun:module is banned",
        ),
        withExpectedDiagnostics(
          'import { Module } from "bun:module"; Module.createRequire;',
          "Module.createRequire from bun:module is banned",
        ),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "bun:module"; const { "createRequire": alias } = moduleNamespace.Module;',
          "Module.createRequire from bun:module is banned",
        ),
      ],
    },
    {
      rule: "no-dynamic-import",
      grant: { permissions: ["importsDynamically"] },
      valid: [
        'import { createRequire } from "node:module"; createRequire(import.meta.url).resolve("sample");',
        'import { createRequire } from "node:module"; const load = createRequire(import.meta.url); load.resolve("sample");',
        'import { Module } from "node:module"; Module.createRequire(import.meta.url).resolve("sample");',
        'import { Module } from "node:module"; const load = Module.createRequire(import.meta.url); load.resolve("sample");',
        'import { createRequire } from "module"; createRequire(import.meta.url).resolve("sample");',
        'import { createRequire } from "module"; const load = createRequire(import.meta.url); load.resolve("sample");',
        'import { Module } from "module"; Module.createRequire(import.meta.url).resolve("sample");',
        'import { Module } from "module"; const load = Module.createRequire(import.meta.url); load.resolve("sample");',
        'import { createRequire } from "bun:module"; createRequire(import.meta.url).resolve("sample");',
        'import { createRequire } from "bun:module"; const load = createRequire(import.meta.url); load.resolve("sample");',
        'import { Module } from "bun:module"; Module.createRequire(import.meta.url).resolve("sample");',
        'import { Module } from "bun:module"; const load = Module.createRequire(import.meta.url); load.resolve("sample");',
      ],
      invalid: [
        withExpectedDiagnostics(
          "import.meta.require;",
          "import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
          "this file is granted importsDynamically, but uses nothing importsDynamically allows",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "node:vm";',
          "this file is granted importsDynamically, but uses nothing importsDynamically allows",
          "node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "vm";',
          "this file is granted importsDynamically, but uses nothing importsDynamically allows",
          "vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "bun:vm";',
          "this file is granted importsDynamically, but uses nothing importsDynamically allows",
          "bun:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "node:module"; createRequire(import.meta.url)("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "node:module"; const load = createRequire(import.meta.url); load("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "node:module"; [createRequire];',
          "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "node:module"; Module.createRequire(import.meta.url)("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "node:module"; const load = Module.createRequire(import.meta.url); load("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "node:module"; [Module.createRequire];',
          "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "module"; createRequire(import.meta.url)("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "module"; const load = createRequire(import.meta.url); load("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "module"; [createRequire];',
          "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "module"; Module.createRequire(import.meta.url)("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "module"; const load = Module.createRequire(import.meta.url); load("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "module"; [Module.createRequire];',
          "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "bun:module"; createRequire(import.meta.url)("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "bun:module"; const load = createRequire(import.meta.url); load("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "bun:module"; [createRequire];',
          "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "bun:module"; Module.createRequire(import.meta.url)("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "bun:module"; const load = Module.createRequire(import.meta.url); load("sample");',
          "a require createRequire returns loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        withExpectedDiagnostics(
          'import { Module } from "bun:module"; [Module.createRequire];',
          "createRequire used other than by a call loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
      ],
    },
    {
      rule: "no-process-exit",
      valid: ["const process = { exit: 1 }; process.exit;"],
      invalid: [
        withExpectedDiagnostics("process.exit;", "process.exit exits the process directly"),
        withExpectedDiagnostics(
          'import { exit } from "node:process";',
          "exit from node:process exits the process directly",
        ),
        withExpectedDiagnostics(
          'import { exit } from "process";',
          "exit from process exits the process directly",
        ),
        withExpectedDiagnostics(
          'import { exit } from "bun:process";',
          "exit from bun:process exits the process directly",
        ),
      ],
    },
    {
      rule: "no-sql-clients",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import moduleValue from "@effect/sql";',
          "@effect/sql uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "@effect/sql-sample";',
          "@effect/sql-sample uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "effect/sql";',
          "effect/sql uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "effect/sql/sample";',
          "effect/sql/sample uses a SQL client outside a usesSqlDatabases file",
        ),
        withExpectedDiagnostics('import { SqlClient } from "sample"; SqlClient;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "SqlClient": alias } = moduleNamespace;',
        ),
      ],
    },
    {
      rule: "no-sql-clients",
      grant: { permissions: ["usesSqlDatabases"] },
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          "const Bun = { SQL: 1 }; Bun.SQL;",
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        ),
        withExpectedDiagnostics(
          "const Bun = { sql: 1 }; Bun.sql;",
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "bun:sqlite";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "node:sqlite";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "node:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "sqlite";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "sqlite3";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "sqlite3 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "better-sqlite3";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "better-sqlite3 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "pg";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "pg is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "pg/sample";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "pg/sample is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "postgres";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "postgres is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "mysql2";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "mysql2 is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          'import moduleValue from "mysql2/sample";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "mysql2/sample is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          "Bun.SQL;",
          "Bun.SQL is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        ),
        withExpectedDiagnostics(
          'import { SQL } from "bun";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "SQL from bun is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        withExpectedDiagnostics(
          "Bun.sql;",
          "Bun.sql is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
        ),
        withExpectedDiagnostics(
          'import { sql } from "bun";',
          "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
          "sql from bun is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
      ],
    },
    {
      rule: "no-terminal-writes",
      grant: { permissions: ["writesToTheTerminal"] },
      valid: [
        "const process = { stdout: 1 }; process.stdout;",
        "const process = { stderr: 1 }; process.stderr;",
        "const Bun = { stdout: 1 }; Bun.stdout;",
        "const Bun = { stderr: 1 }; Bun.stderr;",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Console } from "effect"; Console;',
          "Console writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          "process.stdout;",
          "process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stdout } from "node:process";',
          "stdout from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stdout } from "process";',
          "stdout from process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stdout } from "bun:process";',
          "stdout from bun:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          "process.stderr;",
          "process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stderr } from "node:process";',
          "stderr from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stderr } from "process";',
          "stderr from process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stderr } from "bun:process";',
          "stderr from bun:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          "Bun.stdout;",
          "Bun.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stdout } from "bun";',
          "stdout from bun writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          "Bun.stderr;",
          "Bun.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        withExpectedDiagnostics(
          'import { stderr } from "bun";',
          "stderr from bun writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
      ],
    },
    {
      rule: "no-unverified-types",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import { Schema } from "effect"; Schema.declare;',
          "Schema.declare declares a type nothing verifies",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; Schema.declareConstructor;',
          "Schema.declareConstructor declares a type nothing verifies",
        ),
      ],
    },
    {
      rule: "no-unnamed-recovery",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catch;',
          "Effect.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchCause;',
          "Effect.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchDefect;',
          "Effect.catchDefect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchIf;',
          "Effect.catchIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchFilter;',
          "Effect.catchFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchCauseIf;',
          "Effect.catchCauseIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchCauseFilter;',
          "Effect.catchCauseFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.ignore;',
          "Effect.ignore handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.ignoreCause;',
          "Effect.ignoreCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.catchEager;',
          "Effect.catchEager handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.eventually;',
          "Effect.eventually handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.exit;',
          "Effect.exit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.firstSuccessOf;',
          "Effect.firstSuccessOf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.flip;',
          "Effect.flip handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.forkChild;',
          "Effect.forkChild handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.forkIn;',
          "Effect.forkIn handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.forkScoped;',
          "Effect.forkScoped handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.isFailure;',
          "Effect.isFailure handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.isSuccess;',
          "Effect.isSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.match;',
          "Effect.match handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.matchCause;',
          "Effect.matchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.matchCauseEager;',
          "Effect.matchCauseEager handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.matchCauseEffect;',
          "Effect.matchCauseEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.matchCauseEffectEager;',
          "Effect.matchCauseEffectEager handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.matchEager;',
          "Effect.matchEager handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.matchEffect;',
          "Effect.matchEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.option;',
          "Effect.option handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.orElseSucceed;',
          "Effect.orElseSucceed handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.partition;',
          "Effect.partition handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.race;',
          "Effect.race handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.raceAll;',
          "Effect.raceAll handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.repeatOrElse;',
          "Effect.repeatOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.result;',
          "Effect.result handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.retryOrElse;',
          "Effect.retryOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runCallback;',
          "Effect.runCallback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runCallbackWith;',
          "Effect.runCallbackWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runFork;',
          "Effect.runFork handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runForkWith;',
          "Effect.runForkWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runPromise;',
          "Effect.runPromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runPromiseExit;',
          "Effect.runPromiseExit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runPromiseExitWith;',
          "Effect.runPromiseExitWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runPromiseWith;',
          "Effect.runPromiseWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runSync;',
          "Effect.runSync handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runSyncExit;',
          "Effect.runSyncExit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runSyncExitWith;',
          "Effect.runSyncExitWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runSyncWith;',
          "Effect.runSyncWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.sandbox;',
          "Effect.sandbox handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.validate;',
          "Effect.validate handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catch;',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchCause;',
          "Stream.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchDefect;',
          "Stream.catchDefect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchIf;',
          "Stream.catchIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchFilter;',
          "Stream.catchFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchCauseIf;',
          "Stream.catchCauseIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchCauseFilter;',
          "Stream.catchCauseFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.ignore;',
          "Stream.ignore handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.ignoreCause;',
          "Stream.ignoreCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.orElseSucceed;',
          "Stream.orElseSucceed handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.race;',
          "Stream.race handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.raceAll;',
          "Stream.raceAll handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.result;',
          "Stream.result handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.callback;',
          "Stream.callback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.runIntoPubSub;',
          "Stream.runIntoPubSub handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.runIntoQueue;',
          "Stream.runIntoQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toAsyncIterable;',
          "Stream.toAsyncIterable handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toAsyncIterableEffect;',
          "Stream.toAsyncIterableEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toAsyncIterableWith;',
          "Stream.toAsyncIterableWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toPubSub;',
          "Stream.toPubSub handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toPubSubTake;',
          "Stream.toPubSubTake handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toQueue;',
          "Stream.toQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toReadableStream;',
          "Stream.toReadableStream handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toReadableStreamEffect;',
          "Stream.toReadableStreamEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.toReadableStreamWith;',
          "Stream.toReadableStreamWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catch;',
          "Channel.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catchCause;',
          "Channel.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catchDefect;',
          "Channel.catchDefect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catchIf;',
          "Channel.catchIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catchFilter;',
          "Channel.catchFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catchCauseIf;',
          "Channel.catchCauseIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.catchCauseFilter;',
          "Channel.catchCauseFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.ignore;',
          "Channel.ignore handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.ignoreCause;',
          "Channel.ignoreCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.callback;',
          "Channel.callback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.callbackArray;',
          "Channel.callbackArray handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.runIntoPubSub;',
          "Channel.runIntoPubSub handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.runIntoPubSubArray;',
          "Channel.runIntoPubSubArray handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.runIntoQueue;',
          "Channel.runIntoQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.runIntoQueueArray;',
          "Channel.runIntoQueueArray handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.toPubSub;',
          "Channel.toPubSub handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.toPubSubArray;',
          "Channel.toPubSubArray handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.toPubSubTake;',
          "Channel.toPubSubTake handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.toQueue;',
          "Channel.toQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; Channel.toQueueArray;',
          "Channel.toQueueArray handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; Layer.catch;',
          "Layer.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; Layer.catchCause;',
          "Layer.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Sink } from "effect"; Sink.catch;',
          "Sink.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Sink } from "effect"; Sink.catchCause;',
          "Sink.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Sink } from "effect"; Sink.orElse;',
          "Sink.orElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Fiber } from "effect"; Fiber.await;',
          "Fiber.await handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Fiber } from "effect"; Fiber.awaitAll;',
          "Fiber.awaitAll handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Pull } from "effect"; Pull.matchEffect;',
          "Pull.matchEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Deferred } from "effect"; Deferred.complete;',
          "Deferred.complete handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Deferred } from "effect"; Deferred.into;',
          "Deferred.into handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Queue } from "effect"; Queue.into;',
          "Queue.into handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Queue } from "effect"; Queue.poll;',
          "Queue.poll handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Queue } from "effect"; Queue.takeUnsafe;',
          "Queue.takeUnsafe handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberSet } from "effect"; FiberSet.makeRuntime;',
          "FiberSet.makeRuntime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberSet } from "effect"; FiberSet.makeRuntimePromise;',
          "FiberSet.makeRuntimePromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberSet } from "effect"; FiberSet.run;',
          "FiberSet.run handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberSet } from "effect"; FiberSet.runtime;',
          "FiberSet.runtime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberSet } from "effect"; FiberSet.runtimePromise;',
          "FiberSet.runtimePromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberMap } from "effect"; FiberMap.makeRuntime;',
          "FiberMap.makeRuntime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberMap } from "effect"; FiberMap.makeRuntimePromise;',
          "FiberMap.makeRuntimePromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberMap } from "effect"; FiberMap.run;',
          "FiberMap.run handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberMap } from "effect"; FiberMap.runtime;',
          "FiberMap.runtime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberMap } from "effect"; FiberMap.runtimePromise;',
          "FiberMap.runtimePromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberHandle } from "effect"; FiberHandle.makeRuntime;',
          "FiberHandle.makeRuntime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberHandle } from "effect"; FiberHandle.makeRuntimePromise;',
          "FiberHandle.makeRuntimePromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberHandle } from "effect"; FiberHandle.run;',
          "FiberHandle.run handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberHandle } from "effect"; FiberHandle.runtime;',
          "FiberHandle.runtime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberHandle } from "effect"; FiberHandle.runtimePromise;',
          "FiberHandle.runtimePromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Pool } from "effect"; Pool.make;',
          "Pool.make handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Pool } from "effect"; Pool.makeWithStrategy;',
          "Pool.makeWithStrategy handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Pool } from "effect"; Pool.makeWithTTL;',
          "Pool.makeWithTTL handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Runtime } from "effect"; Runtime.makeRunMain;',
          "Runtime.makeRunMain handles failures it does not name",
        ),
        withExpectedDiagnostics("receiver.addObserver();"),
        withExpectedDiagnostics("const { addObserver } = receiver;"),
        withExpectedDiagnostics('const { "addObserver": alias } = receiver;'),
        withExpectedDiagnostics("receiver.pollUnsafe();"),
        withExpectedDiagnostics("const { pollUnsafe } = receiver;"),
        withExpectedDiagnostics('const { "pollUnsafe": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runCallback();"),
        withExpectedDiagnostics("const { runCallback } = receiver;"),
        withExpectedDiagnostics('const { "runCallback": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runFork();"),
        withExpectedDiagnostics("const { runFork } = receiver;"),
        withExpectedDiagnostics('const { "runFork": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runPromise();"),
        withExpectedDiagnostics("const { runPromise } = receiver;"),
        withExpectedDiagnostics('const { "runPromise": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runPromiseExit();"),
        withExpectedDiagnostics("const { runPromiseExit } = receiver;"),
        withExpectedDiagnostics('const { "runPromiseExit": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runSync();"),
        withExpectedDiagnostics("const { runSync } = receiver;"),
        withExpectedDiagnostics('const { "runSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runSyncExit();"),
        withExpectedDiagnostics("const { runSyncExit } = receiver;"),
        withExpectedDiagnostics('const { "runSyncExit": alias } = receiver;'),
        withExpectedDiagnostics("receiver.runMain();"),
        withExpectedDiagnostics("const { runMain } = receiver;"),
        withExpectedDiagnostics('const { "runMain": alias } = receiver;'),
        withExpectedDiagnostics('import { runMain } from "sample"; runMain;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "runMain": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; Result.getOrElse;',
          "Result.getOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; Result.getOrNull;',
          "Result.getOrNull handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; Result.getOrUndefined;',
          "Result.getOrUndefined handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; Result.getSuccess;',
          "Result.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; Result.orElse;',
          "Result.orElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Exit } from "effect"; Exit.getSuccess;',
          "Exit.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Option } from "effect"; Option.getSuccess;',
          "Option.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Option } from "effect"; Option.liftThrowable;',
          "Option.liftThrowable handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { UndefinedOr } from "effect"; UndefinedOr.liftThrowable;',
          "UndefinedOr.liftThrowable handles failures it does not name",
        ),
      ],
    },
    {
      rule: "no-sync-file-access",
      valid: [],
      invalid: [
        withExpectedDiagnostics('import { accessSync } from "sample"; accessSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "accessSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { existsSync } from "sample"; existsSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "existsSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { fstatSync } from "sample"; fstatSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "fstatSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { lstatSync } from "sample"; lstatSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "lstatSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { opendirSync } from "sample"; opendirSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "opendirSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { readFileSync } from "sample"; readFileSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "readFileSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { readSync } from "sample"; readSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "readSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { readdirSync } from "sample"; readdirSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "readdirSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { readlinkSync } from "sample"; readlinkSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "readlinkSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { readvSync } from "sample"; readvSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "readvSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { realpathSync } from "sample"; realpathSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "realpathSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { statSync } from "sample"; statSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "statSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { statfsSync } from "sample"; statfsSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "statfsSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { appendFileSync } from "sample"; appendFileSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "appendFileSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { writeFileSync } from "sample"; writeFileSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "writeFileSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { writeSync } from "sample"; writeSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "writeSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { writevSync } from "sample"; writevSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "writevSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { fsyncSync } from "sample"; fsyncSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "fsyncSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { fdatasyncSync } from "sample"; fdatasyncSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "fdatasyncSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { openSync } from "sample"; openSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "openSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics('import { closeSync } from "sample"; closeSync;'),
        withExpectedDiagnostics(
          'import * as moduleNamespace from "sample"; const { "closeSync": alias } = moduleNamespace;',
        ),
        withExpectedDiagnostics("receiver.accessSync();"),
        withExpectedDiagnostics("const { accessSync } = receiver;"),
        withExpectedDiagnostics('const { "accessSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.existsSync();"),
        withExpectedDiagnostics("const { existsSync } = receiver;"),
        withExpectedDiagnostics('const { "existsSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.fstatSync();"),
        withExpectedDiagnostics("const { fstatSync } = receiver;"),
        withExpectedDiagnostics('const { "fstatSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.lstatSync();"),
        withExpectedDiagnostics("const { lstatSync } = receiver;"),
        withExpectedDiagnostics('const { "lstatSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.opendirSync();"),
        withExpectedDiagnostics("const { opendirSync } = receiver;"),
        withExpectedDiagnostics('const { "opendirSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.readFileSync();"),
        withExpectedDiagnostics("const { readFileSync } = receiver;"),
        withExpectedDiagnostics('const { "readFileSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.readSync();"),
        withExpectedDiagnostics("const { readSync } = receiver;"),
        withExpectedDiagnostics('const { "readSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.readdirSync();"),
        withExpectedDiagnostics("const { readdirSync } = receiver;"),
        withExpectedDiagnostics('const { "readdirSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.readlinkSync();"),
        withExpectedDiagnostics("const { readlinkSync } = receiver;"),
        withExpectedDiagnostics('const { "readlinkSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.readvSync();"),
        withExpectedDiagnostics("const { readvSync } = receiver;"),
        withExpectedDiagnostics('const { "readvSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.realpathSync();"),
        withExpectedDiagnostics("const { realpathSync } = receiver;"),
        withExpectedDiagnostics('const { "realpathSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.statSync();"),
        withExpectedDiagnostics("const { statSync } = receiver;"),
        withExpectedDiagnostics('const { "statSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.statfsSync();"),
        withExpectedDiagnostics("const { statfsSync } = receiver;"),
        withExpectedDiagnostics('const { "statfsSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.appendFileSync();"),
        withExpectedDiagnostics("const { appendFileSync } = receiver;"),
        withExpectedDiagnostics('const { "appendFileSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.writeFileSync();"),
        withExpectedDiagnostics("const { writeFileSync } = receiver;"),
        withExpectedDiagnostics('const { "writeFileSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.writeSync();"),
        withExpectedDiagnostics("const { writeSync } = receiver;"),
        withExpectedDiagnostics('const { "writeSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.writevSync();"),
        withExpectedDiagnostics("const { writevSync } = receiver;"),
        withExpectedDiagnostics('const { "writevSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.fsyncSync();"),
        withExpectedDiagnostics("const { fsyncSync } = receiver;"),
        withExpectedDiagnostics('const { "fsyncSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.fdatasyncSync();"),
        withExpectedDiagnostics("const { fdatasyncSync } = receiver;"),
        withExpectedDiagnostics('const { "fdatasyncSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.openSync();"),
        withExpectedDiagnostics("const { openSync } = receiver;"),
        withExpectedDiagnostics('const { "openSync": alias } = receiver;'),
        withExpectedDiagnostics("receiver.closeSync();"),
        withExpectedDiagnostics("const { closeSync } = receiver;"),
        withExpectedDiagnostics('const { "closeSync": alias } = receiver;'),
      ],
    },
  ]),
});
