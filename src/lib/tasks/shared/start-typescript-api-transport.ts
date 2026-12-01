import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { createServer } from "node:net";
import type { Server, Socket } from "node:net";
import type { Readable } from "node:stream";

import { Effect, FileSystem, Function, Option, Path, Result, Schema } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../shared/config-file-names.ts";
import { spawnedPipedTool } from "./manage-tool-processes.ts";
import {
  TypeScriptApiFailed,
  TypeScriptBinaryUnavailable,
} from "./project-config-and-tool-errors.ts";

const STARTING = "start";
const WINDOWS = "win32";
const TYPESCRIPT_PACKAGE = "typescript";

const FRAME_SEPARATOR = "\r\n\r\n";
const SEPARATOR_OVERLAP = FRAME_SEPARATOR.length - 1;
const HEADER_BYTES_LIMIT = 8192;
const NO_BYTES: Buffer = Buffer.alloc(0);
const CONTENT_LENGTH = /^Content-Length: (?<length>\d+)$/imu;
const INITIALIZE = "initialize";
const READ_FILE = "readFile";
const RELEASE = "release";
const REQUEST_ID = Schema.Union([Schema.String, Schema.Int]);
const PROCESS_STOPPED_CODE = -32_000;
const RELAY_FAILED = "the TypeScript API transport could not relay a message";
const CHILD = "the TypeScript API process";
const CLIENT = "the TypeScript API client";

const decodeMessage = Schema.decodeResult(
  Schema.fromJsonString(
    Schema.Struct({ id: REQUEST_ID, method: Schema.optionalKey(Schema.String) }),
  ),
);

const FILE_REQUEST = Schema.fromJsonString(
  Schema.Struct({
    jsonrpc: Schema.Literal("2.0"),
    method: Schema.Literal(READ_FILE),
    id: REQUEST_ID,
    params: Schema.String,
  }),
);

const encodeReply = Schema.encodeResult(
  Schema.fromJsonString(
    Schema.Struct({
      jsonrpc: Schema.Literal("2.0"),
      id: REQUEST_ID,
      result: Schema.NullOr(Schema.Struct({ content: Schema.String })),
    }),
  ),
);

const encodeStoppedReply = Schema.encodeResult(
  Schema.fromJsonString(
    Schema.Struct({
      jsonrpc: Schema.Literal("2.0"),
      id: REQUEST_ID,
      error: Schema.Struct({ code: Schema.Int, message: Schema.String }),
    }),
  ),
);

const frameOf = (text: string) =>
  `Content-Length: ${Buffer.byteLength(text)}${FRAME_SEPARATOR}${text}`;

const startFailure = (reason: string) => new TypeScriptApiFailed({ operation: STARTING, reason });

const TYPESCRIPT_MANIFEST = Schema.Struct({
  version: Schema.String,
  optionalDependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
});
const PLATFORM_MANIFEST = Schema.Struct({ version: Schema.String });
const MODULE_NOT_FOUND = "ERR_MODULE_NOT_FOUND";

const isModuleNotFound = Schema.is(Schema.Struct({ code: Schema.Literal(MODULE_NOT_FOUND) }));

const decodedManifest = <Fields extends Schema.Struct.Fields>(
  manifest: string,
  schema: Schema.Struct<Fields>,
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const text = yield* fileSystem
      .readFileString(manifest)
      .pipe(Effect.mapError((failure) => startFailure(failure.message)));
    return yield* Schema.decodeEffect(Schema.fromJsonString(schema))(text).pipe(
      Effect.mapError((failure) => startFailure(`${manifest}: ${failure.message}`)),
    );
  });

