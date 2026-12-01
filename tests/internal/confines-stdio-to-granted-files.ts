import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, isOxlintRuleDiagnostic } from "../shared/check-output.ts";
import { encodeFixtureJson, lintConfigSource } from "../shared/checked-project.ts";

const READS_ARGUMENTS = `import { Effect, Stdio } from "effect";
export const program = Effect.gen(function* () {
  const stdio = yield* Stdio.Stdio;
  return yield* stdio.args;
});
`;

const ARGUMENT_READS = {
  "direct.ts": READS_ARGUMENTS,
  "parameter.ts": `import type { Stdio } from "effect";
export const argumentsOf = (service: Stdio.Stdio) => service.args;
`,
  "destructured.ts": `import type { Stdio } from "effect";
export const argumentsOf = ({ args: commandLine }: Stdio.Stdio) => commandLine;
`,
  "used.ts": `import { Stdio } from "effect";
export const program = Stdio.Stdio.use(({ args }) => args);
`,
  "generic.ts": `import type { Stdio } from "effect";
export const argumentsOf = <Service extends Stdio.Stdio>(service: Service) => service.args;
`,
  "flat-mapped.ts": `import { Effect } from "effect";
import { Stdio } from "effect/Stdio";
export const commandLineArguments = Effect.flatMap(Stdio, (stdio) => stdio.args);
`,
  "yielded-destructured.ts": `import { Effect, Stdio } from "effect";
export const program = Effect.gen(function* () {
  const { args } = yield* Stdio.Stdio;
  return yield* args;
});
`,
  "element.ts": `import type { Stdio } from "effect";
export const argumentsOf = (service: Stdio.Stdio) => service["args"];
`,
  "console.ts": READS_ARGUMENTS,
  "quoted-key.ts": `import type { Stdio } from "effect";
export const argumentsOf = ({ "args": commandLine }: Stdio.Stdio) => commandLine;
`,
  "computed-key.ts": `import type { Stdio } from "effect";
export const argumentsOf = ({ ["args"]: commandLine }: Stdio.Stdio) => commandLine;
`,
  "constant-key.ts": `import type { Stdio } from "effect";
const KEY = "args";
export const argumentsOf = (service: Stdio.Stdio) => service[KEY];
`,
  "constant-computed-key.ts": `import type { Stdio } from "effect";
const KEY = "args";
export const argumentsOf = ({ [KEY]: commandLine }: Stdio.Stdio) => commandLine;
`,
  "generic-key.ts": `import type { Stdio } from "effect";
export const argumentsOf = <Key extends "args">(service: Stdio.Stdio, key: Key) => service[key];
`,
  "union.ts": `import type { Stdio } from "effect";
export const argumentsOf = (service: Stdio.Stdio | { readonly args: ReadonlyArray<string> }) => service.args;
`,
};

const WRITES_TO_THE_TERMINAL = `import { Effect, Stdio, Stream } from "effect";
export const program = Effect.gen(function* () {
  const stdio = yield* Stdio.Stdio;
  yield* Stream.run(Stream.make(new Uint8Array()), stdio.stdout());
  yield* Stream.run(Stream.make(new Uint8Array()), stdio.stderr());
});
`;

const TERMINAL_WRITES = {
  "direct-writes.ts": WRITES_TO_THE_TERMINAL,
  "used-writes.ts": `import { Stdio, Stream } from "effect";
export const program = Stdio.Stdio.use(({ stdout }) => Stream.run(Stream.make(), stdout()));
`,
  "element-writes.ts": `import type { Stdio } from "effect";
export const sinkOf = (service: Stdio.Stdio) => service["stderr"];
`,
  "constant-key-writes.ts": `import type { Stdio } from "effect";
const KEY = "stdout";
export const outputOf = (service: Stdio.Stdio) => service[KEY];
`,
  "generic-key-writes.ts": `import type { Stdio } from "effect";
export const sinkOf = <Key extends "stderr" | "stdout">(service: Stdio.Stdio, key: Key) => service[key];
`,
  "config-writes.ts": WRITES_TO_THE_TERMINAL,
};

