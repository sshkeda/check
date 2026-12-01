import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import packageJson from "../../package.json" with { type: "json" };
import { checkOutput, FULL_CHECK_PASSED, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { encodeIndentedJson } from "../shared/indented-json.ts";
import {
  packedTarballInto,
  peerDependenciesAtDevelopmentVersions,
} from "../shared/package-tarball.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const PLATFORM_PACKAGE = `@typescript/typescript-${process.platform}-${process.arch}`;

const PROJECT_PLATFORM_VERSION = "7.1.0-beta";

const EXECUTABLE = process.platform === "win32" ? "tsc.exe" : "tsc";

const FAILING_EXECUTABLE = `#!/bin/sh\necho "the project's TypeScript ${PROJECT_PLATFORM_VERSION} binary ran" >&2\nexit 7\n`;

const RUNS_ITS_EXECUTABLE = 0o755;

const LINKERS = ["hoisted", "isolated"] as const;

const startsItsOwnBinaryUnder = (linker: (typeof LINKERS)[number]) =>
  Task.make({
    name: `with the ${linker} linker, Check starts the TypeScript binary of its own typescript dependency, not a different TypeScript platform package at the project root`,
    run: Effect.scoped(
      Effect.gen(function* () {
        const fileSystem = yield* FileSystem.FileSystem;
        const path = yield* Path.Path;
        const consumer = yield* fileSystem.makeTempDirectoryScoped();
        const options = { cwd: consumer };
        const tarball = yield* packedTarballInto(consumer);
        const projectPlatformPackage = "project-typescript-platform";
        const filesByPath = {
          ".gitignore": `node_modules\n*.tgz\n${projectPlatformPackage}\n`,
          "bunfig.toml": `[install]\nlinker = "${linker}"\n`,
          [`${projectPlatformPackage}/package.json`]: `${yield* encodeIndentedJson({
            name: PLATFORM_PACKAGE,
            version: PROJECT_PLATFORM_VERSION,
          })}\n`,
          [`${projectPlatformPackage}/lib/${EXECUTABLE}`]: FAILING_EXECUTABLE,
          "package.json": `${yield* encodeIndentedJson({
            name: path.basename(consumer),
            type: "module",
            main: "./src/index.ts",
            dependencies: {
              [packageJson.name]: `file:./${path.basename(tarball)}`,
              [PLATFORM_PACKAGE]: `file:./${projectPlatformPackage}`,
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
        yield* fileSystem.chmod(
          path.join(consumer, projectPlatformPackage, "lib", EXECUTABLE),
          RUNS_ITS_EXECUTABLE,
        );
        yield* Task.exec("bun", ["install", "--ignore-scripts"], options);
        const rootPlatformManifest = yield* fileSystem.readFileString(
          path.join(consumer, "node_modules", PLATFORM_PACKAGE, "package.json"),
        );
        expect(rootPlatformManifest).toContain(PROJECT_PLATFORM_VERSION);
        yield* Task.exec("git", ["init", "--quiet"], options);
        yield* Task.exec("bun", ["fmt", "."], options);
        const output = yield* checkOutput({
          directory: consumer,
          command: `bunx ${packageJson.name}`,
          taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped(),
        });
        expect(output).toEqual(FULL_CHECK_PASSED);
      }),
    ),
  });

export const startsItsOwnBinaryInAHoistedInstall = startsItsOwnBinaryUnder("hoisted");

export const startsItsOwnBinaryInAnIsolatedInstall = startsItsOwnBinaryUnder("isolated");