const typescriptExecutableOf = (typescriptManifest: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const typescript = yield* decodedManifest(typescriptManifest, TYPESCRIPT_MANIFEST);
    const platformPackage = `@typescript/typescript-${process.platform}-${process.arch}`;
    const expectedVersion =
      typescript.optionalDependencies?.[platformPackage] ?? typescript.version;
    const unavailable = (found: string) =>
      new TypeScriptBinaryUnavailable({ platformPackage, expectedVersion, found });
    const manifest = yield* Effect.tryPromise({
      try: () =>
        Bun.resolve(
          `${platformPackage}/${PACKAGE_MANIFEST_FILE}`,
          path.dirname(typescriptManifest),
        ),
      catch: (cause) =>
        isModuleNotFound(cause)
          ? unavailable("that package is not installed")
          : startFailure(String(cause)),
    });
    const { version } = yield* decodedManifest(manifest, PLATFORM_MANIFEST);
    if (version !== expectedVersion) {
      return yield* unavailable(`the one installed at ${path.dirname(manifest)} is ${version}`);
    }
    const executable = process.platform === WINDOWS ? "tsc.exe" : "tsc";
    return path.join(path.dirname(manifest), "lib", executable);
  });

const installedTypeScriptExecutable = Effect.gen(function* () {
  const path = yield* Path.Path;
  const directory = yield* path
    .fromFileUrl(new URL(".", import.meta.url))
    .pipe(Effect.mapError((failure) => startFailure(failure.message)));
  const typescriptManifest = yield* Effect.tryPromise({
    try: () => Bun.resolve(`${TYPESCRIPT_PACKAGE}/${PACKAGE_MANIFEST_FILE}`, directory),
    catch: (cause) => startFailure(String(cause)),
  });
  return yield* typescriptExecutableOf(typescriptManifest);
});

export const typescriptApiChild = (launchPath: string | undefined, readsFileOverrides: boolean) =>
  Effect.gen(function* () {
    const binary = launchPath ?? (yield* installedTypeScriptExecutable);
    const toolArguments = [
      "--api",
      "--async",
      "--cwd",
      process.cwd(),
      ...(readsFileOverrides ? [`--callbacks=${READ_FILE}`] : []),
    ];
    return yield* spawnedPipedTool(
      [binary, ...toolArguments].join(" "),
      binary,
      toolArguments,
    ).pipe(
      Effect.mapError((failure) => startFailure(failure.reason)),
      Effect.withSpan("open-typescript-api-session"),
    );
  });

