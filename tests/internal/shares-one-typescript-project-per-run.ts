import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  makeProject,
  NO_PERMISSIONS,
  OWNER_WRITES_EVERYONE_READS,
} from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const installedPackage = (name: string, manifest: string) => ({
  [`node_modules/${name}/package.json`]: manifest,
  [`node_modules/${name}/index.js`]: "export const VALUE = 1;\n",
  "src/index.ts": `import { VALUE } from "${name}";\n\nexport const value = () => VALUE;\n`,
});

export const reportsTypedViolationsFromTheSameProject = Task.make({
  name: "Check reports findings from multiple typed checks alongside malformed import manifests and allows ordinary module resolutions",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const parent = yield* fileSystem.makeTempDirectoryScoped();
    yield* fileSystem.writeFileString(
      path.join(parent, "package.json"),
      '{ "name": "outside-project" }\n',
    );
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        "package.json": { private: true, type: "module", main: "./entry.ts" },
        "entry.ts":
          'import { VALUE } from "./src/index.ts";\n\nexport const entry = () => VALUE;\n',
        "src/index.ts": "export const VALUE = 1;\n",
        ...nestedCheckFiles("findings", {
          "src/index.ts": `import { Context, Effect } from "effect";

export class WorkerPool extends Context.Service<WorkerPool, { readonly run: Effect.Effect<void> }>()("WorkerPool") {}
export const program = Effect.gen(function* () {
  const first = yield* WorkerPool;
  const second = yield* WorkerPool;
  return [first, second];
});
export const count: number = [1, 2].length;
`,
        }),
        ...nestedCheckFiles(
          "named",
          installedPackage("named", '{"name":"named","main":"index.js"}'),
        ),
        ...nestedCheckFiles(
          "misnamed",
          installedPackage("misnamed", '{"name":5,"main":"index.js"}'),
        ),
        ...nestedCheckFiles(
          "nulled",
          installedPackage("nulled", '{"name":null,"main":"index.js"}'),
        ),
        ...nestedCheckFiles(
          "locked",
          installedPackage("locked", '{"name":"locked","main":"index.js"}'),
        ),
        ...nestedCheckFiles("malformed-dependency", installedPackage("broken", "{ broken")),
        ...nestedCheckFiles("looped", {
          ...installedPackage("looped", '{"name":"looped","main":"inner/index.js"}'),
          "node_modules/looped/inner/index.js": "export const VALUE = 1;\n",
        }),
      },
      undefined,
      { include: ["entry.ts", "src/index.ts"] },
      parent,
    );
    const locked = path.join(project.directory, "cases/locked/node_modules/locked/package.json");
    const looped = path.join(
      project.directory,
      "cases/looped/node_modules/looped/inner/package.json",
    );
    yield* fileSystem.chmod(locked, NO_PERMISSIONS);
    yield* fileSystem.symlink("package.json", looped);
    const output = yield* checkOutput({ ...project, selectors: ["checker-queries"] });
    yield* fileSystem.chmod(locked, OWNER_WRITES_EVERYONE_READS);
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/findings/src/index.ts:6:18: service-yields RepeatedServiceYield: service WorkerPool was already yielded at 5:17",
        "error: [checker-queries] cases/findings/src/index.ts:9:21: inferrable-annotations InferrableTypeAnnotation: count has a type annotation TypeScript can infer",
        "error: [checker-queries] cases/locked/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve locked: node_modules/locked/package.json cannot be read as a package.json whose name, if any, is a string: reading it failed with EACCES",
        "error: [checker-queries] cases/looped/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve looped: node_modules/looped/inner/package.json cannot be read as a package.json whose name, if any, is a string: reading it failed with ELOOP",
        'error: [checker-queries] cases/malformed-dependency/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve broken: JSONError { path: "<project>/cases/malformed-dependency/node_modules/broken/package.json", message: "key must be a string at line 1 column 3", line: 1, column: 3 }',
        'error: [checker-queries] cases/misnamed/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve misnamed: node_modules/misnamed/package.json cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [checker-queries] cases/nulled/src/index.ts: import-boundaries ModuleRequestUnresolvable: could not resolve nulled: node_modules/nulled/package.json cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
      ],
    });
  }).pipe(Effect.scoped),
});

export const malformedNestedTargetStopsTypedChecks = Task.make({
  name: "Check names a malformed package manifest next to an import target before running typed checks",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      groupDiagnosticsByTask: true,
      files: {
        "src/index.ts":
          'import { VALUE } from "./internal/value.ts";\n\nexport const value = () => VALUE;\n',
        "src/internal/package.json": "{ name: bad }",
        "src/internal/value.ts": "export const VALUE = 1;\n",
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "failed",
        "start-directory": "passed",
        "typescript-config": "failed",
      },
      diagnostics: [
        "error: [lint-config] src/internal/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected a valid JSON string",
        "error: [typescript-config] src/internal/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected a valid JSON string",
      ],
    });
  }),
});
