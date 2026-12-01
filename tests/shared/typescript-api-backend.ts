import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { encodeFixtureJson } from "./checked-project.ts";

const EXECUTABLE = 0o755;

const NO_REAL_EXECUTABLE = "-";

const REAP_ATTEMPTS = 100;
const EARLY_ENDINGS = new Map([
  ["early-exit", "exit 23"],
  ["early-signal", 'kill -TERM "$$"'],
]);

const PARTIAL_REPLY_READ = "partial-reply-read";

const HELD_REPLY_RELEASED = "held-reply-released";

const RECEIVED_REQUESTS = "received-requests";

const GRANDCHILDREN = "grandchildren";

export const HELD_REPLY_START = '{"result":{"options":{},"fileNames":["held reply for ';

export const PARTIAL_REPLY = 'Content-Length: 100000\r\n\r\n{"jsonrpc"';

const FAKE_TYPESCRIPT_API = `import { appendFileSync, closeSync, existsSync, writeSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
const [mode, trigger, exePathModule, realProcesses, ...clientArguments] = process.argv.slice(2);
const real = mode === "proxy"
  ? spawn((await import(exePathModule)).default(), clientArguments, { stdio: ["pipe", "pipe", "inherit"] })
  : undefined;
if (real !== undefined) {
  appendFileSync(realProcesses, real.pid + "\\n");
}
real?.stdout.pipe(process.stdout);
if (mode === "stays-alive") {
  setInterval(() => {}, 60_000);
}
if (mode === "hold-a-reply") {
  const grandchild = spawn("sleep", ["600"], { stdio: "ignore" });
  appendFileSync(join(dirname(realProcesses), "${GRANDCHILDREN}"), grandchild.pid + "\\n");
}
const held = { body: undefined, released: false, queued: [] };
const answerWith = (id, result) => {
  const body = JSON.stringify({ result, jsonrpc: "2.0", id });
  writeSync(1, "Content-Length: " + Buffer.byteLength(body) + "\\r\\n\\r\\n" + body);
};
const holdTheFirstReply = (message) => {
  appendFileSync(join(dirname(realProcesses), "${RECEIVED_REQUESTS}"), message.params.file + "\\n");
  if (held.released) {
    answerWith(message.id, { options: {}, fileNames: [message.params.file] });
    return;
  }
  if (held.body !== undefined) {
    held.queued.push(message);
    return;
  }
  held.body = JSON.stringify({ result: { options: {}, fileNames: ["held reply for " + message.params.file] }, jsonrpc: "2.0", id: message.id });
  writeSync(1, "Content-Length: " + Buffer.byteLength(held.body) + "\\r\\n\\r\\n" + held.body.slice(0, ${HELD_REPLY_START.length}));
  const released = join(dirname(realProcesses), "${HELD_REPLY_RELEASED}");
  const completeOnceReleased = () => {
    if (!existsSync(released)) {
      setTimeout(completeOnceReleased, 10);
      return;
    }
    writeSync(1, held.body.slice(${HELD_REPLY_START.length}));
    held.released = true;
    for (const queued of held.queued) {
      answerWith(queued.id, { options: {}, fileNames: [queued.params.file] });
    }
  };
  completeOnceReleased();
};
let unread = Buffer.alloc(0);
let requests = 0;
const answer = (id, result) => {
  const body = JSON.stringify({ jsonrpc: "2.0", id, result });
  writeSync(1, "Content-Length: " + Buffer.byteLength(body) + "\\r\\n\\r\\n" + body);
};
const stop = (id) => {
  if (mode === "close-output") {
    closeSync(1);
  }
  if (mode === "partial-frame") {
    writeSync(1, "Content-Length: 100000\\r\\n\\r\\n" + JSON.stringify({ jsonrpc: "2.0", id }).slice(0, 10));
    const partialReplyRead = join(dirname(realProcesses), "${PARTIAL_REPLY_READ}");
    const exitOnceThePartialReplyIsRead = () => {
      if (existsSync(partialReplyRead)) {
        process.exit(23);
      }
      setTimeout(exitOnceThePartialReplyIsRead, 10);
    };
    exitOnceThePartialReplyIsRead();
  }
  if (mode === "long-header") {
    const line = "X".repeat(1023) + "\\n";
    for (let written = 0; written < 64; written += 1) {
      writeSync(1, line);
    }
    setInterval(() => {}, 60_000);
  }
  if (mode === "exit") {
    process.exit(23);
  }
  if (mode === "proxy") {
    real.once("exit", () => process.exit(23));
    real.kill("SIGKILL");
  }
};
const handle = (frame, message) => {
  if (real !== undefined) {
    if (message.method === trigger) {
      stop();
      return;
    }
    real.stdin.write(frame);
    return;
  }
  if (message.method === "initialize") {
    answer(message.id, { useCaseSensitiveFileNames: true, currentDirectory: "/" });
    return;
  }
  if (message.method === "updateSnapshot") {
    answer(message.id, { snapshot: 1, projects: [] });
    return;
  }
  if (mode === "hold-a-reply") {
    holdTheFirstReply(message);
    return;
  }
  requests += 1;
  if (requests === Number(trigger)) {
    stop(message.id);
  }
};
process.stdin.on("data", (chunk) => {
  unread = Buffer.concat([unread, chunk]);
  for (;;) {
    const headerEnd = unread.indexOf("\\r\\n\\r\\n");
    if (headerEnd === -1) {
      return;
    }
    const length = Number(/Content-Length: (\\d+)/i.exec(unread.subarray(0, headerEnd).toString())[1]);
    const frameEnd = headerEnd + 4 + length;
    if (unread.length < frameEnd) {
      return;
    }
    const frame = unread.subarray(0, frameEnd);
    const message = JSON.parse(unread.subarray(headerEnd + 4, frameEnd).toString());
    unread = unread.subarray(frameEnd);
    handle(frame, message);
  }
});
`;