const ALLOWED_USES = {
  "members.ts": `import { Effect, Layer, Stdio, Stream } from "effect";
declare const runtimeStdio: Stdio.Stdio;
export const SPREAD = Stdio.make({ ...runtimeStdio, stdin: Stream.empty });
export const LIVE = Layer.succeed(Stdio.Stdio, runtimeStdio);
export const input = Stdio.Stdio.use(({ stdin }) => Stream.runDrain(stdin));
export const terminal = Effect.map(Stdio.Stdio, (io) => io.stdinIsTerminal);
export const outputIsTerminal = Effect.flatMap(Stdio.Stdio, (io) => io.stdoutIsTerminal);
`,
  "unrelated.ts": `import type { Effect } from "effect";
export const parsed = { args: ["one"] };
export const { args } = parsed;
export const element = parsed["args"];
export const read = (service: { readonly args: Effect.Effect<ReadonlyArray<string>> }) => service.args;
`,
  "other-keys.ts": `import type { Stdio } from "effect";
const KEY = "stdin";
export const readOf = (service: Stdio.Stdio) => service[KEY];
export const inputOf = ({ ["stdin"]: input }: Stdio.Stdio) => input;
`,
  "config.ts": READS_ARGUMENTS,
  "console.ts": WRITES_TO_THE_TERMINAL,
};

const GRANT_USES = {
  "env.ts": 'export const home = process.env["HOME"];\n',
  "argv.ts": "export const words = process.argv.slice(2);\n",
  "global-env.ts": "export const home = globalThis.process.env.HOME;\n",
  "destructured-env.ts": "const { env } = process;\nexport const home = env.HOME;\n",
  "config.ts": 'import { Config } from "effect";\nexport const home = Config.string("HOME");\n',
  "config-module.ts":
    'import { string } from "effect/Config";\nexport const home = string("HOME");\n',
  "node-process.ts": 'import { env } from "node:process";\nexport const home = env.HOME;\n',
  "arguments.ts": READS_ARGUMENTS,
  "platform.ts": "export const platform = process.platform;\n",
  "typed-config.ts":
    'import type { Config } from "effect";\nexport type Home = Config.Config<string>;\n',
  "writes.ts": WRITES_TO_THE_TERMINAL,
  "parameter-writes.ts":
    'import type { Stdio } from "effect";\nexport const sinkOf = (service: Stdio.Stdio) => service.stdout;\n',
  "provided.ts":
    'import { Layer, Stdio } from "effect";\ndeclare const service: Stdio.Stdio;\nexport const LIVE = Layer.succeed(Stdio.Stdio, service);\n',
  "worker-pipes.ts":
    "export const outputOf = (thread: { readonly stdout: ReadableStream }) => thread.stdout;\n",
  "both.ts": "export const home = process.env.HOME;\n",
  "aliased-config.ts":
    'import { Config as Settings } from "effect";\nexport const port = Settings.int("PORT");\n',
  "namespace-config.ts":
    'import * as Effectful from "effect";\nexport const port = Effectful["Config"].int("PORT");\n',
  "constant-key.ts":
    'const ARGUMENTS = "argv";\nexport const words = process[ARGUMENTS].slice(2);\n',
  "instantiated-config.ts":
    'import { Config } from "effect";\nexport const optionalText = Config.option<string>;\n',
  "aliased-stdio.ts":
    'import { Stdio as Terminal } from "effect/Stdio";\nexport const terminalService = Terminal;\n',
  "bun-process.ts": 'import { env } from "bun:process";\nexport const home = env.HOME;\n',
  "computed-type-key.ts":
    'export const settings: { readonly [process.env.HOME as "home"]: string } = { home: "" };\n',
  "type-argument-key.ts":
    'const identity = <Value>(value: Value) => value;\nexport const settingsIdentity = identity<{ readonly [process.env.HOME as "home"]: string }>;\n',
  "ambient-import.ts":
    'declare module "virtual-settings" {\n  import { env as environment } from "node:process";\n  export const home: string | undefined;\n}\n',
  "extended-stdio.ts":
    'import type { Stdio } from "effect";\nexport interface Terminal extends Stdio.Stdio {}\n',
};

