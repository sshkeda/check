import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { indexReExportJudgmentsOf } from "../../src/lib/tasks/lib/judge-index-re-exports/internal/find-index-re-export-violations.ts";
import {
  ProjectModelLive,
  readProjectSource,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { moduleResolverFor } from "../../src/lib/tasks/shared/create-the-module-resolver.ts";
import {
  NO_PERMISSIONS,
  OWNER_WRITES_EVERYONE_READS,
  writtenFiles,
} from "../shared/checked-project.ts";
import { standaloneRuleOutput } from "../shared/standalone-rule-output.ts";

const judgedCase = (reExportCase: {
  readonly code: string;
  readonly filename: string;
  readonly errors?: readonly { readonly message: string }[];
}) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    yield* fileSystem.makeDirectory(path.dirname(reExportCase.filename), { recursive: true });
    yield* fileSystem.writeFileString(reExportCase.filename, reExportCase.code);
    const source = yield* readProjectSource(reExportCase.filename);
    const judgments = yield* indexReExportJudgmentsOf(reExportCase.filename, source);
    return {
      reported: {
        code: reExportCase.code,
        filename: reExportCase.filename,
        messages: judgments.map(({ judgment }) => judgment),
      },
      expected: {
        code: reExportCase.code,
        filename: reExportCase.filename,
        messages: (reExportCase.errors ?? []).map(({ message }) => message),
      },
    };
  });

const reExportsCheckTest = (cases: {
  readonly valid: readonly { readonly code: string; readonly filename: string }[];
  readonly invalid: readonly {
    readonly code: string;
    readonly filename: string;
    readonly errors: readonly { readonly message: string }[];
  }[];
}) =>
  Effect.gen(function* () {
    const judged = yield* Effect.forEach([...cases.valid, ...cases.invalid], judgedCase);
    expect(judged.map(({ reported }) => reported)).toEqual(judged.map(({ expected }) => expected));
  });

const OUTSIDE_LAYOUT = "a file outside this index's own internal/ and shared/";

const RUN = "export const run = 1;\n";
const GIT_HEAD = "ref: refs/heads/main\n";

const unjudged = (source: string, manifest: string, reason: string) =>
  `export from ${source} cannot be judged, since ${manifest} cannot be read as a package.json: ${reason}`;

