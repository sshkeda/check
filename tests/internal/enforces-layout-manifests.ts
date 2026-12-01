import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";
import { layoutOf } from "../shared/layout-project.ts";

export const checkEnforcesPackageManifestLayout = Task.make({
  name: "check validates package dependency locations, TypeScript entries, subpath indexes and export patterns",
  run: Effect.gen(function* () {
    const output = yield* layoutOf({
      "manifest-without-scripts": {
        files: {
          "package.json": {
            name: "a",
          },
        },
      },
      "manifest-with-scripts": {
        files: {
          "packages/a/package.json": {
            scripts: {
              test: "bun test",
            },
          },
        },
      },
      "dependency-fields": {
        files: {
          "package.json": {
            name: "dependency-fields",
            dependencies: {
              inside: "file:../library",
              "inside-bare": "./vendor/x",
              workspace: "workspace:*",
              published: "1.2.3",
              outside: "file:../../../check-dev",
            },
            devDependencies: {
              "@sshkeda/check": "link:../../../check-dev",
            },
            peerDependencies: {
              peer: "link:../../../peer",
            },
            optionalDependencies: {
              bare: "../../../bare",
              absolute: "/tmp/check.tgz",
            },
            overrides: {
              "@sshkeda/task": "file:../../../task",
              nested: {
                deep: "file:../../../..",
              },
            },
          },
        },
      },
      "literal-dependency-paths": {
        files: {
          "package.json": {
            name: "literal-dependency-paths",
            dependencies: {
              encoded: "file:%2e%2e/x",
              backslashed: String.raw`file:..\x`,
            },
          },
        },
      },
      "module-index-exports": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./dispatcher": "./src/lib/dispatcher/index.ts",
              "./runtime": "./src/lib/runtime/index.ts",
              "./metrics": "./src/lib/metrics/index.ts",
              "./monitor": "./src/lib/monitor/index.ts",
            },
          },
        },
      },
      "root-index-export": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./tasks": {
                bun: "./src/lib/tasks/index.ts",
                default: "./src/lib/tasks/index.ts",
              },
            },
          },
        },
      },
      "conditional-root-export": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": {
                "@sshkeda/task-source": "./src/index.ts",
                default: "./src/index.ts",
              },
            },
          },
        },
      },
      "conditional-index-pattern": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./a/b": {
                import: {
                  default: "./src/lib/a/lib/b/index.ts",
                },
              },
              "./view": ["./src/lib/view/index.tsx"],
              "./package.json": "./package.json",
              "./styles": "./src/styles/theme.css",
              "./hidden": null,
            },
          },
        },
      },
      "source-directory-index": {
        files: {
          "package.json": {
            name: "a",
            exports: "./src/index.ts",
          },
        },
      },
      "declaration-condition": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              types: "./src/index.ts",
              default: "./src/index.ts",
            },
          },
        },
      },
      "incorrect-conditional-exports": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./tasks": {
                bun: "./src/lib/everything-the-check-task-runs/index.ts",
                default: "./src/lib/everything-the-check-task-runs/index.ts",
              },
            },
          },
        },
      },
      "incorrect-nested-exports": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": {
                "@sshkeda/task-source": "./src/index.ts",
                default: "./src/index.ts",
              },
              "./errors": {
                "@sshkeda/task-source": "./src/lib/errors/errors.ts",
                default: "./src/lib/errors/errors.ts",
              },
            },
          },
        },
      },
      "incorrect-module-exports": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/main.ts",
              "./a/b": "./src/b/index.ts",
              "./a": "./src/a/b/index.ts",
              "./c": "./c/index.ts",
              "./d": ["./src/lib/d/index.ts", "./src/d.ts"],
              "./g": "./src/g/index.ts",
            },
          },
        },
      },
      "incorrect-paths-and-url-suffixes": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./a": "../a/index.ts",
              "./b": "/b/index.ts",
              "./c": "././c/index.ts",
              "./d": "./src/wrong.ts?version=1",
              "./e": "./src/wrong.ts#e",
              "./f": "./src/lib/f/index.ts?version=1",
            },
          },
        },
      },
      "incorrect-root-export": {
        files: {
          "package.json": {
            name: "a",
            exports: "./index.ts",
          },
        },
      },
      "incorrect-conditional-root-export": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              default: "./src/cli.ts",
            },
          },
        },
      },
      "non-typescript-entries": {
        files: {
          "package.json": {
            name: "a",
            main: "./dist/index.js",
            module: "./dist/index.mjs",
            types: "./dist/index.d.ts",
            typings: "./src/index.ts",
            exports: {
              ".": {
                types: "./dist/index.d.ts",
                require: "./dist/index.cjs",
                bun: "./src/index.ts",
              },
              "./a": {
                import: {
                  types: "./dist/lib/a/index.d.mts",
                },
              },
              "./b": ["./src/lib/b/index.tsx", "./src/lib/b/index.jsx"],
              "./c": "./src/lib/c/index.mts",
              "./d": "./dist/lib/d/index",
              "./e": "./dist/wrong.js?version=1",
              "./package.json": "./package.json",
              "./styles": "./src/styles/theme.css",
              "./hidden": null,
            },
          },
        },
      },
      "non-typescript-default": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              default: "./dist/cli.js",
            },
          },
        },
      },
      "matching-declaration-entry": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              types: "./src/index.d.ts",
              default: "./src/index.ts",
            },
          },
        },
      },
      "unrelated-declaration-entry": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              types: "./src/other.d.ts",
              default: "./src/index.ts",
            },
          },
        },
      },
      "single-export": {
        files: {
          "package.json": {
            name: "a",
            exports: "./src/index.ts",
          },
        },
      },
      "explicit-subpaths": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./feature": "./src/lib/feature/index.ts",
            },
          },
        },
      },
      conditions: {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": {
                types: "./src/index.ts",
                bun: "./src/index.ts",
                default: "./src/index.ts",
              },
            },
          },
        },
      },
      "excluded-patterns": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./private/*": null,
              "./internal/": null,
            },
          },
        },
      },
      "excluded-conditional-patterns": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./private/*": {
                import: null,
                default: [null],
              },
            },
          },
        },
      },
      "package-json-export": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./package.json": "./package.json",
            },
          },
        },
      },
      "trailing-slash-in-query": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts?base=/",
            },
          },
        },
      },
      "no-export-entries": {
        files: {
          "package.json": {
            name: "a",
            exports: {},
          },
        },
      },
      "private-import-pattern": {
        files: {
          "package.json": {
            name: "a",
            main: "./src/index.ts",
            imports: {
              "#*": "./src/*.ts",
            },
            dependencies: {
              effect: "*",
            },
          },
        },
      },
      "wrong-index-with-query": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/wrong.ts?base=/",
            },
          },
        },
      },
      "pattern-in-query-key": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./assets?name=*": "./assets/index.json",
            },
          },
        },
      },
      "star-key-and-target": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./*": "./src/*.ts",
            },
          },
        },
      },
      "star-key": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./*": "./src/index.ts",
            },
          },
        },
      },
      "condition-with-star-key": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./private/*": {
                import: null,
                default: "./dist/index.js",
              },
            },
          },
        },
      },
      "star-string": {
        files: {
          "package.json": {
            name: "a",
            exports: "./src/*.ts",
          },
        },
      },
      "directory-key": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              "./": "./src/",
            },
          },
        },
      },
      "directory-target": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./feature": "./src/",
            },
          },
        },
      },
      "patterns-in-fallbacks": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./src/index.ts",
              "./feature": {
                types: "./dist/*.d.ts",
                custom: {
                  nested: ["./src/lib/feature/index.ts", "./dist/**/*.js"],
                },
                default: "./src/lib/feature/index.ts",
              },
              "./schema/*": "./src/schema/*.json",
              "./styles/*": "./styles/*.css",
            },
          },
        },
      },
      "patterns-beside-non-typescript-entry": {
        files: {
          "package.json": {
            name: "a",
            exports: {
              ".": "./dist/index.js",
              "./a": "./shared/*.js",
              "./b": "./shared/*.js",
            },
          },
        },
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        layout: "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        'error: [layout] cases/condition-with-star-key/package.json: PackageExportPattern: exports["./private/*"] contains package export pattern "./private/*"',
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: dependencies.outside points to file:../../../check-dev, outside the repository",
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: devDependencies.@sshkeda/check points to link:../../../check-dev, outside the repository",
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: peerDependencies.peer points to link:../../../peer, outside the repository",
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: optionalDependencies.bare points to ../../../bare, outside the repository",
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: optionalDependencies.absolute points to /tmp/check.tgz, outside the repository",
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: overrides.@sshkeda/task points to file:../../../task, outside the repository",
        "error: [layout] cases/dependency-fields/package.json: DependencyOutsideRepository: overrides.nested.deep points to file:../../../.., outside the repository",
        'error: [layout] cases/directory-key/package.json: PackageExportPattern: exports["./"] contains package export pattern "./"',
        'error: [layout] cases/directory-target/package.json: PackageExportPattern: exports["./feature"] contains package export pattern "./src/"',
        'error: [layout] cases/incorrect-conditional-exports/package.json: ExportPathMismatch: exports["./tasks"].bun points to ./src/lib/everything-the-check-task-runs/index.ts, which is not lib/tasks/index',
        'error: [layout] cases/incorrect-conditional-exports/package.json: ExportPathMismatch: exports["./tasks"].default points to ./src/lib/everything-the-check-task-runs/index.ts, which is not lib/tasks/index',
        "error: [layout] cases/incorrect-conditional-root-export/package.json: ExportPathMismatch: exports.default points to ./src/cli.ts, which is not the root index",
        'error: [layout] cases/incorrect-module-exports/package.json: ExportPathMismatch: exports["."] points to ./src/main.ts, which is not the root index',
        'error: [layout] cases/incorrect-module-exports/package.json: ExportPathMismatch: exports["./a/b"] points to ./src/b/index.ts, which is not lib/a/lib/b/index',
        'error: [layout] cases/incorrect-module-exports/package.json: ExportPathMismatch: exports["./a"] points to ./src/a/b/index.ts, which is not lib/a/index',
        'error: [layout] cases/incorrect-module-exports/package.json: ExportPathMismatch: exports["./c"] points to ./c/index.ts, which is not lib/c/index',
        'error: [layout] cases/incorrect-module-exports/package.json: ExportPathMismatch: exports["./d"][1] points to ./src/d.ts, which is not lib/d/index',
        'error: [layout] cases/incorrect-module-exports/package.json: ExportPathMismatch: exports["./g"] points to ./src/g/index.ts, which is not lib/g/index',
        'error: [layout] cases/incorrect-nested-exports/package.json: ExportPathMismatch: exports["./errors"]["@sshkeda/task-source"] points to ./src/lib/errors/errors.ts, which is not lib/errors/index',
        'error: [layout] cases/incorrect-nested-exports/package.json: ExportPathMismatch: exports["./errors"].default points to ./src/lib/errors/errors.ts, which is not lib/errors/index',
        'error: [layout] cases/incorrect-paths-and-url-suffixes/package.json: ExportPathMismatch: exports["./a"] points to ../a/index.ts, which is not lib/a/index',
        'error: [layout] cases/incorrect-paths-and-url-suffixes/package.json: ExportPathMismatch: exports["./b"] points to /b/index.ts, which is not lib/b/index',
        'error: [layout] cases/incorrect-paths-and-url-suffixes/package.json: ExportPathMismatch: exports["./c"] points to ././c/index.ts, which is not lib/c/index',
        'error: [layout] cases/incorrect-paths-and-url-suffixes/package.json: ExportPathMismatch: exports["./d"] points to ./src/wrong.ts?version=1, which is not lib/d/index',
        'error: [layout] cases/incorrect-paths-and-url-suffixes/package.json: ExportPathMismatch: exports["./e"] points to ./src/wrong.ts#e, which is not lib/e/index',
        "error: [layout] cases/incorrect-root-export/package.json: ExportPathMismatch: exports points to ./index.ts, which is not the root index",
        'error: [layout] cases/manifest-with-scripts/packages/a/package.json: PackageScriptsField: has a "scripts" field',
        "error: [layout] cases/manifest-with-scripts/packages: DirectoryHoldsOnlyADirectory: holds only the directory a/",
        "error: [layout] cases/manifest-with-scripts/packages: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/non-typescript-default/package.json: PackageEntryNotTypeScript: exports.default points to ./dist/cli.js, which is not a TypeScript source file",
        "error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: main points to ./dist/index.js, which is not a TypeScript source file",
        "error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: module points to ./dist/index.mjs, which is not a TypeScript source file",
        "error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: types points to ./dist/index.d.ts, which is not a TypeScript source file",
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["."].types points to ./dist/index.d.ts, which is not a TypeScript source file',
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["."].require points to ./dist/index.cjs, which is not a TypeScript source file',
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["./a"].import.types points to ./dist/lib/a/index.d.mts, which is not a TypeScript source file',
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["./b"][1] points to ./src/lib/b/index.jsx, which is not a TypeScript source file',
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["./c"] points to ./src/lib/c/index.mts, which is not a TypeScript source file',
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["./d"] points to ./dist/lib/d/index, which is not a TypeScript source file',
        'error: [layout] cases/non-typescript-entries/package.json: PackageEntryNotTypeScript: exports["./e"] points to ./dist/wrong.js?version=1, which is not a TypeScript source file',
        'error: [layout] cases/pattern-in-query-key/package.json: PackageExportPattern: exports["./assets?name=*"] contains package export pattern "./assets?name=*"',
        'error: [layout] cases/patterns-beside-non-typescript-entry/package.json: PackageEntryNotTypeScript: exports["."] points to ./dist/index.js, which is not a TypeScript source file',
        'error: [layout] cases/patterns-beside-non-typescript-entry/package.json: PackageExportPattern: exports["./a"] contains package export pattern "./shared/*.js"',
        'error: [layout] cases/patterns-beside-non-typescript-entry/package.json: PackageExportPattern: exports["./b"] contains package export pattern "./shared/*.js"',
        'error: [layout] cases/patterns-in-fallbacks/package.json: PackageExportPattern: exports["./feature"].types contains package export pattern "./dist/*.d.ts"',
        'error: [layout] cases/patterns-in-fallbacks/package.json: PackageExportPattern: exports["./feature"].custom.nested[1] contains package export pattern "./dist/**/*.js"',
        'error: [layout] cases/patterns-in-fallbacks/package.json: PackageExportPattern: exports["./schema/*"] contains package export pattern "./schema/*"',
        'error: [layout] cases/patterns-in-fallbacks/package.json: PackageExportPattern: exports["./styles/*"] contains package export pattern "./styles/*"',
        'error: [layout] cases/star-key/package.json: PackageExportPattern: exports["./*"] contains package export pattern "./*"',
        'error: [layout] cases/star-key-and-target/package.json: PackageExportPattern: exports["./*"] contains package export pattern "./*"',
        'error: [layout] cases/star-string/package.json: PackageExportPattern: exports contains package export pattern "./src/*.ts"',
        "error: [layout] cases/unrelated-declaration-entry/package.json: PackageEntryNotTypeScript: exports.types points to ./src/other.d.ts, which is not a TypeScript source file",
        'error: [layout] cases/wrong-index-with-query/package.json: ExportPathMismatch: exports["."] points to ./src/wrong.ts?base=/, which is not the root index',
      ],
    });
  }),
});