const READS_CONFIG_FILES = [
  "env.ts",
  "argv.ts",
  "global-env.ts",
  "destructured-env.ts",
  "config.ts",
  "config-module.ts",
  "node-process.ts",
  "arguments.ts",
  "platform.ts",
  "typed-config.ts",
  "aliased-config.ts",
  "namespace-config.ts",
  "constant-key.ts",
  "instantiated-config.ts",
  "bun-process.ts",
  "computed-type-key.ts",
  "type-argument-key.ts",
  "ambient-import.ts",
  "missing.ts",
] as const;

const WRITES_TO_THE_TERMINAL_FILES = [
  "writes.ts",
  "parameter-writes.ts",
  "provided.ts",
  "worker-pipes.ts",
  "aliased-stdio.ts",
  "extended-stdio.ts",
] as const;

const TERMINAL_ALLOWED = [
  'import type { Console } from "effect"; type Sink = Console.Console;',
  'import { Effect } from "effect"; Effect.log("ready");',
  'import { Console } from "other"; Console.log("ready");',
  "process.stdin;",
  "Bun.stdin;",
  "const process = { stdout: { write: (line: string) => line } }; process.stdout.write('ready');",
  'import { stdout } from "./terminal.ts"; stdout.write("ready");',
] as const;

const TERMINAL_REFUSED = [
  'import { Console } from "effect"; Console.log("ready");',
  'import { Console as Terminal } from "effect"; Terminal.setConsole;',
  'import * as Console from "effect/Console"; Console.setConsole;',
  'import { log } from "effect/Console"; log("ready");',
  'import * as Effectful from "effect"; Effectful.Console.log("ready");',
  'import { Console } from "effect"; const { log } = Console;',
  'import * as Terminal from "effect/Console"; const { log: write } = Terminal;',
  'process.stdout.write("ready");',
  'process.stderr.write("failed");',
  'Bun.stdout.writer().write("ready");',
  'Bun.write(Bun.stderr, "failed");',
  "const { stdout } = process; stdout.write('ready');",
  'import { stderr } from "node:process"; stderr.write("failed");',
  'import { stdout } from "bun"; stdout.writer();',
] as const;

const NODE_CONSOLE_NAMES = ["node:console", "console", "bun:console"] as const;

const NODE_CONSOLE_TYPES = NODE_CONSOLE_NAMES.map(
  (specifier) => `import type { Console } from "${specifier}"; type Sink = Console;`,
);

const NODE_CONSOLE_NAMED = NODE_CONSOLE_NAMES.map(
  (specifier) => `import { Console } from "${specifier}"; new Console(stream).log("x");`,
);

const NODE_CONSOLE_ALIASED = NODE_CONSOLE_NAMES.map(
  (specifier) => `import { Console as Formatter } from "${specifier}"; new Formatter(stream);`,
);

const NODE_CONSOLE_FORBIDDEN = NODE_CONSOLE_NAMES.flatMap((specifier) => [
  `import { Console, log } from "${specifier}"; log("x");`,
  `import { log } from "${specifier}"; log("x");`,
  `import terminal from "${specifier}"; terminal.log("x");`,
  `import * as terminal from "${specifier}"; new terminal.Console(stream);`,
  `import * as terminal from "${specifier}"; new (terminal satisfies typeof terminal).Console(stream);`,
  `new terminal.Console(stream); import * as terminal from "${specifier}";`,
  `import * as terminal from "${specifier}"; const { Console } = terminal;`,
  `import("${specifier}");`,
]);

const STDIO = 'import { Effect, Layer, Stdio, Stream } from "effect";\n';

