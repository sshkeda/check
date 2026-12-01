import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Array as Arrays, flow } from "effect";

import { installedBinary } from "../../src/lib/tasks/shared/find-installed-package-binaries.ts";
import { listedPackageFiles } from "../../src/lib/tasks/shared/list-package-files.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { programFiles } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { formattedError, printableError } from "../../src/shared/format-reported-failures.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  makeProject as makeProjectWith,
  NO_PERMISSIONS,
  OWNER_WRITES_EVERYONE_READS,
  writtenFiles,
} from "../shared/checked-project.ts";
import { failureAsValue } from "../shared/failure-as-value.ts";

const makeProject = makeProjectWith.bind(undefined, STRICT_COMPILER_OPTIONS);

const taggedViolations = Arrays.map(flow(printableError, formattedError));

export const packageFilesStopAtNestedPackages = Task.make({
  name: "the listed and compiled files of a package leave out directories whose package.json names a package, but not directories whose package.json only marks a module type",
  run: Effect.gen(function* () {
    const { directory, tsconfigFile } = yield* makeProject({
      "package.json": '{ "name": "outer" }\n',
      "main.ts":
        'import { INNER } from "./inner/inner.ts";\nimport { MARKED } from "./marked/marked.ts";\nexport const MAIN = INNER + MARKED;\n',
      "inner/package.json": '{ "name": "inner" }\n',
      "inner/inner.ts": "export const INNER = 1;\n",
      "marked/package.json": '{ "type": "module" }\n',
      "marked/marked.ts": "export const MARKED = 1;\n",
      ".gitignore": "node_modules\n",
    });
    yield* Task.exec("git", ["init", "--quiet"], { cwd: directory });
    expect(yield* listedPackageFiles(directory, [])).toEqual({
      packageFiles: [
        ".gitignore",
        "main.ts",
        "marked/marked.ts",
        "marked/package.json",
        "oxlint.config.ts",
        "package.json",
        "tsconfig.json",
      ],
      nestedPackageDirectories: ["inner"],
    });
    expect(yield* programFiles(tsconfigFile)).toEqual([
      "main.ts",
      "marked/marked.ts",
      "oxlint.config.ts",
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});

export const packageFilesReadNestedManifestsLikeTheOtherChecks = Task.make({
  name: 'the listed files of a package read a directory named package.json as no package.json, a nested package.json with no name as no package, and one that starts with a UTF-8 byte order mark as Node and oxc read it, while one whose name is no string, such as { "name": 5 }, one that is no JSON and one that cannot be read fail the listing with PackageManifestUnreadable naming it and why on one line, in the same words as the import-boundary check and no-re-exports',
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const listingOf = (files: Readonly<Record<string, string>>) =>
      Effect.gen(function* () {
        const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
        for (const [file, text] of Object.entries(files)) {
          yield* fileSystem.makeDirectory(path.dirname(path.join(directory, file)), {
            recursive: true,
          });
          yield* fileSystem.writeFileString(path.join(directory, file), text);
        }
        yield* Task.exec("git", ["init", "--quiet"], { cwd: directory });
        return { directory, listing: listedPackageFiles(directory, []) };
      });
    const unnamed = yield* listingOf({
      "package.json": '{ "name": "outer" }\n',
      "folder/a.ts": "export const A = 1;\n",
      "folder/package.json/note.txt": "a directory named package.json\n",
      "typed/package.json": '{ "type": "module" }\n',
      "typed/b.ts": "export const B = 1;\n",
      "marked/package.json": "\uFEFF{}\n",
      "marked/c.ts": "export const C = 1;\n",
      "named/package.json": '\uFEFF{"name":"x"}\n',
      "named/d.ts": "export const D = 1;\n",
    });
    expect(yield* unnamed.listing).toEqual({
      packageFiles: [
        "folder/a.ts",
        "folder/package.json/note.txt",
        "marked/c.ts",
        "marked/package.json",
        "package.json",
        "typed/b.ts",
        "typed/package.json",
      ],
      nestedPackageDirectories: ["named"],
    });
    for (const [manifest, reason] of [
      ['{ "name": 5 }\n', 'Expected string at ["name"]'],
      ["{ name: bad }\n", "Expected a valid JSON string"],
      ['{ "name": "locked" }\n', "reading it failed with EACCES"],
    ] as const) {
      const bad = yield* listingOf({
        "package.json": '{ "name": "outer" }\n',
        "bad/package.json": manifest,
        "bad/c.ts": "",
      });
      const manifestFile = path.join(bad.directory, "bad/package.json");
      const isLocked = reason === "reading it failed with EACCES";
      if (isLocked) {
        yield* fileSystem.chmod(manifestFile, NO_PERMISSIONS);
      }
      const failure = yield* bad.listing.pipe(
        failureAsValue,
        Effect.map((error) => [
          error._tag,
          "location" in error ? error.location : "no location",
          error.message,
        ]),
      );
      if (isLocked) {
        yield* fileSystem.chmod(manifestFile, OWNER_WRITES_EVERYONE_READS);
      }
      expect(failure).toEqual([
        "PackageManifestUnreadable",
        manifestFile,
        `cannot be read as a package.json whose name, if any, is a string: ${reason}`,
      ]);
    }
  }).pipe(Effect.scoped),
});

export const resolvesToolBinariesFromTheCheckedPackage = Task.make({
  name: "tool binaries resolve from the checked package, a string bin names the package's own binary, and a missing bin or package is a named failure",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* writtenFiles(directory, {
      "package.json": '{ "name": "consumer" }\n',
      "node_modules/string-bin-tool/package.json":
        '{ "name": "string-bin-tool", "bin": "cli.js" }\n',
      "node_modules/no-bin-tool/package.json": '{ "name": "no-bin-tool" }\n',
      "node_modules/bad-manifest-tool/package.json": '{ "name": "bad-manifest-tool", "bin": 1 }\n',
    });
    expect(yield* installedBinary(directory, "string-bin-tool", "string-bin-tool")).toBe(
      path.join(directory, "node_modules/string-bin-tool/cli.js"),
    );
    const withoutBinary = yield* installedBinary(directory, "no-bin-tool", "no-bin-tool").pipe(
      failureAsValue,
    );
    expect(withoutBinary._tag).toBe("InstalledPackageHasNoBinary");
    const notInstalled = yield* installedBinary(directory, "missing-tool", "missing-tool").pipe(
      failureAsValue,
    );
    expect(notInstalled._tag).toBe("PackageNotInstalled");
    const undecodable = yield* installedBinary(
      directory,
      "bad-manifest-tool",
      "bad-manifest-tool",
    ).pipe(failureAsValue);
    expect(undecodable._tag).toBe("PackageManifestFieldInvalid");
    expect(taggedViolations([undecodable])[0]).toStartWith(
      `${path.join(directory, "node_modules/bad-manifest-tool/package.json")}: error PackageManifestFieldInvalid: has a field of an unexpected type: `,
    );
    expect(notInstalled.message).toStartWith(`missing-tool does not resolve from ${directory}: `);
  }).pipe(Effect.scoped),
});
