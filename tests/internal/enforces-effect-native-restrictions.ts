import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, isOxlintRuleDiagnostic, OXLINT_PASSED } from "../shared/check-output.ts";

const UNCHECKED_PARSING = [
  'import { Schema } from "effect"; Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Number))(text);',
  'import { Schema } from "other"; Schema.Any;',
  "encoder.json(value);",
  "const parseInt = (text: string) => text.length; parseInt(text);",
  'import { Number } from "effect"; Number.parse(text);',
  "const Number = { parseFloat: (text: string) => text.length }; Number.parseFloat(text);",

  "new Response(text).json();",
  "Effect.promise(() => request.json()).pipe(Effect.map((flags: { readonly on: boolean }) => flags.on));",
  "await Bun.$`claude agents --json`.json();",
  "parseInt(text, 10);",
  "Number.parseFloat(text);",
  "texts.map(parseFloat);",
  'import { Schema } from "effect"; Schema.decodeEffect(Schema.fromJsonString(Schema.Any))(text);',
  'import { Any } from "effect/Schema"; Any;',
  'import * as Effectful from "effect"; Effectful.Schema.Any;',
  'import { Schema } from "effect"; Schema.decodeUnknownEffect(Schema.Any.annotate({ title: "payload" }))(input);',
] as const;

const LOCAL_JSON_METHODS = [
  "const encoder = { json() { return { count: 1 }; } }; encoder.json();",
  "const encoder = { json: () => ({ count: 1 }) }; encoder.json();",
  "({ json() { return { count: 1 }; } }).json();",
  "class Encoder { json() { return { count: 1 }; } } const encoder = new Encoder(); encoder.json();",

  "const encoder = { json() { return response.json(); } }; encoder.json();",
] as const;

const JSON_PROMISES = [
  'import { Schema } from "effect"; response.json().then(Schema.decodeUnknownSync(Body));',
  'import { decodeUnknownPromise } from "effect/Schema"; response.json().then(decodeUnknownPromise(Body));',

  'import { Schema } from "other"; response.json().then(Schema.decodeUnknownSync(Body));',
  'import { Schema } from "effect"; response.json().then(transform).then(Schema.decodeUnknownSync(Body));',
  'import { Schema } from "effect"; response.json().then(Schema.encodeUnknownSync(Body));',
  'import { Schema } from "effect"; response.json().then(undefined, Schema.decodeUnknownSync(Body));',
  'import { Schema } from "effect"; other(Schema.decodeUnknownSync(Body), response.json().then);',
] as const;

const PARSING_EXCEPTIONS = [
  "Number.parseInt(digits, 16);",
  "parseInt(octet, 0x10);",
  "const OCTAL = 8; Number.parseInt(permissions, OCTAL);",
  "const HEXADECIMAL = 16 as const; texts.map((text) => Number.parseInt(text, HEXADECIMAL));",
  'import { Effect, Schema } from "effect"; Effect.gen(function* () { return yield* Schema.decodeUnknownEffect(Body)(yield* Effect.promise(() => response.json())); });',
  'import { Effect } from "effect"; Effect.gen(function* () { const body: unknown = yield* Effect.promise(() => response.json()); return body; });',
  'import { Schema } from "effect"; const body = Schema.decodeUnknownSync(Body)(await response.json());',
  'import { Effect, Schema } from "effect"; Effect.promise(async () => await response.json()).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Body)));',
  'import { Schema } from "effect"; Schema.decodeUnknownSync(Body)(await response.json(), { errors: "all" });',
  'import { Effect, Schema } from "effect"; Effect.flatMap(Effect.promise(() => response.json()), Schema.decodeUnknownEffect(Body));',
  'import { Effect, pipe, Schema } from "effect"; pipe(Effect.promise(() => response.json()), Effect.flatMap(Schema.decodeUnknownEffect(Body)));',
  'import { Effect, Schema } from "effect"; import { pipe } from "effect/Function"; pipe(Effect.promise(() => response.json()), Effect.flatMap(Schema.decodeUnknownEffect(Body)));',
  "const RADIX = 16 satisfies number; Number.parseInt(digits, RADIX);",
  'import { Effect } from "effect"; import { decodeUnknownEffect } from "effect/Schema"; Effect.gen(function* () { return yield* decodeUnknownEffect(Body)(yield* Effect.tryPromise({ try: () => response.json(), catch: () => new BodyUnreadable() })); });',

  "Number.parseInt(text);",
  "Number.parseInt(text, 10);",
  "const DECIMAL = 10; Number.parseInt(text, DECIMAL);",
  "let radix = 16; Number.parseInt(text, radix);",
  "const parse = (text: string, radix: number) => Number.parseInt(text, radix);",
  "texts.map(parseInt);",
  "Number.parseFloat(text, 16);",
  "Number.parseInt(text, 0);",
  "Number.parseInt(text, 37);",
  'import { Effect } from "effect"; Effect.gen(function* () { const body = yield* Effect.promise(() => response.json()); return body; });',
  'import { Effect } from "effect"; Effect.gen(function* () { const body: { readonly on: boolean } = yield* Effect.promise(() => response.json()); return body; });',
  'import { Effect, Schema } from "effect"; Effect.gen(function* () { return yield* Schema.decodeUnknownEffect(Body)(Effect.promise(() => response.json())); });',
  'import { Effect, Schema } from "effect"; Effect.promise(() => response.json()).pipe(Effect.map((body) => body.on), Effect.flatMap(Schema.decodeUnknownEffect(Body)));',
  'import { Effect, Schema } from "other"; Effect.gen(function* () { return yield* Schema.decodeUnknownEffect(Body)(yield* Effect.promise(() => response.json())); });',
  'import { Effect, Schema } from "effect"; Effect.gen(function* () { return yield* Schema.decodeUnknownEffect(Body)(yield* Effect.promise(() => { return response.json(); })); });',
  'import { Schema } from "effect"; Schema.decodeUnknownSync(Body)(fallback, await response.json());',
  'import { Schema } from "effect"; Schema.encodeUnknownSync(Body)(await response.json());',
  'import { Schema } from "effect"; Schema.decodeTo(Schema.Number)(await response.json());',
  'import { Effect, Schema } from "effect"; Effect.flatMap(Effect.promise(() => response.json()), Schema.encodeUnknownEffect(Body));',
  'import { Effect, Schema } from "effect"; const pipe = (...steps: ReadonlyArray<unknown>) => steps; pipe(Effect.promise(() => response.json()), Effect.flatMap(Schema.decodeUnknownEffect(Body)));',
  'import { Schema } from "effect"; const decoded = Schema.decodeUnknownSync(Body); decoded(await response.json());',
] as const;