const STDIO_ALLOWED = [
  `${STDIO}export const input = Stdio.Stdio.use(({ stdin }) => Stream.runDrain(stdin));`,
  `${STDIO}export const input = Stdio.Stdio.use((stdio) => Stream.runDrain(stdio.stdin));`,
  `${STDIO}export const program = Effect.gen(function* () { const stdio = yield* Stdio.Stdio; yield* Stream.runDrain(stdio.stdin); return yield* stdio.args; });`,
  `${STDIO}export const program = Effect.gen(function* () { return (yield* Stdio.Stdio).stdinIsTerminal; });`,
  `${STDIO}export const program = Effect.gen(function* () { const { args, stdoutIsTerminal } = yield* Stdio.Stdio; return [args, stdoutIsTerminal]; });`,
  `${STDIO}export const terminal = Effect.map(Stdio.Stdio, (io) => io.stderrIsTerminal);`,
  `${STDIO}export const commandLine = Effect.flatMap(Stdio.Stdio, ({ args }) => args);`,
  `${STDIO}export const service = Stdio.make(options);`,
  `${STDIO}export const program = Stdio.Stdio.pipe(Effect.flatMap((service) => service.args));`,
  'import { Effect, Stdio, pipe } from "effect"; export const program = pipe(Stdio.Stdio, Effect.flatMap((service) => service.args));',
  'import { Effect, Stdio } from "effect"; import { pipe } from "effect/Function"; export const program = pipe(Stdio.Stdio, Effect.map(({ stdinIsTerminal }) => stdinIsTerminal), Effect.map(String));',
  `${STDIO}export const program = Stdio.Stdio.pipe(Effect.map((service) => service.stdin), Effect.flatMap(Stream.runDrain));`,
  'import type { Stdio } from "effect"; export type Service = Stdio.Stdio;',
  'import { Stdio } from "other"; export const program = Stdio.Stdio.use(write);',
];

const STDIO_REFUSED = [
  `${STDIO}export const program = Stdio.Stdio.pipe(Effect.flatMap(write));`,
  `${STDIO}export const program = Stdio.Stdio.pipe(Effect.flatMap((service) => Stream.run(Stream.make("hello"), service.stdout())));`,
  `${STDIO}export const program = Stdio.Stdio.pipe(Effect.flatMap(Stdio.Stdio, (service) => service.args));`,
  `${STDIO}export const program = Stdio.Stdio.pipe(write);`,
  `${STDIO}export const program = Stdio.Stdio.pipe();`,
  'import { Effect, Stdio, pipe } from "effect"; export const program = pipe(Stdio.Stdio, Effect.flatMap(write));',
  'import { Effect, Stdio, pipe } from "effect"; export const program = pipe(Stdio.Stdio, (service) => service.stdout());',
  'import { Effect, Stdio } from "effect"; const pipe = (value, step) => step(value); export const program = pipe(Stdio.Stdio, Effect.flatMap((service) => service.args));',
  `${STDIO}export const program = Stdio.Stdio.pipe(Effect.tap((service) => service.stdoutIsTerminal), Effect.flatMap(write));`,
  'import { Effect, Stdio, pipe } from "effect"; export const program = pipe(Stdio.Stdio, Effect.tap((service) => service.stdoutIsTerminal), Effect.flatMap(write));',
  `${STDIO}export const program = Effect.tap(Stdio.Stdio, (service) => service.stdoutIsTerminal).pipe(Effect.flatMap(write));`,

  `${STDIO}const writeOutput = (service: { readonly "stdout": () => ReturnType<Stdio.Stdio["stdout"]> }) => Stream.run(Stream.make("hello"), service.stdout());\nexport const program = Stdio.Stdio.use(writeOutput);`,
  `${STDIO}const writeOutput = (service: Pick<Stdio.Stdio, "stdout">) => Stream.run(Stream.make("hello"), service.stdout());\nexport const program = Stdio.Stdio.use(writeOutput);`,
  `${STDIO}export const program = Stdio.Stdio.use((io) => Stream.run(Stream.make("hello"), io.stdout()));`,
  `${STDIO}export const program = Stdio.Stdio.use(({ stdin, stderr }) => Stream.run(stdin, stderr()));`,
  `${STDIO}export const program = Effect.gen(function* () { const stdio = yield* Stdio.Stdio; yield* Stream.run(stdio.stdin, stdio.stdout()); });`,
  `${STDIO}export const program = Effect.gen(function* () { const stdio = yield* Stdio.Stdio; return write(stdio); });`,
  `${STDIO}export const program = Effect.gen(function* () { const { stdin, ...rest } = yield* Stdio.Stdio; return [stdin, rest]; });`,
  `${STDIO}export const program = Effect.gen(function* () { return (yield* Stdio.Stdio).stdout(); });`,
  `${STDIO}export const written = Effect.flatMap(Stdio.Stdio, write);`,
  `${STDIO}export const provided = work.pipe(Effect.provideService(Stdio.Stdio, service));`,
  `${STDIO}export const LIVE = Layer.succeed(Stdio.Stdio, service);`,
  `${STDIO}export const Tag = Stdio.Stdio;`,
  'import { Effect } from "effect"; import { Stdio } from "effect/Stdio"; export const program = Effect.gen(function* () { const stdio = yield* Stdio; return stdio.stderr(); });',
];

