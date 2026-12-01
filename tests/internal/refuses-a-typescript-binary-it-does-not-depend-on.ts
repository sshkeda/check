import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import packageJson from "../../package.json" with { type: "json" };
import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { encodeIndentedJson } from "../shared/indented-json.ts";
import {
  packedTarballInto,
  peerDependenciesAtDevelopmentVersions,
} from "../shared/package-tarball.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const PLATFORM_PACKAGE = `@typescript/typescript-${process.platform}-${process.arch}`;
const OWN_PLATFORM_VERSION = packageJson.dependencies.typescript;
const PROJECT_PLATFORM_VERSION = "7.1.0-beta";
const EXECUTABLE = process.platform === "win32" ? "tsc.exe" : "tsc";
const RAN_MARKER = "project-typescript-ran";
const RUNS_ITS_EXECUTABLE = 0o755;
const PROJECT_PLATFORM_DIRECTORY = "project-typescript-platform";

const consumerWithoutItsOwnPlatformPackage = (hasProjectPlatformPackage: boolean) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const consumer = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const options = { cwd: consumer };
    const tarball = yield* packedTarballInto(consumer);
    const projectPlatformFiles = {
      [`${PROJECT_PLATFORM_DIRECTORY}/package.json`]: `${yield* encodeIndentedJson({
        name: PLATFORM_PACKAGE,
        version: PROJECT_PLATFORM_VERSION,
      })}\n`,
      [`${PROJECT_PLATFORM_DIRECTORY}/lib/${EXECUTABLE}`]: `#!/bin/sh\ntouch "${path.join(consumer, RAN_MARKER)}"\nexit 7\n`,
    };
    const filesByPath = {
      ".gitignore": `node_modules\n*.tgz\n${PROJECT_PLATFORM_DIRECTORY}\n${RAN_MARKER}\n`,
      "bunfig.toml": '[install]\nlinker = "hoisted"\n',
      ...(hasProjectPlatformPackage ? projectPlatformFiles : {}),
      "package.json": `${yield* encodeIndentedJson({
        name: path.basename(consumer),
        type: "module",
        main: "./src/index.ts",
        dependencies: {
          [packageJson.name]: `file:./${path.basename(tarball)}`,
          ...(hasProjectPlatformPackage
            ? { [PLATFORM_PACKAGE]: `file:./${PROJECT_PLATFORM_DIRECTORY}` }
            : {}),
          ...peerDependenciesAtDevelopmentVersions(
            packageJson.devDependencies,
            packageJson.peerDependencies,
          ),
          "@sshkeda/task": packageJson.dependencies["@sshkeda/task"],
          "@types/bun": packageJson.devDependencies["@types/bun"],
        },
      })}\n`,
      "tsconfig.json": `${yield* encodeIndentedJson({
        compilerOptions: {
          strict: true,
          module: "Preserve",
          noEmit: true,
          skipLibCheck: true,
          types: ["bun"],
          ...STRICT_COMPILER_OPTIONS,
        },
        files: ["src/index.ts", "oxlint.config.ts", "oxfmt.config.ts"],
      })}\n`,
      "oxlint.config.ts": `import { lintConfig } from ${yield* encodeJson(packageJson.name)};\n\nexport default lintConfig({});\n`,
      "oxfmt.config.ts": `import { FORMAT_CONFIG } from ${yield* encodeJson(packageJson.name)};\n\nexport default FORMAT_CONFIG;\n`,
      "src/index.ts": 'export const GREETING = "hello";\n',
    };
    for (const [file, text] of Object.entries(filesByPath)) {
      yield* fileSystem.makeDirectory(path.dirname(path.join(consumer, file)), {
        recursive: true,
      });
      yield* fileSystem.writeFileString(path.join(consumer, file), text);
    }
    if (hasProjectPlatformPackage) {
      yield* fileSystem.chmod(
        path.join(consumer, PROJECT_PLATFORM_DIRECTORY, "lib", EXECUTABLE),
        RUNS_ITS_EXECUTABLE,
      );
    }
    yield* Task.exec("bun", ["install", "--ignore-scripts"], options);
    const installedCheck = path.join(consumer, "node_modules", packageJson.name);
    const ownTypeScript = path.dirname(
      yield* Effect.promise(() => Bun.resolve("typescript/package.json", installedCheck)),
    );
    const ownPlatformManifest = yield* Effect.promise(() =>
      Bun.resolve(`${PLATFORM_PACKAGE}/package.json`, ownTypeScript),
    );
    expect(yield* fileSystem.readFileString(ownPlatformManifest)).toContain(
      `"version": "${OWN_PLATFORM_VERSION}"`,
    );
    yield* fileSystem.remove(path.dirname(ownPlatformManifest), { recursive: true });
    yield* Task.exec("git", ["init", "--quiet"], options);
    yield* Task.exec("bun", ["fmt", "."], options);
    const output = yield* checkOutput({
      directory: consumer,
      command: `bunx ${packageJson.name}`,
      taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped(),
    });
    return {
      status: output.status,
      unavailable: [
        ...new Set(
          output.diagnostics.flatMap((line) => {
            const reported = /^error: \[[^\]]+\] (?<error>TypeScriptBinaryUnavailable: .*)$/u.exec(
              line,
            )?.groups?.["error"];
            return reported === undefined ? [] : [reported];
          }),
        ),
      ],
      ran: yield* fileSystem.exists(path.join(consumer, RAN_MARKER)),
    };
  });

export const refusesAProjectTypeScriptBinaryOfAnotherVersion = Task.make({
  name: "when its own TypeScript platform package is missing, Check fails with TypeScriptBinaryUnavailable naming the version it needs and the other version it found at the project root, and never starts that binary",
  run: Effect.scoped(
    Effect.gen(function* () {
      const result = yield* consumerWithoutItsOwnPlatformPackage(true);
      expect(result).toEqual({
        status: 1,
        unavailable: [
          `TypeScriptBinaryUnavailable: Check's typescript dependency runs ${PLATFORM_PACKAGE} ${OWN_PLATFORM_VERSION}, but the one installed at <project>/node_modules/${PLATFORM_PACKAGE} is ${PROJECT_PLATFORM_VERSION}, so Check starts no TypeScript binary`,
        ],
        ran: false,
      });
    }),
  ),
});

export const reportsAMissingTypeScriptBinary = Task.make({
  name: "when no TypeScript platform package is installed, Check fails with TypeScriptBinaryUnavailable naming the package and version it needs",
  run: Effect.scoped(
    Effect.gen(function* () {
      const result = yield* consumerWithoutItsOwnPlatformPackage(false);
      expect(result).toEqual({
        status: 1,
        unavailable: [
          `TypeScriptBinaryUnavailable: Check's typescript dependency runs ${PLATFORM_PACKAGE} ${OWN_PLATFORM_VERSION}, but that package is not installed, so Check starts no TypeScript binary`,
        ],
        ran: false,
      });
    }),
  ),
});