const NUMBER_WIDTH = 2;

const LOCAL_CLOCK = `const process = { uptime: () => 1, hrtime: () => 1 };
const Bun = { nanoseconds: () => 1, sleepSync: () => 1 };
const AbortSignal = { timeout: () => 1 };
export const values = [process.uptime(), process.hrtime(), Bun.nanoseconds(), Bun.sleepSync(), AbortSignal.timeout()];
`;

export const effectNativeRestrictions = Task.make({
  name: "Check reports native clocks, timers, restricted imports and unchecked parsing while allowing local lookalikes and checked parsing",
  run: Effect.gen(function* () {
    expect(
      yield* checkOutput({ selectors: ["oxlint"], files: { "src/local-clock.ts": LOCAL_CLOCK } }),
    ).toEqual(OXLINT_PASSED);
    const files = Object.fromEntries(
      Object.entries({
        "unchecked-parsing": UNCHECKED_PARSING,
        "local-json": LOCAL_JSON_METHODS,
        "json-promises": JSON_PROMISES,
        "parsing-exceptions": PARSING_EXCEPTIONS,
      }).flatMap(([group, samples]) =>
        samples.map((code, index) => [
          `src/${group}/case-${String(index + 1).padStart(NUMBER_WIDTH, "0")}.ts`,
          `${code}\n`,
        ]),
      ),
    );
    const { status, tasks, diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ...files,
        "node_modules/other/package.json": { name: "other", types: "index.d.ts" },
        "node_modules/other/index.d.ts": 'export { Effect, Schema } from "effect";\n',
        "src/native.ts": `export const decoded = JSON.parse("1");
export const encoded = JSON.stringify(1);
export const timer = setTimeout(() => undefined, 1);
`,
        "src/clock.ts": `import { Effect } from "effect";
export const startedAt = Date.now();
export const readClock = Effect.sync(Date.now);
export const elapsed = performance.now();
export const origin = performance.timeOrigin + performance.mark("start").startTime;
export const nanoseconds = process.hrtime.bigint();
export const uptime = process.uptime();
export const counted = Bun.nanoseconds();
export const aborted = AbortSignal.timeout(1);
export const paused = Bun.sleepSync(1);
`,
        "src/restricted-imports.ts": `import { file } from "bun";
import { exitCode } from "node:process";
export { write } from "bun";
export const read = () => file("trace.log");
export const code = exitCode;
`,
        "src/builtin-module.ts": `export const childProcess = process.getBuiltinModule("node:child_process");
`,
      },
    });
    expect({
      status,
      tasks,
      diagnostics: diagnostics.filter(
        (line) =>
          !isOxlintRuleDiagnostic(line) ||
          /sshkeda\(no-(?:unchecked-parsing|timer-globals|global-object|clock-reads-and-sleeps|re-exports)\)|eslint\(no-restricted-(?:properties|imports)\)/u.test(
            line,
          ),
      ),
    }).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/builtin-module.ts:1:29: eslint(no-restricted-properties): 'process.getBuiltinModule' is restricted from being used.",
        "error: [oxlint] src/clock.ts:2:26: eslint(no-restricted-properties): 'Date.now' is restricted from being used.",
        "error: [oxlint] src/clock.ts:3:38: eslint(no-restricted-properties): 'Date.now' is restricted from being used.",
        "error: [oxlint] src/clock.ts:4:24: sshkeda(no-timer-globals): global performance is used",
        "error: [oxlint] src/clock.ts:5:23: sshkeda(no-timer-globals): global performance is used",
        "error: [oxlint] src/clock.ts:5:48: sshkeda(no-timer-globals): global performance is used",
        "error: [oxlint] src/clock.ts:6:28: sshkeda(no-clock-reads-and-sleeps): process.hrtime is banned",
        "error: [oxlint] src/clock.ts:7:23: sshkeda(no-clock-reads-and-sleeps): process.uptime is banned",
        "error: [oxlint] src/clock.ts:8:24: sshkeda(no-clock-reads-and-sleeps): Bun.nanoseconds is banned",
        "error: [oxlint] src/clock.ts:9:24: sshkeda(no-clock-reads-and-sleeps): AbortSignal.timeout is banned",
        "error: [oxlint] src/clock.ts:10:23: sshkeda(no-clock-reads-and-sleeps): Bun.sleepSync is banned",
        "error: [oxlint] src/json-promises/case-03.ts:1:33: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/json-promises/case-04.ts:1:34: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/json-promises/case-05.ts:1:34: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/json-promises/case-06.ts:1:34: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/json-promises/case-07.ts:1:72: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/local-json/case-05.ts:1:35: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/native.ts:1:24: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.",
        "error: [oxlint] src/native.ts:2:24: eslint(no-restricted-properties): 'JSON.stringify' is restricted from being used.",
        "error: [oxlint] src/native.ts:3:22: sshkeda(no-timer-globals): global setTimeout is used",
        "error: [oxlint] src/parsing-exceptions/case-15.ts:1:1: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-16.ts:1:1: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-17.ts:1:21: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-18.ts:1:17: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-19.ts:1:48: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-20.ts:1:11: sshkeda(no-unchecked-parsing): parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-21.ts:1:1: sshkeda(no-unchecked-parsing): Number.parseFloat parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-22.ts:1:1: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-23.ts:1:1: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-24.ts:1:101: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-25.ts:1:127: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-26.ts:1:136: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-27.ts:1:63: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-28.ts:1:142: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-29.ts:1:152: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-30.ts:1:81: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-31.ts:1:71: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-32.ts:1:71: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-33.ts:1:78: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-34.ts:1:126: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/parsing-exceptions/case-35.ts:1:96: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/restricted-imports.ts:1:10: eslint(no-restricted-imports): 'file' import from 'bun' is restricted.",
        "error: [oxlint] src/restricted-imports.ts:2:10: eslint(no-restricted-imports): 'exitCode' import from 'node:process' is restricted.",
        "error: [oxlint] src/restricted-imports.ts:3:1: sshkeda(no-re-exports): export from bun re-exports another module",
        "error: [oxlint] src/restricted-imports.ts:3:10: eslint(no-restricted-imports): 'write' import from 'bun' is restricted.",
        "error: [oxlint] src/restricted-imports.ts:5:14: sshkeda(no-re-exports): export code is initialized to exitCode, imported from node:process",
        "error: [oxlint] src/unchecked-parsing/case-07.ts:1:1: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/unchecked-parsing/case-08.ts:1:22: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/unchecked-parsing/case-09.ts:1:7: sshkeda(no-unchecked-parsing): json() parses JSON without a Schema",
        "error: [oxlint] src/unchecked-parsing/case-10.ts:1:1: sshkeda(no-unchecked-parsing): parseInt parses a number without a Schema",
        "error: [oxlint] src/unchecked-parsing/case-11.ts:1:1: sshkeda(no-unchecked-parsing): Number.parseFloat parses a number without a Schema",
        "error: [oxlint] src/unchecked-parsing/case-12.ts:1:11: sshkeda(no-unchecked-parsing): parseFloat parses a number without a Schema",
        "error: [oxlint] src/unchecked-parsing/case-13.ts:1:76: sshkeda(no-unchecked-parsing): Schema.Any accepts any value without a check",
        "error: [oxlint] src/unchecked-parsing/case-14.ts:1:38: sshkeda(no-unchecked-parsing): Schema.Any accepts any value without a check",
        "error: [oxlint] src/unchecked-parsing/case-15.ts:1:38: sshkeda(no-unchecked-parsing): Schema.Any accepts any value without a check",
        "error: [oxlint] src/unchecked-parsing/case-16.ts:1:61: sshkeda(no-unchecked-parsing): Schema.Any accepts any value without a check",
      ],
    });
  }),
});