const under = (directory: string, files: Readonly<Record<string, string>>) =>
  Object.fromEntries(
    Object.entries(files).map(([file, source]) => [`${directory}/${file}`, source]),
  );

const samplesIn = (directory: string, samples: readonly string[]) =>
  Object.fromEntries(samples.map((code, index) => [`${directory}/case-${index}.ts`, code]));

const grant = (file: string, ...permissions: readonly string[]) => [file, { permissions }] as const;

const isTerminalGrantDiagnostic = (line: string) =>
  line.startsWith("error: [checker-queries] terminal/granted/") &&
  line.includes(": stdio GrantNothingUses:");

export const checkReportsUngrantedStdioAndConsoleUses = Task.make({
  name: "Check reports Effect Stdio, configuration reads, and terminal and Console operations under their file grants",
  run: Effect.gen(function* () {
    const grantedTerminal = samplesIn("terminal/granted", TERMINAL_REFUSED);
    const grantedConsole = samplesIn("node-console/granted", [
      ...NODE_CONSOLE_NAMED,
      ...NODE_CONSOLE_ALIASED,
      ...NODE_CONSOLE_FORBIDDEN,
    ]);
    const grants = Object.fromEntries([
      grant("typed/reads/console.ts", "writesToTheTerminal"),
      grant("typed/writes/config-writes.ts", "readsConfig"),
      grant("typed/allowed/config.ts", "readsConfig"),
      grant("typed/allowed/console.ts", "writesToTheTerminal"),
      ...READS_CONFIG_FILES.map((file) => grant(`typed/grants/${file}`, "readsConfig")),
      ...WRITES_TO_THE_TERMINAL_FILES.map((file) =>
        grant(`typed/grants/${file}`, "writesToTheTerminal"),
      ),
      grant("typed/grants/both.ts", "readsConfig", "writesToTheTerminal"),
      ...Object.keys(grantedTerminal).map((file) => grant(file, "writesToTheTerminal")),
      ...Object.keys(grantedConsole).map((file) => grant(file, "replacesTheConsole")),
    ]);
    const { status, tasks, diagnostics } = yield* checkOutput({
      selectors: ["checker-queries", "oxlint"],
      groupDiagnosticsByTask: true,
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "oxlint.config.ts": lintConfigSource(yield* encodeFixtureJson(grants)),
        ...under("typed/reads", ARGUMENT_READS),
        ...under("typed/writes", TERMINAL_WRITES),
        ...under("typed/allowed", ALLOWED_USES),
        ...under("typed/grants", GRANT_USES),
        ...samplesIn("terminal/allowed", TERMINAL_ALLOWED),
        ...samplesIn("terminal/refused", TERMINAL_REFUSED),
        ...grantedTerminal,
        ...samplesIn("node-console/plain", [
          ...NODE_CONSOLE_TYPES,
          ...NODE_CONSOLE_NAMED,
          ...NODE_CONSOLE_FORBIDDEN,
        ]),
        ...grantedConsole,
        ...samplesIn("stdio/allowed", STDIO_ALLOWED),
        ...samplesIn("stdio/refused", STDIO_REFUSED),
      },
    });
    const output = {
      status,
      tasks,
      terminalGrantDiagnostics: diagnostics.filter((line) => isTerminalGrantDiagnostic(line)),
      diagnostics: diagnostics.filter(
        (line) =>
          (!isOxlintRuleDiagnostic(line) && !isTerminalGrantDiagnostic(line)) ||
          (line.startsWith("error: [oxlint] terminal/") &&
            line.includes("sshkeda(no-terminal-writes):")) ||
          (line.startsWith("error: [oxlint] node-console/") &&
            line.includes("sshkeda(no-node-console):")) ||
          (line.startsWith("error: [oxlint] stdio/") &&
            line.includes("sshkeda(no-stdio-service):")),
      ),
    };
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "checker-queries": "failed",
        oxlint: "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      terminalGrantDiagnostics: [
        "error: [checker-queries] terminal/granted/case-0.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-1.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-2.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-3.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-5.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-6.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-7.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-8.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-9.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-10.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-11.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-12.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] terminal/granted/case-13.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
      ],
      diagnostics: [
        "error: [checker-queries] stdio/allowed/case-2.ts:2:135: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] stdio/allowed/case-4.ts:2:56: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] stdio/allowed/case-6.ts:2:57: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] stdio/allowed/case-8.ts:2:69: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] stdio/allowed/case-9.ts:1:116: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] stdio/refused/case-1.ts:2:102: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] stdio/refused/case-13.ts:2:81: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] stdio/refused/case-14.ts:2:41: stdio StdioTerminalWriteWithoutGrant: Stdio.stderr writes to the terminal",
        "error: [checker-queries] stdio/refused/case-15.ts:2:115: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] stdio/refused/case-18.ts:2:57: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] stdio/refused/case-2.ts:2:82: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] stdio/refused/case-23.ts:1:156: stdio StdioTerminalWriteWithoutGrant: Stdio.stderr writes to the terminal",
        "error: [checker-queries] typed/reads/computed-key.ts:2:29: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/console.ts:4:17: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/constant-computed-key.ts:3:29: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/constant-key.ts:3:54: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/destructured.ts:2:29: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/direct.ts:4:17: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/element.ts:2:54: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/flat-mapped.ts:3:70: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/generic-key.ts:2:84: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/generic.ts:2:79: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/parameter.ts:2:54: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/quoted-key.ts:2:29: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/union.ts:2:97: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/used.ts:2:41: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/reads/yielded-destructured.ts:3:9: stdio StdioArgumentsReadWithoutGrant: Stdio.args reads configuration",
        "error: [checker-queries] typed/writes/config-writes.ts:4:52: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] typed/writes/config-writes.ts:5:52: stdio StdioTerminalWriteWithoutGrant: Stdio.stderr writes to the terminal",
        "error: [checker-queries] typed/writes/constant-key-writes.ts:3:51: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] typed/writes/direct-writes.ts:4:52: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] typed/writes/direct-writes.ts:5:52: stdio StdioTerminalWriteWithoutGrant: Stdio.stderr writes to the terminal",
        "error: [checker-queries] typed/writes/element-writes.ts:2:49: stdio StdioTerminalWriteWithoutGrant: Stdio.stderr writes to the terminal",
        "error: [checker-queries] typed/writes/generic-key-writes.ts:2:92: stdio StdioTerminalWriteWithoutGrant: Stdio.stderr writes to the terminal",
        "error: [checker-queries] typed/writes/generic-key-writes.ts:2:92: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] typed/writes/used-writes.ts:2:41: stdio StdioTerminalWriteWithoutGrant: Stdio.stdout writes to the terminal",
        "error: [checker-queries] typed/writes/config-writes.ts: stdio GrantNothingUses: this file is granted readsConfig, but uses nothing readsConfig allows",
        "error: [checker-queries] typed/grants/platform.ts: stdio GrantNothingUses: this file is granted readsConfig, but uses nothing readsConfig allows",
        "error: [checker-queries] typed/grants/typed-config.ts: stdio GrantNothingUses: this file is granted readsConfig, but uses nothing readsConfig allows",
        "error: [checker-queries] typed/grants/worker-pipes.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [checker-queries] typed/grants/both.ts: stdio GrantNothingUses: this file is granted writesToTheTerminal, but uses nothing writesToTheTerminal allows",
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] node-console/granted/case-10.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-11.ts:1:57: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-12.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-13.ts:1:8: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-14.ts:1:30: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-15.ts:1:21: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-16.ts:1:22: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-17.ts:1:27: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-18.ts:1:27: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-19.ts:1:57: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-20.ts:1:27: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-21.ts:1:8: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-22.ts:1:30: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-23.ts:1:21: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-24.ts:1:22: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-25.ts:1:27: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-26.ts:1:27: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-27.ts:1:57: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-28.ts:1:27: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-29.ts:1:8: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-6.ts:1:30: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-7.ts:1:21: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-8.ts:1:22: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/granted/case-9.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-10.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-11.ts:1:57: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-12.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-13.ts:1:8: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-14.ts:1:30: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-15.ts:1:21: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-16.ts:1:22: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-17.ts:1:27: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-18.ts:1:27: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-19.ts:1:57: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-20.ts:1:27: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-21.ts:1:8: sshkeda(no-node-console): console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-22.ts:1:30: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-23.ts:1:21: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-24.ts:1:22: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-25.ts:1:27: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-26.ts:1:27: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-27.ts:1:57: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-28.ts:1:27: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-29.ts:1:8: sshkeda(no-node-console): bun:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-3.ts:1:25: sshkeda(no-node-console): Console from node:console is used outside a file allowed replacesTheConsole",
        "error: [oxlint] node-console/plain/case-4.ts:1:25: sshkeda(no-node-console): Console from console is used outside a file allowed replacesTheConsole",
        "error: [oxlint] node-console/plain/case-5.ts:1:25: sshkeda(no-node-console): Console from bun:console is used outside a file allowed replacesTheConsole",
        "error: [oxlint] node-console/plain/case-6.ts:1:30: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-7.ts:1:21: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-8.ts:1:22: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] node-console/plain/case-9.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console",
        "error: [oxlint] stdio/refused/case-0.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-1.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-10.ts:2:35: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-11.ts:3:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-12.ts:3:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-13.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-14.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-15.ts:2:71: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-16.ts:2:71: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-17.ts:2:84: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-18.ts:2:65: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-19.ts:2:39: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-2.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-20.ts:2:57: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-21.ts:2:35: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-22.ts:2:20: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-23.ts:1:142: sshkeda(no-stdio-service): Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-3.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-4.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-5.ts:1:75: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-6.ts:1:75: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-7.ts:1:112: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-8.ts:2:24: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] stdio/refused/case-9.ts:1:75: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal",
        "error: [oxlint] terminal/granted/case-0.ts:1:35: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-1.ts:1:47: sshkeda(no-terminal-writes): Console.setConsole writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-10.ts:1:11: sshkeda(no-terminal-writes): Bun.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-11.ts:1:9: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-12.ts:1:10: sshkeda(no-terminal-writes): stderr from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-13.ts:1:10: sshkeda(no-terminal-writes): stdout from bun writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-2.ts:1:44: sshkeda(no-terminal-writes): Console.setConsole writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-3.ts:1:39: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-4.ts:1:38: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-5.ts:1:51: sshkeda(no-terminal-writes): Console writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-6.ts:1:68: sshkeda(no-terminal-writes): Console writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-7.ts:1:1: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-8.ts:1:1: sshkeda(no-terminal-writes): process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/granted/case-9.ts:1:1: sshkeda(no-terminal-writes): Bun.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-0.ts:1:35: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-1.ts:1:47: sshkeda(no-terminal-writes): Console.setConsole writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-10.ts:1:11: sshkeda(no-terminal-writes): Bun.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-11.ts:1:9: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-12.ts:1:10: sshkeda(no-terminal-writes): stderr from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-13.ts:1:10: sshkeda(no-terminal-writes): stdout from bun writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-2.ts:1:44: sshkeda(no-terminal-writes): Console.setConsole writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-3.ts:1:39: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-4.ts:1:38: sshkeda(no-terminal-writes): Console.log writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-5.ts:1:51: sshkeda(no-terminal-writes): Console writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-6.ts:1:68: sshkeda(no-terminal-writes): Console writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-7.ts:1:1: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-8.ts:1:1: sshkeda(no-terminal-writes): process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        "error: [oxlint] terminal/refused/case-9.ts:1:1: sshkeda(no-terminal-writes): Bun.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      ],
    });
  }),
});