const watchFrames = (
  source: Readable,
  sender: string,
  onFrame: (frame: Buffer, body: Buffer) => void,
  onBadFrame: (reason: string) => void,
) => {
  const pending = {
    chunks: new Array<Buffer>(),
    length: 0,
    scanned: 0,
    scannedEnd: NO_BYTES,
    frame: Option.none<{ readonly bodyStart: number; readonly end: number }>(),
  };
  const joined = () => {
    const [first, ...rest] = pending.chunks;
    const isOneChunk = first !== undefined && rest.length === 0;
    return isOneChunk ? first : Buffer.concat(pending.chunks, pending.length);
  };
  const keep = (bytes: Buffer) => {
    pending.chunks = bytes.length === 0 ? [] : [bytes];
    pending.length = bytes.length;
    pending.scanned = 0;
    pending.scannedEnd = NO_BYTES;
  };
  const separatorIn = (chunk: Buffer) => {
    const acrossChunks = Buffer.concat([
      pending.scannedEnd,
      chunk.subarray(0, SEPARATOR_OVERLAP),
    ]).indexOf(FRAME_SEPARATOR);
    const start = pending.scanned - pending.scannedEnd.length;
    const withinChunk = chunk.indexOf(FRAME_SEPARATOR);
    const fromWithinChunk = withinChunk === -1 ? -1 : pending.scanned + withinChunk;
    pending.scannedEnd = (
      chunk.length >= SEPARATOR_OVERLAP ? chunk : Buffer.concat([pending.scannedEnd, chunk])
    ).subarray(-SEPARATOR_OVERLAP);
    pending.scanned += chunk.length;
    return acrossChunks === -1 ? fromWithinChunk : start + acrossChunks;
  };
  const frameAt = (boundary: number) => {
    const headerContinues = boundary === -1;
    const headerFitsTheLimit = headerContinues
      ? pending.length < HEADER_BYTES_LIMIT + FRAME_SEPARATOR.length
      : boundary <= HEADER_BYTES_LIMIT;
    if (!headerFitsTheLimit) {
      onBadFrame(`${sender} sent a message header longer than ${HEADER_BYTES_LIMIT} bytes`);
      keep(NO_BYTES);
      return Option.none();
    }
    if (headerContinues) {
      return Option.none();
    }
    const bytes = joined();
    keep(bytes);
    const lengthText = CONTENT_LENGTH.exec(bytes.subarray(0, boundary).toString("ascii"))?.groups?.[
      "length"
    ];
    const length = Number(lengthText);
    if (!Number.isSafeInteger(length)) {
      onBadFrame(RELAY_FAILED);
      keep(NO_BYTES);
      return Option.none();
    }
    const bodyStart = boundary + FRAME_SEPARATOR.length;
    return Option.some({ bodyStart, end: bodyStart + length });
  };
  const readFrames = (chunk: Buffer): void => {
    pending.chunks.push(chunk);
    pending.length += chunk.length;
    if (Option.isNone(pending.frame)) {
      pending.frame = frameAt(separatorIn(chunk));
    }
    const frame = Option.getOrUndefined(pending.frame);
    const isComplete = frame !== undefined && pending.length >= frame.end;
    if (!isComplete) {
      return;
    }
    const bytes = joined();
    pending.frame = Option.none();
    keep(NO_BYTES);
    onFrame(bytes.subarray(0, frame.end), bytes.subarray(frame.bodyStart, frame.end));
    const rest = bytes.subarray(frame.end);
    if (rest.length > 0) {
      readFrames(rest);
    }
  };
  source.on("data", readFrames);
  return () => source.off("data", readFrames);
};

const relayMessages = (
  socket: Socket,
  child: Pick<ChildProcessWithoutNullStreams, "stdin" | "stdout">,
  overrides: ReadonlyMap<string, string>,
  onBadFrame: (reason: string) => void,
  stopReason: () => string | undefined,
  onRequest: (initialized: boolean) => number,
) => {
  const requests = new Map<
    number | string,
    { readonly method: string; readonly sequence: number }
  >();
  const settle = (id: number | string, method: string, reason: string) => {
    const reply =
      method === RELEASE
        ? encodeReply({ jsonrpc: "2.0", id, result: null })
        : encodeStoppedReply({
            jsonrpc: "2.0",
            id,
            error: { code: PROCESS_STOPPED_CODE, message: reason },
          });
    const canReply = Result.isSuccess(reply) && !socket.destroyed;
    if (canReply) {
      socket.write(frameOf(reply.success));
    }
  };
  const resumeClient = () => {
    socket.resume();
  };
  const canReadChild = () => {
    if (stopReason() === undefined) {
      child.stdout.resume();
    }
  };
  const forgetClientWrites = watchFrames(
    socket,
    CLIENT,
    (frame, body) => {
      const decoded = decodeMessage(body.toString("utf8"));
      const message = Result.isSuccess(decoded) ? decoded.success : undefined;
      const reason = stopReason();
      if (reason !== undefined) {
        if (message?.method !== undefined) {
          settle(message.id, message.method, reason);
        }
        return;
      }
      if (message?.method !== undefined) {
        const sequence = onRequest(message.method !== INITIALIZE);
        requests.set(message.id, { method: message.method, sequence });
      }
      const needsDrain = !child.stdin.destroyed && !child.stdin.write(frame);
      if (needsDrain) {
        socket.pause();
      }
    },
    onBadFrame,
  );
  const forwardChildWrites = () => {
    socket.on("drain", canReadChild);
    const forgetFrames = watchFrames(
      child.stdout,
      CHILD,
      (frame, body) => {
        if (stopReason() !== undefined) {
          return;
        }
        const mayReadAnOverride = overrides.size > 0 && body.includes(READ_FILE);
        if (mayReadAnOverride) {
          const request = Schema.decodeResult(FILE_REQUEST)(body.toString("utf8"));
          if (Result.isSuccess(request)) {
            const { id, params: file } = request.success;
            const content = overrides.get(file);
            const reply = encodeReply({
              jsonrpc: "2.0",
              id,
              result: content === undefined ? null : { content },
            });
            if (Result.isFailure(reply)) {
              onBadFrame(RELAY_FAILED);
            } else {
              child.stdin.write(frameOf(reply.success));
            }
            return;
          }
        }
        if (!socket.write(frame)) {
          child.stdout.pause();
        }
      },
      onBadFrame,
    );
    return () => {
      forgetFrames();
      socket.off("drain", canReadChild);
    };
  };
  const forgetChildWrites = stopReason() === undefined ? forwardChildWrites() : Function.constVoid;
  child.stdin.on("drain", resumeClient);
  socket.once("close", () => {
    forgetClientWrites();
    forgetChildWrites();
    child.stdin.off("drain", resumeClient);
  });
  return {
    forgetRequestsThrough: (sequence: number) => {
      for (const [id, request] of requests) {
        if (request.sequence > sequence) {
          break;
        }
        requests.delete(id);
      }
    },
    discard: (reason: string) => {
      forgetChildWrites();
      for (const [id, { method }] of requests) {
        settle(id, method, reason);
      }
      requests.clear();
      resumeClient();
    },
  };
};