const pidsIn = (fileSystem: FileSystem.FileSystem, file: string) =>
  fileSystem
    .readFileString(file)
    .pipe(Effect.map((text) => text.split("\n").filter((line) => line !== "")));

const livingOf = (pids: readonly string[]) =>
  pids.length === 0
    ? Effect.succeed("")
    : Task.exec("sh", ["-c", `ps -o pid= -p ${pids.join(",")} || true`]).pipe(
        Effect.map((listed) => listed.trim()),
      );

const KILL_AND_AWAIT_EVERY_LISTED_PROCESS = `pids=$(cat "$@" | tr "\\n" " ")
if [ -z "$pids" ]; then exit 0; fi
kill -KILL $pids 2>/dev/null
attempt=0
while [ $attempt -lt ${REAP_ATTEMPTS} ] && ps -o pid= -p "$(echo $pids | tr " " ",")" >/dev/null 2>&1; do
  sleep 0.1
  attempt=$((attempt + 1))
done
exit 0
`;

const AWAIT_A_LISTED_PROCESS = `until [ -s "$1" ]; do sleep 0.05; done`;

const AWAIT_RECEIVED_REQUESTS = `until [ "$(wc -l < "$1")" -ge "$2" ]; do sleep 0.05; done`;

export const fakeTypeScriptApi = (mode: string, trigger: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped();
    const fake = path.join(directory, "fake-typescript-api.js");
    const launchedProcesses = path.join(directory, "launched-processes");
    const realProcesses = path.join(directory, "real-processes");
    const grandchildren = path.join(directory, GRANDCHILDREN);
    const receivedRequests = path.join(directory, RECEIVED_REQUESTS);
    const tsserverPath = path.join(directory, "tsgo");
    const exePathModule =
      mode === "proxy"
        ? path.resolve("node_modules/typescript/lib/getExePath.js")
        : NO_REAL_EXECUTABLE;
    yield* fileSystem.writeFileString(fake, FAKE_TYPESCRIPT_API);
    yield* fileSystem.writeFileString(launchedProcesses, "");
    yield* fileSystem.writeFileString(realProcesses, "");
    yield* fileSystem.writeFileString(grandchildren, "");
    yield* fileSystem.writeFileString(receivedRequests, "");
    const launchesFake = `exec bun ${yield* encodeFixtureJson(fake)} ${mode} ${trigger} ${yield* encodeFixtureJson(exePathModule)} ${yield* encodeFixtureJson(realProcesses)} "$@"`;
    const launch = EARLY_ENDINGS.get(mode) ?? launchesFake;
    yield* fileSystem.writeFileString(
      tsserverPath,
      `#!/bin/sh\necho $$ >> ${yield* encodeFixtureJson(launchedProcesses)}\n${launch}\n`,
    );
    yield* fileSystem.chmod(tsserverPath, EXECUTABLE);
    const launched = pidsIn(fileSystem, launchedProcesses);
    const real = pidsIn(fileSystem, realProcesses);
    yield* Effect.addFinalizer(() =>
      Task.exec("sh", [
        "-c",
        KILL_AND_AWAIT_EVERY_LISTED_PROCESS,
        "kill-and-await",
        launchedProcesses,
        realProcesses,
        grandchildren,
      ]).pipe(
        Effect.asVoid,
        Effect.catchTags({
          CommandFailed: Effect.logWarning,
          CommandNotStarted: Effect.logWarning,
          CommandStandardInputFailed: Effect.logWarning,
          PlatformError: Effect.logWarning,
        }),
      ),
    );
    return {
      tsserverPath,
      awaitLaunch: Task.exec("sh", [
        "-c",
        AWAIT_A_LISTED_PROCESS,
        "await-launch",
        launchedProcesses,
      ]).pipe(Effect.asVoid),
      launched,
      real,
      living: launched.pipe(Effect.flatMap(livingOf)),
      livingReal: real.pipe(Effect.flatMap(livingOf)),
      releasePartialReply: fileSystem.writeFileString(path.join(directory, PARTIAL_REPLY_READ), ""),
      grandchildren: pidsIn(fileSystem, grandchildren),
      awaitReceivedRequests: (count: number) =>
        Task.exec("sh", [
          "-c",
          AWAIT_RECEIVED_REQUESTS,
          "await-requests",
          receivedRequests,
          String(count),
        ]).pipe(Effect.asVoid),
      releaseHeldReply: fileSystem.writeFileString(path.join(directory, HELD_REPLY_RELEASED), ""),
    };
  });