export const aBadPackageJsonIsReported = Task.make({
  name: "the re-exports check reports an index's export from when a package.json it reads to find the index's package or the resolved file's cannot be read, is a symlink to itself, is no JSON, or has a name that is no string, such as { \"name\": 5 }, naming that package.json relative to the index's directory and why, in the same words as the import-boundary check and the file listing, instead of reading it as unnamed or crashing, while a package.json that starts with a UTF-8 byte order mark is read as Node and oxc read it",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* writtenFiles(directory, {
      "package.json": '{ "name": "p" }',
      "src/b/internal/package.json": '{ "name": "b" }',
      "src/d/internal/package.json": '{ "name": 5 }',
      "src/e/internal/package.json": "{ name: e }",
      "src/f/package.json": '{ "name": null }',
      "src/g/internal/package.json": "\uFEFF{}\n",
      "src/h/package.json": '\uFEFF{"name":"x"}\n',
      ...Object.fromEntries(
        ["b", "d", "e", "f", "g", "h", "i"].map((module) => [`src/${module}/internal/a.ts`, RUN]),
      ),
    });
    const unreadable = path.join(directory, "src/b/internal/package.json");
    yield* fileSystem.chmod(unreadable, NO_PERMISSIONS);
    yield* fileSystem.symlink("package.json", path.join(directory, "src/i/internal/package.json"));
    const exportIn = (module: string) => ({
      code: 'export { run } from "./internal/a.ts";',
      filename: path.join(directory, `src/${module}/index.ts`),
    });
    const badManifest = (module: string, manifest: string, reason: string) => ({
      ...exportIn(module),
      errors: [{ message: unjudged("./internal/a.ts", manifest, reason) }],
    });
    yield* reExportsCheckTest({
      valid: [exportIn("g"), exportIn("h")],
      invalid: [
        badManifest("b", "./internal/package.json", "reading it failed with EACCES"),
        badManifest("d", "./internal/package.json", 'Expected string at ["name"]'),
        badManifest("e", "./internal/package.json", "Expected a valid JSON string"),
        badManifest("f", "./package.json", 'Expected string at ["name"]'),
        badManifest("i", "./internal/package.json", "reading it failed with ELOOP"),
      ],
    });
    yield* fileSystem.chmod(unreadable, OWNER_WRITES_EVERYONE_READS);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const aResolutionErrorIsExplainedByThePackageJsonsAround = Task.make({
  name: "when the resolver finds no file but fails, no-re-exports reads the package.json files around the index and, for a relative path, around its target, so a package.json that is no JSON is reported by its path even when the project's path holds a \" or a backslash, and a resolver failure that no package.json explains, such as an empty path or a package whose package.json is no JSON, is reported with the resolver's words instead of read as no file",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const projects = ['quo"te', String.raw`back\slash`].map((name) => path.join(directory, name));
    for (const project of projects) {
      yield* writtenFiles(project, {
        "package.json": '{ "name": "p" }',
        "src/m/internal/package.json": "{ name: bad }",
        "src/m/internal/a.ts": RUN,
        "node_modules/broken/package.json": "{ broken",
        "node_modules/broken/index.ts": RUN,
      });
    }
    const exportIn = (project: string, source: string) => ({
      code: `export { run } from "${source}";`,
      filename: path.join(project, "src/m/index.ts"),
    });
    const resolverFailure = (project: string, source: string) =>
      moduleResolverFor([]).pipe(
        Effect.flatMap((resolver) =>
          Effect.promise(() =>
            resolver.resolveFileAsync(path.join(project, "src/m/index.ts"), source),
          ),
        ),
        Effect.map((resolved) => resolved.error ?? "no error"),
      );
    const invalid = yield* Effect.forEach(projects, (project) =>
      Effect.gen(function* () {
        const unexplained = yield* Effect.forEach(["", "broken"], (source) =>
          resolverFailure(project, source).pipe(
            Effect.map((failure) => ({
              ...exportIn(project, source),
              errors: [
                {
                  message: `export from ${source} cannot be judged, since the resolver failed: ${failure}`,
                },
              ],
            })),
          ),
        );
        return [
          {
            ...exportIn(project, "./internal/a.ts"),
            errors: [
              {
                message: unjudged(
                  "./internal/a.ts",
                  "./internal/package.json",
                  "Expected a valid JSON string",
                ),
              },
            ],
          },
          ...unexplained,
        ];
      }),
    );
    yield* reExportsCheckTest({ valid: [], invalid: invalid.flat() });
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const aPackageJsonAboveTheProjectIsNeverRead = Task.make({
  name: "the re-exports check stops looking for the nearest package.json with a string name at the git repository's root, the nearest directory above the file that holds .git, so a package.json above a repository whose own package.json has no name is never read, even when it is no JSON",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const project = path.join(directory, "project");
    yield* writtenFiles(directory, {
      "package.json": "{ broken\n",
      "project/.git/HEAD": GIT_HEAD,
      "project/package.json": '{ "private": true }\n',
      "project/src/m/internal/a.ts": RUN,
      "project/src/m/a.ts": RUN,
    });
    yield* reExportsCheckTest({
      valid: [
        {
          code: 'export { run } from "./internal/a.ts";',
          filename: path.join(project, "src/m/index.ts"),
        },
      ],
      invalid: [
        {
          code: 'export { run } from "./a.ts";',
          filename: path.join(project, "src/m/index.ts"),
          errors: [{ message: `export from ./a.ts re-exports ${OUTSIDE_LAYOUT}` }],
        },
      ],
    });
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const theWorkingDirectoryNeverChangesAReport = Task.make({
  name: "the re-exports check bounds the search for the index's package and its target's by the git repository's root above each, found from the file alone, so it reports the same whatever directory it runs from, and never reads a package.json above the repository",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const projects = ["named", "unnamed"];
    yield* writtenFiles(directory, {
      "package.json": "{ broken\n",
      "named/package.json": '{ "name": "p" }\n',
      "unnamed/package.json": '{ "private": true }\n',
      ...Object.fromEntries(
        projects.flatMap((project) => [
          [`${project}/.git/HEAD`, GIT_HEAD],
          [`${project}/src/m/internal/a.ts`, RUN],
        ]),
      ),
    });
    yield* reExportsCheckTest({
      valid: projects.map((project) => ({
        code: 'export { run } from "./internal/a.ts";',
        filename: path.join(directory, project, "src/m/index.ts"),
      })),
      invalid: projects.map((project) => ({
        code: 'export { run } from "../m/internal/a.ts";',
        filename: path.join(directory, project, "src/n/index.ts"),
        errors: [{ message: `export from ../m/internal/a.ts re-exports ${OUTSIDE_LAYOUT}` }],
      })),
    });
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const anUnnamedPackageJsonNeverEndsTheSearch = Task.make({
  name: 'the re-exports check judges an index and its target by the nearest package.json with a string name above each, so a package.json without a name between the index and the project\'s named one, such as src/package.json holding { "type": "module" }, leaves a target outside src/ in the index\'s package: it re-exports a file outside the layout, not a package',
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* writtenFiles(project, {
      ".git/HEAD": GIT_HEAD,
      "package.json": '{ "name": "p" }\n',
      "src/package.json": '{ "type": "module" }\n',
      "lib/a.ts": RUN,
      "src/other/a.ts": RUN,
      "src/m/internal/a.ts": RUN,
    });
    const index = path.join(project, "src/m/index.ts");
    const workingDirectories = [".", "src", "src/m"].map((directory) =>
      path.join(project, directory),
    );
    yield* reExportsCheckTest({
      valid: workingDirectories.map((workingDirectory) => ({
        code: 'export { run } from "./internal/a.ts";',
        filename: index,
        workingDirectory,
      })),
      invalid: workingDirectories.flatMap((workingDirectory) =>
        ["../../lib/a.ts", "../other/a.ts"].map((source) => ({
          code: `export { run } from "${source}";`,
          filename: index,
          workingDirectory,
          errors: [{ message: `export from ${source} re-exports ${OUTSIDE_LAYOUT}` }],
        })),
      ),
    });
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const theFormatConfigFileMayExportTheImportedFormatConfig = Task.make({
  name: "no-re-exports lets oxfmt.config.ts export default the imported FORMAT_CONFIG, since the format-config check requires exactly that, while a default export there of any other import, even one renamed to FORMAT_CONFIG, and export default FORMAT_CONFIG in any other file, are still reported",
  run: standaloneRuleOutput("no-re-exports", [
    {
      code: 'import { FORMAT_CONFIG } from "@sshkeda/check"; export default FORMAT_CONFIG;',
      filename: "oxfmt.config.ts",
    },
    {
      code: 'import { lintConfig as FORMAT_CONFIG } from "@sshkeda/check"; export default FORMAT_CONFIG;',
      filename: "oxfmt.config.ts",
      errors: ["export default re-exports FORMAT_CONFIG, imported from @sshkeda/check"],
    },
    {
      code: 'import FORMAT_CONFIG from "./config.ts"; export default FORMAT_CONFIG;',
      filename: "oxfmt.config.ts",
      errors: ["export default re-exports FORMAT_CONFIG, imported from ./config.ts"],
    },
    {
      code: 'import { lintConfig } from "@sshkeda/check"; export default lintConfig;',
      filename: "oxfmt.config.ts",
      errors: ["export default re-exports lintConfig, imported from @sshkeda/check"],
    },
    {
      code: 'import { FORMAT_CONFIG } from "@sshkeda/check"; export { FORMAT_CONFIG };',
      filename: "oxfmt.config.ts",
      errors: ["export FORMAT_CONFIG re-exports FORMAT_CONFIG, imported from @sshkeda/check"],
    },
  ]),
});
