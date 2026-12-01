import { Effect, Schema, Semaphore } from "effect";
import type { API, Checker, NodeHandle, Program } from "typescript/unstable/async";

import {
  TypeScriptApiFailed,
  TypeScriptApiProcessStopped,
} from "./project-config-and-tool-errors.ts";

export const CONCURRENT_TYPESCRIPT_REQUESTS = 32;

const NODE_MODULES_DIRECTORY = "node_modules";

export const packageFileOf = (projectDirectory: string, fileName: string) => {
  const projectPrefix = `${projectDirectory}/`;
  const searchedPath = fileName.toLowerCase().startsWith(projectPrefix.toLowerCase())
    ? fileName.slice(projectPrefix.length)
    : fileName;
  const segments = searchedPath.split("/");
  const installedAt = segments.lastIndexOf(NODE_MODULES_DIRECTORY);
  return installedAt === -1
    ? undefined
    : segments
        .slice(installedAt + 1)
        .join("/")
        .toLowerCase();
};

export const isInNodeModules = (projectDirectory: string, fileName: string) =>
  packageFileOf(projectDirectory, fileName) !== undefined;

const isProcessStopped = Schema.is(TypeScriptApiProcessStopped);

const requestGuards = new WeakMap<
  API | Checker | Program,
  <Value, Failure>(
    request: () => Promise<Value>,
    rejected: (cause: unknown) => Failure,
  ) => Effect.Effect<Value, Failure | TypeScriptApiProcessStopped>
>();
const sourceReadsBySession = new WeakMap<
  NonNullable<ReturnType<typeof requestGuards.get>>,
  Map<string, Semaphore.Semaphore>
>();

export const ownTypeScriptRequests = (
  owner: API,
  guard: NonNullable<ReturnType<typeof requestGuards.get>>,
) => {
  requestGuards.set(owner, guard);
};

export const shareTypeScriptRequestOwner = (session: API, owner: Checker | Program) => {
  const guard = requestGuards.get(session);
  if (guard !== undefined) {
    requestGuards.set(owner, guard);
  }
};

export const typeScriptRequest = <Value>(
  owner: API | Checker | Program,
  operation: string,
  request: () => Promise<Value>,
) => {
  const failed = (reason: string) => new TypeScriptApiFailed({ operation, reason });
  return Effect.suspend(() => {
    const guard = requestGuards.get(owner);
    if (guard === undefined) {
      return failed("Check does not own the TypeScript API for this request");
    }
    return guard(request, (cause) =>
      failed(isProcessStopped(cause) ? cause.reason : String(cause)),
    ).pipe(
      Effect.mapError((failure) => (isProcessStopped(failure) ? failed(failure.reason) : failure)),
    );
  });
};

export const typeScriptSourceRequest = <Value>(
  owner: Checker | Program,
  sourceFile: string,
  operation: string,
  request: () => Promise<Value>,
) =>
  Effect.gen(function* () {
    const read = typeScriptRequest(owner, operation, request);
    const session = requestGuards.get(owner);
    if (session === undefined) {
      return yield* read;
    }
    const pending = sourceReadsBySession.get(session) ?? new Map<string, Semaphore.Semaphore>();
    sourceReadsBySession.set(session, pending);
    const key = sourceFile.replaceAll("\\", "/").toLowerCase();
    const held = pending.get(key);
    if (held !== undefined) {
      return yield* held.withPermit(read);
    }
    const available = yield* Semaphore.make(1);
    const gate = pending.get(key) ?? available;
    pending.set(key, gate);
    return yield* gate.withPermit(read);
  });

export const resolveTypeScriptNode = (checker: Checker, operation: string, handle: NodeHandle) =>
  typeScriptSourceRequest(checker, handle.path, operation, () => handle.resolve());