export const dependenciesAreJudgedFromTheRealRepositoryRoot = Task.make({
  name: "check follows a symlink to the repository and judges dependency paths lexically from that root",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const parent = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\n",
        "package.json": {
          name: "lexical-paths",
          dependencies: {
            inside: "file:./vendor/x",
            escape: "file:./vendor/escape",
            sibling: "file:../sibling",
          },
          devDependencies: { "@sshkeda/check": "file:../check-dev", inside: "file:./packages/x" },
          overrides: { "@sshkeda/check": "file:../check-dev" },
        },
        "vendor/data.json": {},
        "packages/app/package.json": {
          dependencies: { library: "file:../library", sibling: "file:../../../sibling" },
        },
        "oxlint.config.ts":
          'import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({ vendor: { permissions: ["isAnUnlistedDirectory"] }, packages: { permissions: ["isAnUnlistedDirectory"] } });\n',
      },
      undefined,
      {},
      parent,
    );
    const outside = path.join(parent, "outside");
    yield* fileSystem.makeDirectory(outside);
    yield* fileSystem.symlink(outside, path.join(project.directory, "vendor/escape"));
    const symlinked = path.join(parent, "repository-link");
    yield* fileSystem.symlink(project.directory, symlinked);
    const output = yield* checkOutput({ ...project, directory: symlinked, selectors: ["layout"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        layout: "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] package.json: DependencyOutsideRepository: dependencies.sibling points to file:../sibling, outside the repository",
        "error: [layout] package.json: DependencyOutsideRepository: devDependencies.@sshkeda/check points to file:../check-dev, outside the repository",
        "error: [layout] package.json: DependencyOutsideRepository: overrides.@sshkeda/check points to file:../check-dev, outside the repository",
        "error: [layout] packages/app/package.json: DependencyOutsideRepository: dependencies.sibling points to file:../../../sibling, outside the repository",
      ],
    });
  }).pipe(Effect.scoped),
});

export const checkDistinguishesMalformedManifestSyntaxFromWrongShape = Task.make({
  name: "check distinguishes invalid JSON syntax from an array, null or number in a package manifest",
  run: Effect.gen(function* () {
    const outputs = yield* Effect.forEach(["{", "[]", "null", "1"], (contents) =>
      checkOutput({ selectors: ["layout"], files: { "bad/package.json": contents } }),
    );
    expect(outputs).toEqual([
      {
        status: 1,
        tasks: {
          layout: "failed",
          "start-directory": "passed",
        },
        diagnostics: [
          "error: [layout] bad/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected a valid JSON string",
        ],
      },
      {
        status: 1,
        tasks: {
          layout: "failed",
          "start-directory": "passed",
        },
        diagnostics: [
          "error: [layout] bad/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected object",
        ],
      },
      {
        status: 1,
        tasks: {
          layout: "failed",
          "start-directory": "passed",
        },
        diagnostics: [
          "error: [layout] bad/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected object",
        ],
      },
      {
        status: 1,
        tasks: {
          layout: "failed",
          "start-directory": "passed",
        },
        diagnostics: [
          "error: [layout] bad/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected object",
        ],
      },
    ]);
  }),
});
