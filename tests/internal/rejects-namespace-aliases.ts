import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const namespacesNeedAMember = Task.make({
  name: "no-namespace-aliases reports an Effect module, a module or namespace a permission ban names members of, or a banned global that is aliased, destructured, spread, passed or read with a computed key, and leaves members, calls, typeof, instanceof, Object.keys, types and local names alone",
  run: checkRuleOutput("namespacesNeedAMember", [
    {
      rule: "no-namespace-aliases",
      valid: [
        'import { Effect } from "effect"; work.pipe(Effect.orDie);',
        'import { Effect } from "effect"; const run = Effect["map"];',
        'import * as Effects from "effect"; Effects.Effect.succeed(1);',
        'import { pipe } from "effect"; const piped = pipe(1, (value) => value);',
        'import { succeed } from "effect/Effect"; const lifted = succeed;',
        'import { Schema } from "effect"; const Name = Schema.String;',
        'import type { Effect } from "effect"; type Work = Effect.Effect<void>;',
        'import { Effect } from "effect"; type Module = typeof Effect;',
        "const parsed = JSON.parse(text);",
        "const moment = new Date(0);",
        "const isMoment = value instanceof Date;",
        'const hasBun = typeof Bun !== "undefined";',
        "const JSON = { parse: (text: string) => text }; const Text = JSON;",
        'import { Effect } from "other"; const Run = Effect;',
        'import { process } from "./processor.ts"; const callback = process;',
        'import { Stream } from "effect"; const recover = Stream.catch;',
        'import { parseArgs } from "./arguments.ts"; const parse = parseArgs;',
        'import * as Local from "./node-util.ts"; const Library = Local;',
        'import type * as Util from "node:util"; type Parse = typeof Util.parseArgs;',
        "const Atomics = { wait: () => 0 }; const waits = Atomics;",
        'import { Task } from "@sshkeda/task"; const Tasks = Task; Tasks.make(definition);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import * as Library from "effect"; const Run = ((Library as typeof Library) satisfies object).Effect;',
          "Library is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const parse = (JSON as typeof JSON).parse;",
          "JSON is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const Run = Effect; work.pipe(Run.orDie);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const { orDie } = Effect;',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Steps from "effect/Effect"; const Run = { ...Steps };',
          "Steps is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Effects from "effect"; const Run = Effects.Effect;',
          "Effects.Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Effects from "effect"; const Library = Effects;',
          "Effects is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const run = (name: string) => Stream[name];',
          "Stream is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const KEY = "orDie"; const run = Stream[KEY];',
          "Stream is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Util from "node:util"; const library = Util; library.parseArgs();',
          "Util is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import Util from "util"; const KEY = "parseArgs"; Util[KEY]();',
          "Util is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Process from "effect/process"; const commands = Process; commands.ChildProcess.make("ls");',
          "Process is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; const schemas = Schema; const Text = schemas.declare(isText);',
          "Schema is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Effects from "effect"; const { Stream: { orDie } } = Effects;',
          "Effects is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const Run = Effect; inspect(Run);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe((0, Effect).orDie);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const waits = Atomics; waits.wait(cell, 0, 0, 1);",
          "Atomics is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const numbers = texts.map(Number);",
          "Number is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const members = Object.values(Effect);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const members = Object.entries(Effect);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const members = Object.getOwnPropertyDescriptors(Effect);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const Object = { keys: (value: unknown) => value }; Object.keys(Effect);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const formats = Intl; new formats.DateTimeFormat();",
          "Intl is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const Numbers = Number; Numbers.parseFloat(text);",
          "Number is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Module from "node:module"; const loader = Module; loader.createRequire(import.meta.url);',
          "Module is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import Module from "node:module"; const KEY = "createRequire"; Module[KEY](import.meta.url);',
          "Module is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Module } from "node:module"; const Loader = Module; Loader.createRequire(import.meta.url);',
          "Module is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Modules from "node:module"; const { Module: { createRequire } } = Modules;',
          "Modules is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { BunChildProcessSpawner } from "@effect/platform-bun"; const Spawner = BunChildProcessSpawner;',
          "BunChildProcessSpawner is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Runtime from "bun"; const KEY = "spawn"; Runtime[KEY](["ls"]);',
          "Runtime is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; register(Layer as unknown);',
          "Layer is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { HttpClient } from "effect/http"; const Client = HttpClient;',
          "HttpClient is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const Text = JSON; Text.parse(text);",
          "JSON is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const Moment = Date; Moment.now();",
          "Date is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const methods = { Reflect };",
          "Reflect is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "const output = console; output.log(1);",
          "console is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          "inspect(process);",
          "process is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Runtime from "bun"; const Server = Runtime;',
          "Runtime is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import * as Library from "effect"; const Run = (Library satisfies object).Effect;',
          "Library is used without naming a member, so the bans on its members can't see which one runs",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe((Effect as typeof Effect).orDie);',
          "Effect is used without naming a member, so the bans on its members can't see which one runs",
        ),
      ],
    },
  ]),
});
