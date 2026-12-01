import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import packageJson from "../../package.json" with { type: "json" };
import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  encodeFixtureJson,
  makeProject,
  stagedCheckModule,
  writtenFiles,
} from "../shared/checked-project.ts";
import { fakeTypeScriptApi } from "../shared/typescript-api-backend.ts";

export const checkReportsATypeScriptProcessThatDiesMidRun = Task.make({
  name: "Check prints the TypeScript API exit for both directives and checker queries when the process dies after opening the project",
  timeout: "2 minutes",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const fake = yield* fakeTypeScriptApi("proxy", "getSourceFile");
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\noxlint.config.ts\n",
      "index.ts": "export const ANSWER = 42;\n",
    });
    const installation = path.join(
      project.directory,
      "node_modules",
      "check-with-fixture-typescript",
    );
    const staged = yield* path.fromFileUrl(stagedCheckModule(new URL("../../", import.meta.url)));
    const typeScript = yield* path.fromFileUrl(
      new URL("../../node_modules/typescript/", import.meta.url),
    );
    const dependencies = path.join(installation, "node_modules");
    const platformPackage = `@typescript/typescript-${process.platform}-${process.arch}`;
    const executable = process.platform === "win32" ? "tsc.exe" : "tsc";
    yield* fileSystem.copy(staged, installation);
    yield* fileSystem.makeDirectory(dependencies, { recursive: true });
    yield* fileSystem.copy(
      yield* fileSystem.realPath(typeScript),
      path.join(dependencies, "typescript"),
    );
    yield* writtenFiles(dependencies, {
      [`${platformPackage}/package.json`]: {
        name: platformPackage,
        version: packageJson.dependencies.typescript,
      },
    });
    const executableDirectory = path.join(dependencies, platformPackage, "lib");
    yield* fileSystem.makeDirectory(executableDirectory);
    yield* fileSystem.symlink(fake.tsserverPath, path.join(executableDirectory, executable));

    const command = `bun ${yield* encodeFixtureJson(path.join(installation, "scripts/check.ts"))}`;
    const output = yield* checkOutput({
      ...project,
      command,
      selectors: ["directives", "checker-queries"],
      groupDiagnosticsByTask: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "check.ts": "failed",
        "checker-queries": "failed",
        directives: "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] TypeScriptApiFailed: the TypeScript API failed to read a source file: the TypeScript API process exited with code 23",
        "error: [directives] TypeScriptApiFailed: the TypeScript API failed to read a source file: the TypeScript API process exited with code 23",
      ],
    });
    const launched = yield* fake.launched;
    expect(launched.length).toBeGreaterThan(0);
    expect(yield* fake.real).toHaveLength(launched.length);
    expect(yield* fake.living).toBe("");
    expect(yield* fake.livingReal).toBe("");
  }).pipe(Effect.scoped),
});
