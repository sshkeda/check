import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, OXLINT_PASSED } from "../shared/check-output.ts";
import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";
import { encodeFixtureJson, lintConfigSource } from "../shared/checked-project.ts";

export const bansReferToMembersOnTheirGlobalObjects = Task.make({
  name: "Check reports banned members of process, Bun and import.meta while leaving local lookalikes alone",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "globals.ts": `export const uptime = () => process.uptime();
export const time = () => Bun.nanoseconds();
import.meta.require("node:fs");
export const moduleUrl = import.meta.url;
`,
        "local.ts": `export const local = (
  process: { readonly uptime: () => number },
  Bun: { readonly nanoseconds: () => number },
) => [process.uptime(), Bun.nanoseconds()];
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] globals.ts:1:29: sshkeda(no-clock-reads-and-sleeps): process.uptime is banned",
        "error: [oxlint] globals.ts:2:27: sshkeda(no-clock-reads-and-sleeps): Bun.nanoseconds is banned",
        "error: [oxlint] globals.ts:3:1: sshkeda(no-dynamic-import): import.meta.require loads code in a way no file may; use import() in a file allowed importsDynamically",
      ],
    });
  }),
});

const REPLACE_PROGRAM_METHOD = `import type { Program } from "typescript/unstable/async";

export const replace = (program: Program) => {
  const read = program.getSourceFile.bind(program);
  program.getSourceFile = (file) => read(file);
};`;

const REPLACE_CONSOLE_METHOD = `export const replace = (sink: (message: string) => void) => {
  console.log = () => {
    sink("replacement");
  };
};`;

export const dependencyMembersAreNotBypassed = Task.make({
  name: "Check refuses private dependency reads and production method replacements",
  run: checkRuleOutput("dependencyMembersAreNotBypassed", [
    {
      rule: "no-dependency-member-bypass",
      valid: [
        {
          code: REPLACE_PROGRAM_METHOD,
          filename: "tests/sample.ts",
        },
        {
          code: REPLACE_CONSOLE_METHOD,
          grant: { permissions: ["replacesTheConsole"] },
        },
        `export const change = (url: URL) => {
  url.pathname = "/changed";
  return url.pathname;
};
export const setMessage = (error: Error) => {
  error.message = "changed";
};`,
        `const MEMBER = "client";
const local = { client: "client", getSourceFile: () => "file" };
export const replace = () => {
  local.getSourceFile = () => "other";
  return [local[MEMBER], local.getSourceFile()];
};`,
      ],
      invalid: [
        withExpectedDiagnostics(
          `import type { API } from "typescript/unstable/async";

export const read = (api: API) => api["client"];`,
          "brackets read the private dependency member client",
        ),
        {
          ...withExpectedDiagnostics(
            `import type { API } from "typescript/unstable/async";

const MEMBER = "client";
export const read = (api: API) => api[MEMBER];`,
            "brackets read the private dependency member client",
          ),
          filename: "tests/sample.ts",
        },
        withExpectedDiagnostics(
          REPLACE_PROGRAM_METHOD,
          "this code replaces the dependency method getSourceFile",
        ),
        {
          ...withExpectedDiagnostics(
            `import type { Program } from "typescript/unstable/async";

const MEMBER = "getSourceFile";
export const replace = (program: Program) => {
  const read = program.getSourceFile.bind(program);
  program[MEMBER] = (file) => read(file);
};`,
            "this code replaces the dependency method getSourceFile",
          ),
          filename: "scripts/sample.ts",
        },
        withExpectedDiagnostics(
          REPLACE_CONSOLE_METHOD,
          "this code replaces the dependency method log",
        ),
        withExpectedDiagnostics(
          `export const replace = () => {
  Error.captureStackTrace = (target) => {
    Object.assign(target, { stack: "changed" });
  };
};`,
          "this code replaces the dependency method captureStackTrace",
        ),
      ],
    },
  ]),
});

export const theRuntimeStackTraceHookIsConfiguration = Task.make({
  name: "Check allows configuring the runtime's Error.prepareStackTrace hook",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/stack.ts": `export const install = () => {
  Error.prepareStackTrace = (failure) => failure.message;
};
`,
      },
    });
    expect(output).toEqual(OXLINT_PASSED);
  }),
});

export const optionalDependencyMembersAreSlots = Task.make({
  name: "Check lets code fill a member that the dependency declares optional on an object the code declares, and still refuses replacing a member the dependency declares required or a member of an object the dependency declares",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/make-handler.ts": `const makeEchoHandler = (): Bun.WebSocketHandler<undefined> => ({
  message(socket, message) {
    socket.send(message);
  },
});

export const makeHandler = (welcome: string | undefined) => {
  const handler = makeEchoHandler();
  if (welcome !== undefined) {
    handler.open = (socket) => {
      socket.send(welcome);
    };
  }
  return handler;
};
`,
        "src/echo-server.ts": `class EchoServer {
  public readonly websocket: Bun.WebSocketHandler<undefined> = {
    message(socket, message) {
      socket.send(message);
    },
  };

  public constructor(welcome: string | undefined) {
    if (welcome !== undefined) {
      this.websocket.open = (socket) => {
        socket.send(welcome);
      };
    }
  }
}

export const makeServerHandler = (welcome: string | undefined) => new EchoServer(welcome).websocket;
`,
        "src/socket-options.ts": `export const makeOptions = (log: (message: string) => void) => {
  const options: Bun.SocketOptions<undefined> = {
    socket: {},
  };
  options.socket.close = () => {
    log("closed");
  };
  return options;
};
`,
        "src/replace-send.ts": `export const replaceSend = (sink: (message: unknown) => void) => {
  process.send = (message) => {
    sink(message);
    return true;
  };
};
`,
        "src/stop-server.ts": `export const keepRunning = (server: Bun.Server<undefined>) => {
  server.stop = async () => {
    await Promise.resolve();
  };
};
`,
      },
    });
    expect(
      output.diagnostics.filter((line) => line.includes("sshkeda(no-dependency-member-bypass)")),
    ).toEqual([
      "error: [oxlint] src/replace-send.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method send",
      "error: [oxlint] src/stop-server.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method stop",
    ]);
  }),
});

export const ownToStringOnAMadeObjectReplacesNothing = Task.make({
  name: "Check lets code give its own toString to an object it made, a promise it just made or an object of a type it declares, and still reports a write to a member of an object it did not make, such as the console, an alias of process.stdout, a prototype or an alias of one",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/promised-name.ts": `const described = { toString: () => "name" };

export const promisedName = (name: { readonly label: string }) => {
  const promise = Promise.resolve(name);
  promise.toString = described.toString;
  return promise;
};
`,
        "src/class-name.ts": `const described = { toString: () => "class" };

export const withClassName = (className: { readonly label: string }) => {
  className.toString = described.toString;
  return className;
};
`,
        "src/replace-console.ts": `export const describeConsole = (name: string) => {
  console.toString = () => name;
};
`,
        "src/alias-console.ts": `export const describeConsole = (name: string) => {
  const sink = console;
  sink.toString = () => name;
};
`,
        "src/replace-write.ts": `export const replaceWrite = (sink: (text: string) => void) => {
  process.stdout.write = (text: string) => {
    sink(text);
    return true;
  };
};
`,
        "src/alias-write.ts": `export const replaceWrite = (sink: (text: string) => void) => {
  const out = process.stdout;
  out.write = (text: string) => {
    sink(text);
    return true;
  };
};
`,
        "src/describe-errors.ts": `export const describeErrors = (name: string) => {
  Error.prototype.toString = () => name;
};
`,
        "src/describe-urls.ts": `export const describeUrls = (name: string) => {
  const prototype = URL.prototype;
  prototype.toString = () => name;
};
`,
        "src/reassigned-promise.ts": `export const promisedName = (name: string, other: Promise<string>) => {
  let promise = Promise.resolve(name);
  promise = other;
  promise.toString = () => name;
  return promise;
};
`,
        "src/generic-value.ts": `export const describeValue = <Value extends object>(value: Value, name: string) => {
  value.toString = () => name;
  return value;
};
`,
        "src/describe-server.ts": `export const describeServer = (server: Bun.Server<undefined>, name: string) => {
  server.toString = () => name;
};
`,
      },
    });
    expect(
      output.diagnostics.filter((line) => line.includes("sshkeda(no-dependency-member-bypass)")),
    ).toEqual([
      "error: [oxlint] src/alias-console.ts:3:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method toString",
      "error: [oxlint] src/alias-write.ts:3:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method write",
      "error: [oxlint] src/describe-errors.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method toString",
      "error: [oxlint] src/describe-server.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method toString",
      "error: [oxlint] src/describe-urls.ts:3:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method toString",
      "error: [oxlint] src/reassigned-promise.ts:4:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method toString",
      "error: [oxlint] src/replace-console.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method toString",
    ]);
  }),
});

const SIGNAL_GROUP = `export const signal = (processId: number) =>
  process.kill(-processId, "SIGKILL");`;

const GROUP_SIGNAL_MESSAGE =
  "process.kill with a negative process ID signals every process in a group, or with -1 every process it is allowed to signal, which needs the sendsRawProcessSignals grant";

const SELF_SIGNAL_MESSAGE =
  "process.kill on process.pid signals this process, which no process handle can signal and which needs the sendsRawProcessSignals grant";

const RAW_SIGNAL_MESSAGE =
  "process.kill signals a raw process ID, which needs the sendsRawProcessSignals grant";

export const rawProcessSignalsNeedAnAdapter = Task.make({
  name: "Check resolves raw signal calls and allows the exact adapter grant",
  run: checkRuleOutput("rawProcessSignalsNeedAnAdapter", [
    {
      rule: "no-raw-process-signals",
      valid: [
        `const local = { kill: (processId: number) => processId };
export const signal = (processId: number) => local.kill(processId);`,
        {
          code: SIGNAL_GROUP,
          filename: "src/platform-adapter.ts",
          grant: { permissions: ["sendsRawProcessSignals"] },
        },
        `import type { ChildProcess } from "node:child_process";

export const stop = (child: ChildProcess) => child.kill("SIGTERM");`,
      ],
      invalid: [
        withExpectedDiagnostics(SIGNAL_GROUP, GROUP_SIGNAL_MESSAGE),
        withExpectedDiagnostics(
          `import { kill as sendSignal } from "node:process";

export const signal = (processId: number) => sendSignal(processId, "SIGTERM");`,
          RAW_SIGNAL_MESSAGE,
        ),
        withExpectedDiagnostics(
          `import nodeProcess from "node:process";

const SEND_SIGNAL = "kill";
export const signal = (processId: number) => nodeProcess[SEND_SIGNAL](processId, "SIGTERM");`,
          RAW_SIGNAL_MESSAGE,
        ),
        withExpectedDiagnostics(
          `export const signalGroup = (processId: number) => process.kill(-(processId), "SIGTERM");`,
          GROUP_SIGNAL_MESSAGE,
        ),
        withExpectedDiagnostics(
          `export const continueEverything = () => process.kill(-1, "SIGCONT");`,
          GROUP_SIGNAL_MESSAGE,
        ),
        withExpectedDiagnostics(
          `const signal = (target: number, name: NodeJS.Signals) => process.kill(target, name);

export const continueGroup = (group: number) => signal(-group, "SIGCONT");`,
          RAW_SIGNAL_MESSAGE,
        ),
        withExpectedDiagnostics(
          `export const stopHere = () => process.kill(process.pid, "SIGSTOP");`,
          SELF_SIGNAL_MESSAGE,
        ),
        withExpectedDiagnostics(
          `import nodeProcess from "node:process";

export const stopHere = () => nodeProcess.kill(nodeProcess.pid, "SIGTSTP");`,
          SELF_SIGNAL_MESSAGE,
        ),
      ],
    },
  ]),
});

export const zeroSignalsOnlyProbe = Task.make({
  name: "Check allows process probes with a literal zero or a resolved zero constant",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/probe.ts": `const PROBE_SIGNAL = 0;
export const probe = (processId: number) => process.kill(-processId, PROBE_SIGNAL);
export const probeDirectly = (processId: number) => process.kill(processId, 0);
`,
      },
    });
    expect(output).toEqual(OXLINT_PASSED);
  }),
});

const REPLACE_STREAM_WRITES = `export const capture = (sink: (text: string) => void) => {
  const writeOut = process.stdout.write.bind(process.stdout);
  const writeError = process.stderr.write.bind(process.stderr);
  process.stdout.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
  process.stderr.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
  process.stdout.end = () => process.stdout;
  return () => {
    process.stdout.write = writeOut;
    process.stderr.write = writeError;
  };
};
`;

const REPLACE_OTHER_MEMBERS = `import type { Program } from "typescript/unstable/async";

export const replace = (
  program: Program,
  holder: { readonly stdout: NodeJS.WritableStream },
  sink: (text: string) => void,
) => {
  const read = program.getSourceFile.bind(program);
  program.getSourceFile = (file) => read(file);
  process.exit = (code) => {
    throw new Error(String(code));
  };
  holder.stdout.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
};
`;

const REPLACE_THROUGH_A_STREAM_ALIAS = `export const replaceWrite = (sink: (text: string) => void) => {
  const out = process.stdout;
  out.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
};
`;

const REPLACE_THROUGH_A_PROCESS_PARAMETER = `export const replaceWrite = (target: NodeJS.Process, sink: (text: string) => void) => {
  target.stdout.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
};
`;

const REPLACE_THROUGH_GLOBAL_THIS = `export const replaceWrite = (sink: (text: string) => void) => {
  globalThis.process.stdout.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
};
`;

const REPLACE_THROUGH_A_NAMED_IMPORT = `import { stdout } from "node:process";

export const replaceWrite = (sink: (text: string) => void) => {
  stdout.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
};
`;

const REPLACE_THROUGH_A_PROCESS_ALIAS = `import nodeProcess from "node:process";

export const replaceWrite = (sink: (text: string) => void) => {
  const current = nodeProcess;
  current.stdout.write = (text: Uint8Array | string) => {
    sink(String(text));
    return true;
  };
};
`;

export const terminalStreamMembersAreLeftToTerminalWrites = Task.make({
  name: "no-dependency-member-bypass leaves a replaced member of process.stdout or process.stderr to no-terminal-writes, which reports the stream, and still reports process.exit, a Program method, a stream of another object and every stream no-terminal-writes does not report where the member is replaced",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "package.json": { name: "checked", type: "module" },
        "oxlint.config.ts": lintConfigSource(yield* encodeFixtureJson({})),
        "src/capture.ts": REPLACE_STREAM_WRITES,
        "src/replace-other.ts": REPLACE_OTHER_MEMBERS,
        "src/stream-alias.ts": REPLACE_THROUGH_A_STREAM_ALIAS,
        "src/process-parameter.ts": REPLACE_THROUGH_A_PROCESS_PARAMETER,
        "src/global-this.ts": REPLACE_THROUGH_GLOBAL_THIS,
        "src/named-import.ts": REPLACE_THROUGH_A_NAMED_IMPORT,
        "src/process-alias.ts": REPLACE_THROUGH_A_PROCESS_ALIAS,
      },
    });
    expect(output.diagnostics).toEqual([
      "error: [oxlint] ToolExited: oxlint exited with code 1",
      "error: [oxlint] src/capture.ts:2:20: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:2:46: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:3:22: sshkeda(no-terminal-writes): process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:3:48: sshkeda(no-terminal-writes): process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:4:3: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:8:3: sshkeda(no-terminal-writes): process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:12:3: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:12:30: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:14:5: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/capture.ts:15:5: sshkeda(no-terminal-writes): process.stderr writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/global-this.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method write",
      "error: [oxlint] src/global-this.ts:2:3: sshkeda(no-global-object): global globalThis is used",
      "error: [oxlint] src/named-import.ts:1:10: sshkeda(no-terminal-writes): stdout from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/named-import.ts:4:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method write",
      "error: [oxlint] src/process-alias.ts:4:19: sshkeda(no-namespace-aliases): nodeProcess is used without naming a member, so the bans on its members can't see which one runs",
      "error: [oxlint] src/process-alias.ts:5:3: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/process-parameter.ts:2:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method write",
      "error: [oxlint] src/replace-other.ts:5:22: sshkeda(no-abbreviations): `stdout` contains an abbreviation of standard output",
      "error: [oxlint] src/replace-other.ts:9:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method getSourceFile",
      "error: [oxlint] src/replace-other.ts:10:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method exit",
      "error: [oxlint] src/replace-other.ts:10:3: sshkeda(no-process-exit): process.exit exits the process directly",
      "error: [oxlint] src/replace-other.ts:13:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method write",
      "error: [oxlint] src/stream-alias.ts:2:15: sshkeda(no-terminal-writes): process.stdout writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
      "error: [oxlint] src/stream-alias.ts:3:3: sshkeda(no-dependency-member-bypass): this code replaces the dependency method write",
    ]);
  }),
});