export const typeScriptApiPipe = (
  child: Pick<ChildProcessWithoutNullStreams, "stdin" | "stdout">,
  overrides: ReadonlyMap<string, string>,
  stopWith: (reason: string) => void,
  onRequest: (initialized: boolean) => number,
) => {
  const onBadFrame = (reason: string) => {
    stopWith(reason);
  };
  return Effect.gen(function* () {
    const path = yield* Path.Path;
    const fileSystem = yield* FileSystem.FileSystem;
    const directory = yield* fileSystem
      .makeTempDirectoryScoped()
      .pipe(Effect.mapError((failure) => startFailure(failure.message)));
    const pipe =
      process.platform === WINDOWS
        ? `\\\\.\\pipe\\check-typescript-${path.basename(directory)}`
        : path.join(directory, "api");
    const sockets = new Map<Socket, ReturnType<typeof relayMessages>>();
    const relay: { reason?: string } = {};
    const close = (listening: Server) => {
      for (const socket of sockets.keys()) {
        socket.destroy();
      }
      sockets.clear();
      if (listening.listening) {
        listening.close();
      }
    };
    const server = yield* Effect.acquireRelease(
      Effect.sync(() =>
        createServer((socket) => {
          socket.on("error", () => {
            socket.destroy();
          });
          socket.once("close", () => {
            sockets.delete(socket);
          });
          sockets.set(
            socket,
            relayMessages(socket, child, overrides, onBadFrame, () => relay.reason, onRequest),
          );
        }),
      ),
      (listening) =>
        Effect.sync(() => {
          close(listening);
        }),
    );
    child.stdin.on("error", (failure) => {
      child.stdin.destroy();
      stopWith(`the TypeScript API process stopped reading its input: ${failure.message}`);
    });
    yield* Effect.callback<void, TypeScriptApiFailed>((resume) => {
      server.on("error", (failure) => {
        resume(Effect.fail(startFailure(failure.message)));
      });
      server.listen(pipe, () => {
        resume(Effect.void);
      });
    });
    return {
      pipe,
      forgetRequestsThrough: (sequence: number) => {
        for (const socket of sockets.values()) {
          socket.forgetRequestsThrough(sequence);
        }
      },
      discardChildTraffic: (reason: string) => {
        relay.reason = reason;
        for (const socket of sockets.values()) {
          socket.discard(reason);
        }
      },
      close: () => {
        close(server);
      },
    };
  });
};
