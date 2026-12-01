import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const configReadsStayInConfigFiles = Task.make({
  name: "no-config-reads rejects environment, raw command-line argument and Effect Config reads",
  run: checkRuleOutput("configReadsStayInConfigFiles", [
    {
      rule: "no-config-reads",
      valid: [
        "process.exit(1);",
        "const process = { env: {} }; process.env;",
        'import { Config } from "other"; Config.string("PORT");',
        'import type { Config } from "effect"; type Port = Config.Config<number>;',
        'import { cwd } from "node:process"; cwd();',
        'import { Config, Effect } from "effect"; Effect.catchIf(Config.isConfigError, recover);',
        'import { Config } from "effect"; Schema.instanceOf(Config.ConfigError);',
        'import { Stdio } from "effect"; Stdio.make;',
        'import { Stdio } from "effect"; Stdio.Stdio;',
        'import * as Stdio from "effect/Stdio"; Stdio.Stdio;',
        'import { Config } from "effect"; class Settings { Config(): number { return 1; } }',
        'import { Config } from "effect"; class Settings { Config = 1; }',
      ],
      invalid: [
        withExpectedDiagnostics("process.env.HOME;", "process.env reads configuration"),
        withExpectedDiagnostics('process.env["HOME"];', "process.env reads configuration"),
        withExpectedDiagnostics("const { env } = process;", "process.env reads configuration"),
        withExpectedDiagnostics(
          'import { env } from "node:process";',
          "env from node:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { Config } from "effect"; Config.string("PORT");',
          "Config.string reads configuration",
        ),
        withExpectedDiagnostics(
          'import { Config as Settings } from "effect"; Settings.int("PORT");',
          "Config.int reads configuration",
        ),
        withExpectedDiagnostics(
          'import * as Config from "effect/Config"; Config.schema(Port, "PORT");',
          "Config.schema reads configuration",
        ),
        withExpectedDiagnostics(
          'import { string } from "effect/Config"; string("PORT");',
          "Config.string reads configuration",
        ),
        withExpectedDiagnostics(
          "(process satisfies NodeJS.Process).env.HOME;",
          "process.env reads configuration",
        ),
        withExpectedDiagnostics(
          "(process as NodeJS.Process).env.HOME;",
          "process.env reads configuration",
        ),
        withExpectedDiagnostics("process!.env.HOME;", "process.env reads configuration"),
        withExpectedDiagnostics(
          "const runtime = process satisfies NodeJS.Process; runtime.env.HOME;",
          "process.env reads configuration",
        ),
        withExpectedDiagnostics(
          "const { env } = process satisfies NodeJS.Process;",
          "process.env reads configuration",
        ),
        withExpectedDiagnostics(
          'import { Config } from "effect"; (Config satisfies typeof Config).string("PORT");',
          "Config.string reads configuration",
        ),
        withExpectedDiagnostics(
          'import * as runtime from "node:process"; (runtime as NodeJS.Process).env.HOME;',
          "process.env reads configuration",
        ),
        withExpectedDiagnostics(
          "Bun.env.HOME;",
          "Bun.env reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "import.meta.env.HOME;",
          "import.meta.env reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
      ],
    },
  ]),
});

export const rawArgumentsAreBanned = Task.make({
  name: "no-config-reads rejects process.argv, process.argv0, Bun.argv and parseArgs from node:util however they are reached, through a constant alias of process or Bun or a constant key included",
  run: checkRuleOutput("rawArgumentsAreBanned", [
    {
      rule: "no-config-reads",
      valid: [
        "const process = { argv: [] }; process.argv;",
        "const Bun = { argv: [] }; Bun.argv;",
        'import { cwd } from "node:process"; cwd();',
        'import { inspect } from "node:util"; inspect(1);',
        'import type { ParseArgsConfig } from "node:util";',
        'import { parseArgs } from "other"; parseArgs();',
        'import { Stdio } from "effect"; Stdio.Stdio;',
        "const runtime = { argv: [] }; runtime.argv;",
        "const first = second; const second = first; first.argv;",
      ],
      invalid: [
        withExpectedDiagnostics("process.argv.slice(2);", "process.argv reads configuration"),
        withExpectedDiagnostics(
          'import { parseArgs } from "node:util"; parseArgs({});',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics("const { argv } = process;", "process.argv reads configuration"),
        withExpectedDiagnostics(
          'import { argv } from "node:process";',
          "argv from node:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import process from "node:process"; process.argv;',
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics(
          'import processModule from "node:process"; const { argv } = processModule;',
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics('process["argv"];', "process.argv reads configuration"),
        withExpectedDiagnostics(
          'const KEY = "argv"; process[KEY];',
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics(
          'const KEY = "argv" as const; process[KEY];',
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics(
          'const FIRST = "argv"; const SECOND = FIRST; process[SECOND];',
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics(
          'const KEY = "argv"; const { [KEY]: commandLine } = process;',
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics(
          "const runtime = process; runtime.argv;",
          "process.argv reads configuration",
        ),
        withExpectedDiagnostics(
          "process.argv0;",
          "process.argv0 reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "Bun.argv;",
          "Bun.argv reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "const { argv0: name } = process;",
          "process.argv0 reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "const { argv } = Bun;",
          "Bun.argv reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { argv0 } from "process";',
          "argv0 from process reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { argv } from "bun";',
          "argv from bun reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import * as processModule from "node:process"; processModule.argv0;',
          "process.argv0 reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import { parseArgs as parse } from "util";',
          "parseArgs from util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import * as util from "node:util"; util.parseArgs({});',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import util from "node:util"; util.parseArgs({});',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import util from "node:util"; const { parseArgs } = util;',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          "const runtime = Bun; const { argv } = runtime;",
          "Bun.argv reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        withExpectedDiagnostics(
          'import processModule from "node:process"; const runtime = processModule; runtime.argv0;',
          "process.argv0 reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
      ],
    },
  ]),
});

export const commandSpawnStaysInOneFile = Task.make({
  name: "no-command-spawn rejects Bun spawning, child_process imports and Effect ChildProcess",
  run: checkRuleOutput("commandSpawnStaysInOneFile", [
    {
      rule: "no-command-spawn",
      valid: [
        "const Bun = { spawn: () => 1 }; Bun.spawn();",
        'import type { ChildProcess } from "node:child_process";',
      ],
      invalid: [
        withExpectedDiagnostics('Bun.spawn(["git"]);', "Bun.spawn starts a command directly"),
        withExpectedDiagnostics(
          'import { spawn } from "node:child_process";',
          "spawn from node:child_process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { ChildProcess } from "effect/process"; ChildProcess.make("git", []);',
          "ChildProcess from effect/process starts a command directly",
        ),
        withExpectedDiagnostics(
          'Bun.spawnSync(["git"]);',
          "Bun.spawnSync starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          "Bun.$`git status`;",
          "Bun.$ starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        withExpectedDiagnostics(
          'import { execSync } from "child_process";',
          "child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
      ],
    },
  ]),
});

export const serviceDeclarationsStayInApprovedFiles = Task.make({
  name: "no-service-declarations rejects Context.Service and Context.Reference from effect, naming the declared service when it has a class name",
  run: checkRuleOutput("serviceDeclarationsStayInApprovedFiles", [
    {
      rule: "no-service-declarations",
      valid: [
        'import { Context } from "other"; Context.Service;',
        'import { Context } from "effect"; Context.get;',
        "Context.Service;",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Context } from "effect"; class Store extends Context.Service<Store>()("Store") {}',
          'Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        ),
        withExpectedDiagnostics(
          'import { Context } from "effect"; Context.Reference;',
          "Context.Reference declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        ),
        withExpectedDiagnostics(
          'import * as Context from "effect/Context"; Context.Service;',
          "Context.Service declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        ),
        withExpectedDiagnostics(
          'import * as Library from "effect"; Library.Context.Service;',
          "Context.Service declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        ),
        withExpectedDiagnostics(
          'import { Service } from "effect/Context"; Service;',
          "Context.Service declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        ),
        withExpectedDiagnostics(
          'import { Service as Factory } from "effect/Context"; class Store extends Factory<Store>()("Store") {}',
          'Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        ),
      ],
    },
  ]),
});

export const grantedFilesDeclareOnlyListedNamedServices = Task.make({
  name: "no-service-declarations in a file granted services reports an unlisted or unnamed service once each",
  run: checkRuleOutput("grantedFilesDeclareOnlyListedNamedServices", [
    {
      rule: "no-service-declarations",
      valid: [
        {
          code: 'import { Context } from "effect"; class Store extends Context.Service<Store>()("Store") {}',
          grant: { declaresServices: ["Store"] },
        },
      ],
      invalid: [
        {
          code: 'import { Context } from "effect"; class Cache extends Context.Service<Cache>()("Cache") {}',
          grant: { declaresServices: ["Store"] },
          errors: ["Context.Service declares unlisted service Cache"],
        },
        {
          code: 'import { Context } from "effect"; const service = class extends Context.Service()("Store") {};',
          grant: { declaresServices: ["Store"] },
          errors: ["Context.Service declares a service without a class name"],
        },
      ],
    },
  ]),
});

export const grantedServicesAreDeclared = Task.make({
  name: "no-unused-service-grants reports each granted service the file does not declare",
  run: checkRuleOutput("grantedServicesAreDeclared", [
    {
      rule: "no-unused-service-grants",
      valid: [
        "export const VALUE = 1;",
        {
          code: 'import { Context } from "effect"; class Store extends Context.Service<Store>()("Store") {}',
          grant: { declaresServices: ["Store"] },
        },
        {
          code: 'import * as Context from "effect/Context"; const Store = Context.Reference<number>()("Store", { defaultValue: () => 1 });',
          grant: { declaresServices: ["Store"] },
        },
        {
          code: 'import { Service } from "effect/Context"; class Store extends Service<Store>()("Store") {}',
          grant: { declaresServices: ["Store"] },
        },
      ],
      invalid: [
        {
          code: "export const VALUE = 1;",
          grant: { declaresServices: ["Store"] },
          errors: ["granted service Store is not declared here"],
        },
        {
          code: 'import { Context } from "other"; class Store extends Context.Service<Store>()("Store") {}',
          grant: { declaresServices: ["Store"] },
          errors: ["granted service Store is not declared here"],
        },
        {
          code: 'import { Context } from "effect"; class Cache extends Context.Service<Cache>()("Cache") {}',
          grant: { declaresServices: ["Store", "Limit"] },
          errors: [
            "granted service Limit is not declared here",
            "granted service Store is not declared here",
          ],
        },
      ],
    },
  ]),
});
