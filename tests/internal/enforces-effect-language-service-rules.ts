import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  encodeFixtureJson,
  makeProject,
  stagedCheckModule,
  writtenFiles,
} from "../shared/checked-project.ts";

export const effectDiagnosticsRunWithoutNode = Task.make({
  name: "Check's Effect language service works without Node and reports only the configured diagnostics",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\noxlint.config.ts\n",
      "builtin.ts":
        'import { appendFileSync } from "node:fs";\n\nexport const append = appendFileSync;\n',
      "recovered.ts":
        'import { Effect } from "effect";\n\nexport const recovered = Effect.fail("failure").pipe(Effect.catch(() => Effect.void));\n',
      "unstable.ts":
        'import { FileSystem } from "effect";\n\nexport const unstable = FileSystem.layerNoop;\n',
    });
    const nodeFreePath = yield* fileSystem.makeTempDirectoryScoped();
    const git = (yield* Task.exec("sh", ["-c", "command -v git"])).trim();
    yield* fileSystem.symlink("/bin/sh", path.join(nodeFreePath, "sh"));
    yield* fileSystem.symlink(git, path.join(nodeFreePath, "git"));
    yield* fileSystem.symlink(process.execPath, path.join(nodeFreePath, "bun"));
    const script = yield* path.fromFileUrl(
      stagedCheckModule(new URL("../../scripts/check.ts", import.meta.url)),
    );
    const fixture = {
      ...project,
      command: `${yield* encodeFixtureJson(process.execPath)} ${yield* encodeFixtureJson(script)}`,
      environment: { PATH: nodeFreePath },
      selectors: ["effect-tsgo"],
    };
    const clean = yield* checkOutput(fixture);
    expect(clean).toEqual({
      status: 0,
      tasks: {
        "effect-tsgo": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [],
    });

    yield* writtenFiles(project.directory, {
      "random.ts": "export const identifier = crypto.randomUUID();\n",
      "unknown.ts":
        'import { Effect } from "effect";\n\nconst value: unknown = 1;\nexport const failed = Effect.fail(value);\n',
      "try.ts":
        'import { Effect } from "effect";\n\nexport const parsed = Effect.try(() => Number("1"));\nexport const fetched = Effect.tryPromise(() => Promise.resolve(1));\n',
    });
    const reported = yield* checkOutput(fixture);
    expect(reported).toEqual({
      status: 1,
      tasks: {
        "effect-tsgo": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [effect-tsgo] ToolExited: effect-tsgo exited with code 1",
        "error: [effect-tsgo] random.ts:1:27: effect(cryptoRandomUUID): This code uses `crypto.randomUUID()`, prefer `SecureRandom` from `effect/crypto` instead.",
        "error: [effect-tsgo] try.ts:3:23: effect(effectTryWithoutCatch): Effect.try is called without a `catch` handler, so failures surface as the generic `UnknownError`. The object form `{ try, catch }` maps the cause to a typed, domain-specific error.",
        "error: [effect-tsgo] try.ts:4:24: effect(effectTryWithoutCatch): Effect.tryPromise is called without a `catch` handler, so failures surface as the generic `UnknownError`. The object form `{ try, catch }` maps the cause to a typed, domain-specific error.",
        "error: [effect-tsgo] unknown.ts:4:23: effect(anyUnknownInErrorContext): This has unknown in the error channel which is not recommended.",
        "error: [effect-tsgo] Having an unknown or any error type is not useful. Consider instead using specific error types baked by Data.TaggedError for example.",
      ],
    });
  }).pipe(Effect.scoped),
});
