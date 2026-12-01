import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  linkNodeModulesWithCheck,
  writtenFiles,
} from "../shared/checked-project.ts";

const COMPILER_OPTIONS = {
  strict: true,
  module: "Preserve",
  moduleResolution: "Bundler",
  target: "ES2024",
  noEmit: true,
  skipLibCheck: false,
  types: ["bun"],
  ...STRICT_COMPILER_OPTIONS,
} as const;

const CONFIG_FILES = ["oxlint.config.ts", "oxfmt.config.ts"] as const;

const SELECTORS = ["oxlint", "linted-files-type-checked", "directives"] as const;

const OUTSIDE_THE_REPOSITORY = "<outside>";

const EXITS = "export const stop = () => process.exit(1);\n";

const EXITS_THE_PROCESS = '{ permissions: ["exitsTheProcess"] }';

const BOTH_PATHS = ["src/allowed.ts", "src/real.ts"] as const;

const ONLY_THE_LINK = ["src/allowed.ts"] as const;

const ONLY_THE_TARGET = ["src/real.ts"] as const;

const NO_PATH = [] as const;

const grantsOn = (granted: Readonly<Record<string, string>>) => {
  const entries = Object.entries(granted);
  return entries.length === 0
    ? "{}"
    : `{ ${entries.map(([file, grant]) => `"${file}": ${grant}`).join(", ")} }`;
};

const packageFiles = (
  directory: string,
  name: string,
  grants: Readonly<Record<string, string>>,
  compiled: readonly string[],
) => ({
  [`${directory}package.json`]: { name, type: "module" },
  [`${directory}tsconfig.json`]: {
    compilerOptions: COMPILER_OPTIONS,
    files: [...compiled, ...CONFIG_FILES],
  },
  [`${directory}oxlint.config.ts`]: lintConfigSource(grantsOn(grants)),
  [`${directory}oxfmt.config.ts`]: FORMAT_CONFIG_TEXT,
});

const outputOf = (fixture: {
  readonly files: Readonly<Record<string, Schema.Json>>;
  readonly links: readonly (readonly [link: string, target: string])[];
  readonly outside?: Readonly<Record<string, string>>;
  readonly ignored?: string;
  readonly isTracked?: boolean;
}) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const root = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    const outside = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* linkNodeModulesWithCheck(root);
    yield* writtenFiles(root, {
      ...CHECK_PACKAGE_TYPE_FILES,
      ".gitignore": `node_modules\n${fixture.ignored ?? ""}`,
      ...fixture.files,
    });
    yield* writtenFiles(outside, fixture.outside ?? {});
    for (const [link, target] of fixture.links) {
      yield* fileSystem.makeDirectory(path.dirname(path.join(root, link)), { recursive: true });
      yield* fileSystem.symlink(
        target.replace(OUTSIDE_THE_REPOSITORY, outside),
        path.join(root, link),
      );
    }
    yield* Task.exec("git", ["init", "--quiet"], { cwd: root });
    if (fixture.isTracked ?? true) {
      yield* Task.exec("git", ["add", "--all"], { cwd: root });
    }
    return yield* checkOutput({
      directory: root,
      taskStateDirectory: yield* fileSystem.makeTempDirectoryScoped(),
      selectors: SELECTORS,
      groupDiagnosticsByTask: true,
      paths: [[outside, OUTSIDE_THE_REPOSITORY]],
    });
  }).pipe(Effect.scoped);

const linkInTheSamePackage = (compiled: readonly string[], granted: readonly string[]) =>
  outputOf({
    files: {
      ...packageFiles(
        "",
        "checked",
        Object.fromEntries(granted.map((file) => [file, EXITS_THE_PROCESS])),
        compiled,
      ),
      "src/real.ts": EXITS,
    },
    links: [["src/allowed.ts", "real.ts"]],
  });

const linkIntoAChildPackage = (fixture: {
  readonly parentGrants: Readonly<Record<string, string>>;
  readonly childGrants: Readonly<Record<string, string>>;
  readonly isCompiled: boolean;
}) =>
  outputOf({
    files: {
      ...packageFiles(
        "",
        "checked",
        fixture.parentGrants,
        fixture.isCompiled ? ["src/allowed.ts"] : [],
      ),
      ...packageFiles(
        "child/",
        "child",
        fixture.childGrants,
        fixture.isCompiled ? ["src/real.ts"] : [],
      ),
      "child/src/real.ts": EXITS,
    },
    links: [["src/allowed.ts", "../child/src/real.ts"]],
  });

const TASKS = {
  "check.ts": "failed",
  directives: "passed",
  "lint-config": "passed",
  "linted-files-type-checked": "passed",
  oxlint: "failed",
  "start-directory": "passed",
  "typescript-config": "passed",
} as const;

const OUTSIDE_EVERY_PROGRAM = { ...TASKS, "linted-files-type-checked": "failed" } as const;

const OXLINT_EXITED = "error: [oxlint] ToolExited: oxlint exited with code 1";

const OXLINT_EXITED_IN_THE_CHILD = "error: [oxlint] child: ToolExited: oxlint exited with code 1";

const exitsTheProcessAt = (file: string) =>
  `error: [oxlint] ${file}:1:27: sshkeda(no-process-exit): process.exit exits the process directly`;

const untypedExitAt = (file: string) => [
  `error: [oxlint] ${file}:1:27: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.`,
  `error: [oxlint] ${file}:1:27: typescript(no-unsafe-return): Unsafe return of a value of type error.`,
  `error: [oxlint] ${file}:1:35: typescript(no-unsafe-member-access): Unsafe member access .exit on an \`error\` typed value.`,
];

const outsideTheProgramAt = (file: string, projectFile = "tsconfig.json") =>
  `error: [linted-files-type-checked] ${file}: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of ${projectFile} compiles it`;

export const lintsALinkAndItsTargetWhenBothAreCompiled = Task.make({
  name: "a tracked symbolic link and the file it points to, both compiled and neither granted, each get the file's findings under their own path, as 4.5.2 reports them",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(BOTH_PATHS, NO_PATH)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("src/allowed.ts"),
        exitsTheProcessAt("src/real.ts"),
      ],
    });
  }),
});

export const lintsALinkAndItsTargetWhenOnlyTheLinkIsCompiled = Task.make({
  name: "a tracked symbolic link that the program compiles and the tracked file it points to each get the file's findings, the uncompiled file without types, as 4.5.2 reports them",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_LINK, NO_PATH)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("src/allowed.ts"),
        exitsTheProcessAt("src/real.ts"),
        ...untypedExitAt("src/real.ts"),
      ],
    });
  }),
});

export const lintsALinkAndItsTargetWhenOnlyTheTargetIsCompiled = Task.make({
  name: "a tracked symbolic link to a compiled file gets the file's findings without types, next to the file's own, as 4.5.2 reports them",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_TARGET, NO_PATH)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("src/allowed.ts"),
        ...untypedExitAt("src/allowed.ts"),
        exitsTheProcessAt("src/real.ts"),
      ],
    });
  }),
});

export const aGrantOnACompiledLinkLeavesTheCompiledTargetBanned = Task.make({
  name: "a grant on a tracked symbolic link does not lift a ban on the file it points to when both are compiled, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(BOTH_PATHS, ONLY_THE_LINK)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, exitsTheProcessAt("src/real.ts")],
    });
  }),
});

export const aGrantOnTheOnlyCompiledPathLeavesTheTargetBanned = Task.make({
  name: "a grant on the only compiled path of a file, a tracked symbolic link, does not lift a ban on the file it points to, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_LINK, ONLY_THE_LINK)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("src/real.ts"),
        ...untypedExitAt("src/real.ts"),
      ],
    });
  }),
});

export const aGrantOnAnUncompiledLinkLeavesTheCompiledTargetBanned = Task.make({
  name: "a grant on an uncompiled tracked symbolic link lifts its own ban only, and the compiled file it points to stays banned, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_TARGET, ONLY_THE_LINK)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        ...untypedExitAt("src/allowed.ts"),
        exitsTheProcessAt("src/real.ts"),
      ],
    });
  }),
});

export const aGrantOnACompiledTargetLeavesTheCompiledLinkBanned = Task.make({
  name: "a grant on a file does not lift a ban on a tracked symbolic link to it when both are compiled, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(BOTH_PATHS, ONLY_THE_TARGET)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, exitsTheProcessAt("src/allowed.ts")],
    });
  }),
});

export const aGrantOnAnUncompiledTargetLeavesTheCompiledLinkBanned = Task.make({
  name: "a grant on an uncompiled file lifts its own ban only, and the compiled tracked symbolic link to it stays banned, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_LINK, ONLY_THE_TARGET)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("src/allowed.ts"),
        ...untypedExitAt("src/real.ts"),
      ],
    });
  }),
});

export const aGrantOnTheOnlyCompiledPathLeavesTheLinkBanned = Task.make({
  name: "a grant on the only compiled path of a file does not lift a ban on a tracked symbolic link to it, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_TARGET, ONLY_THE_TARGET)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("src/allowed.ts"),
        ...untypedExitAt("src/allowed.ts"),
      ],
    });
  }),
});

export const grantsOnBothCompiledPathsLiftTheBanOnBoth = Task.make({
  name: "the same grant on a compiled file and on a compiled tracked symbolic link to it lifts the ban on both, and every task passes, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(BOTH_PATHS, BOTH_PATHS)).toEqual({
      status: 0,
      tasks: { ...TASKS, "check.ts": "passed", oxlint: "passed" },
      diagnostics: [],
    });
  }),
});

export const grantsOnBothPathsLeaveTheUncompiledTargetUntyped = Task.make({
  name: "the same grant on a file and on a tracked symbolic link to it lifts the ban on both, and the file, compiled only through the link, still gets its findings without types, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_LINK, BOTH_PATHS)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, ...untypedExitAt("src/real.ts")],
    });
  }),
});

export const grantsOnBothPathsLeaveTheUncompiledLinkUntyped = Task.make({
  name: "the same grant on a compiled file and on an uncompiled tracked symbolic link to it lifts the ban on both, and the link still gets the file's findings without types, as in 4.5.2",
  run: Effect.gen(function* () {
    expect(yield* linkInTheSamePackage(ONLY_THE_TARGET, BOTH_PATHS)).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, ...untypedExitAt("src/allowed.ts")],
    });
  }),
});

export const aChildGrantLeavesTheParentLinkBanned = Task.make({
  name: "a grant in a named child package on its file does not lift a ban on a parent package's compiled symbolic link to that file, which the parent lints under its own path, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* linkIntoAChildPackage({
      parentGrants: {},
      childGrants: { "src/real.ts": EXITS_THE_PROCESS },
      isCompiled: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, exitsTheProcessAt("src/allowed.ts")],
    });
  }),
});

export const aParentGrantLeavesTheChildFileBanned = Task.make({
  name: "a grant in a parent package on its symbolic link into a named child package does not lift the ban on the child's file, which the child lints under its own grants, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* linkIntoAChildPackage({
      parentGrants: { "src/allowed.ts": EXITS_THE_PROCESS },
      childGrants: {},
      isCompiled: true,
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED_IN_THE_CHILD, exitsTheProcessAt("child/src/real.ts")],
    });
  }),
});

export const lintsAnUncompiledLinkIntoAChildInBothPackages = Task.make({
  name: "an uncompiled tracked symbolic link from a parent package into a named child package and the child's uncompiled file are each linted and reported outside the program in their own package's run, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* linkIntoAChildPackage({
      parentGrants: {},
      childGrants: {},
      isCompiled: false,
    });
    expect(output).toEqual({
      status: 1,
      tasks: OUTSIDE_EVERY_PROGRAM,
      diagnostics: [
        outsideTheProgramAt("src/allowed.ts"),
        outsideTheProgramAt("child/src/real.ts", "child/tsconfig.json"),
        OXLINT_EXITED,
        exitsTheProcessAt("src/allowed.ts"),
        ...untypedExitAt("src/allowed.ts"),
        OXLINT_EXITED_IN_THE_CHILD,
        exitsTheProcessAt("child/src/real.ts"),
        ...untypedExitAt("child/src/real.ts"),
      ],
    });
  }),
});

export const keepsTheTypesOfEachCompiledPath = Task.make({
  name: "two compiled symbolic links in two directories to one file whose relative import resolves to different types there are each linted with their own types, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: {
        ...packageFiles("", "checked", {}, ["src/a/use.ts", "src/b/use.ts"]),
        "src/real.ts":
          'import { LABEL } from "./dependency.ts";\n\nexport const upper = () => LABEL.toUpperCase();\n',
        "src/a/dependency.ts": 'export const LABEL = "label";\n',
        "src/b/dependency.ts": "export const LABEL: any = 1;\n",
      },
      links: [
        ["src/a/use.ts", "../real.ts"],
        ["src/b/use.ts", "../real.ts"],
      ],
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        "error: [oxlint] src/b/dependency.ts:1:21: typescript(no-explicit-any): Unexpected `any`. Specify a different type.",
        "error: [oxlint] src/b/use.ts:3:28: typescript(no-unsafe-call): Unsafe call of a(n) `any` typed value.",
        "error: [oxlint] src/b/use.ts:3:28: typescript(no-unsafe-return): Unsafe return of a value of type `any`.",
        "error: [oxlint] src/b/use.ts:3:34: typescript(no-unsafe-member-access): Unsafe member access .toUpperCase on an `any` value.",
        "error: [oxlint] src/real.ts:3:28: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
        "error: [oxlint] src/real.ts:3:28: typescript(no-unsafe-return): Unsafe return of a value of type error.",
        "error: [oxlint] src/real.ts:3:34: typescript(no-unsafe-member-access): Unsafe member access .toUpperCase on an `error` typed value.",
      ],
    });
  }),
});

export const appliesTheServiceGrantOfEachPath = Task.make({
  name: "a file and a compiled symbolic link to it are each linted under their own service grant, even when the two lists join to the same text, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: {
        ...packageFiles(
          "",
          "checked",
          {
            "src/allowed.ts": '{ declaresServices: ["Alpha", "Beta"] }',
            "src/real.ts": '{ declaresServices: ["Alpha,Beta"] }',
          },
          ["src/allowed.ts"],
        ),
        "src/real.ts":
          'import { Context } from "effect";\n\nexport const Alpha = Context.Service<number>("Alpha");\nexport const Beta = Context.Service<number>("Beta");\n',
      },
      links: [["src/allowed.ts", "real.ts"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        "error: [oxlint] src/real.ts:1:1: sshkeda(no-unused-service-grants): granted service Alpha,Beta is not declared here",
        "error: [oxlint] src/real.ts:3:22: sshkeda(no-service-declarations): Context.Service declares unlisted service Alpha",
        "error: [oxlint] src/real.ts:4:21: sshkeda(no-service-declarations): Context.Service declares unlisted service Beta",
      ],
    });
  }),
});

export const reportsADisableDirectiveAtEachPath = Task.make({
  name: "a disable directive in a compiled file is reported at the file and at a tracked symbolic link to it, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: {
        ...packageFiles("", "checked", {}, ["src/real.ts"]),
        "src/real.ts": "// oxlint-disable-next-line no-console\nexport const MAIN = 1;\n",
      },
      links: [["src/alias.ts", "real.ts"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: { ...TASKS, directives: "failed", oxlint: "passed" },
      diagnostics: [
        "error: [directives] src/alias.ts:1: DisableDirective: has disable directive oxlint-disable-next-line no-console",
        "error: [directives] src/real.ts:1: DisableDirective: has disable directive oxlint-disable-next-line no-console",
      ],
    });
  }),
});

export const lintsACompiledLinkOutsideTheRepository = Task.make({
  name: "a compiled tracked symbolic link to a file outside the repository is linted under the link's path, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: packageFiles("", "checked", {}, ["src/outside.ts"]),
      outside: { "shared.ts": EXITS },
      links: [["src/outside.ts", `${OUTSIDE_THE_REPOSITORY}/shared.ts`]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, exitsTheProcessAt("src/outside.ts")],
    });
  }),
});

export const lintsEachLinkToOneFileOutsideTheRepository = Task.make({
  name: "two uncompiled tracked symbolic links to one file outside the repository are each linted and reported outside the program under their own path, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: packageFiles("", "checked", {}, []),
      outside: { "shared.ts": EXITS },
      links: [
        ["src/first.ts", `${OUTSIDE_THE_REPOSITORY}/shared.ts`],
        ["src/second.ts", `${OUTSIDE_THE_REPOSITORY}/shared.ts`],
      ],
    });
    expect(output).toEqual({
      status: 1,
      tasks: OUTSIDE_EVERY_PROGRAM,
      diagnostics: [
        outsideTheProgramAt("src/first.ts"),
        outsideTheProgramAt("src/second.ts"),
        OXLINT_EXITED,
        exitsTheProcessAt("src/first.ts"),
        ...untypedExitAt("src/first.ts"),
        exitsTheProcessAt("src/second.ts"),
        ...untypedExitAt("src/second.ts"),
      ],
    });
  }),
});

export const skipsALinkWhoseTargetIsGone = Task.make({
  name: "a tracked symbolic link whose target is gone is not linted, and the compiled file next to it is, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: { ...packageFiles("", "checked", {}, ["src/real.ts"]), "src/real.ts": EXITS },
      links: [["src/gone.ts", "missing.ts"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [OXLINT_EXITED, exitsTheProcessAt("src/real.ts")],
    });
  }),
});

export const failsOnALinkLoop = Task.make({
  name: "a tracked symbolic link to itself, a loop, stops the lint and project config reads with its path, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: { ...packageFiles("", "checked", {}, ["src/real.ts"]), "src/real.ts": EXITS },
      links: [["src/self.ts", "self.ts"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        ...TASKS,
        directives: "failed",
        "lint-config": "failed",
        "linted-files-type-checked": "failed",
        "typescript-config": "failed",
      },
      diagnostics: [
        "error: [lint-config] PlatformError: BadResource: FileSystem.access (<project>/src/self.ts)",
        "error: [typescript-config] PlatformError: BadResource: FileSystem.access (<project>/src/self.ts)",
      ],
    });
  }),
});

export const lintsAFileAndItsPathThroughALinkedDirectory = Task.make({
  name: "a tracked file and its path through a tracked symbolic link to its directory, which the program compiles, are each linted, the tracked path without types, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: { ...packageFiles("", "checked", {}, ["src/linked/real.ts"]), "lib/real.ts": EXITS },
      links: [["src/linked", "../lib"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        exitsTheProcessAt("lib/real.ts"),
        ...untypedExitAt("lib/real.ts"),
        exitsTheProcessAt("src/linked/real.ts"),
      ],
    });
  }),
});

const rootImportingAChildFile = (fixture: {
  readonly request: string;
  readonly ignored: string;
  readonly links: readonly (readonly [link: string, target: string])[];
}) =>
  outputOf({
    files: {
      ...packageFiles("", "checked", {}, ["src/root.ts"]),
      ...packageFiles("child/", "child", {}, ["src/own.ts"]),
      "src/root.ts": `import { stop } from "${fixture.request}";\n\nexport const start = () => stop();\n`,
      "child/src/own.ts": 'export const OWN = "own";\n',
      "child/src/private.ts": EXITS,
    },
    links: fixture.links,
    ignored: fixture.ignored,
    isTracked: false,
  });

export const lintsAnIgnoredChildFileThroughALinkedDirectoryInTheChild = Task.make({
  name: "an ignored file of a nested package that the root imports through a symbolic link to the package's directory is linted in that package's run and reported outside its program, where 4.5.2 linted it in the root's run, and the root lints the path it compiles through the link, as 4.5.2 does",
  run: Effect.gen(function* () {
    const output = yield* rootImportingAChildFile({
      request: "./via/private.ts",
      ignored: "child/src/private.ts\n",
      links: [["src/via", "../child/src"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: OUTSIDE_EVERY_PROGRAM,
      diagnostics: [
        outsideTheProgramAt("child/src/private.ts", "child/tsconfig.json"),
        OXLINT_EXITED,
        exitsTheProcessAt("src/via/private.ts"),
        ...untypedExitAt("src/via/private.ts"),
        OXLINT_EXITED_IN_THE_CHILD,
        exitsTheProcessAt("child/src/private.ts"),
        ...untypedExitAt("child/src/private.ts"),
      ],
    });
  }),
});

export const lintsAFileOfAnIgnoredChildPackageInTheRoot = Task.make({
  name: "a file of an ignored nested package, which has no run of its own, that the root imports is linted in the root's run and reported outside its program, as in 4.5.2",
  run: Effect.gen(function* () {
    const output = yield* rootImportingAChildFile({
      request: "../child/src/private.ts",
      ignored: "child/\n",
      links: [],
    });
    expect(output).toEqual({
      status: 1,
      tasks: OUTSIDE_EVERY_PROGRAM,
      diagnostics: [
        outsideTheProgramAt("child/src/private.ts"),
        OXLINT_EXITED,
        exitsTheProcessAt("child/src/private.ts"),
        ...untypedExitAt("child/src/private.ts"),
      ],
    });
  }),
});

const referencedProjectFiles = (directory: string, label: string) => ({
  [`${directory}tsconfig.json`]: {
    extends: "../tsconfig.json",
    compilerOptions: {
      composite: true,
      noEmit: false,
      emitDeclarationOnly: true,
      outDir: `../.${directory.replace("/", "")}-declarations`,
    },
    files: ["linked.ts", "dependency.ts"],
  },
  [`${directory}dependency.ts`]: label,
});

export const ownsEachListedPathAgainstItsTypedEvidence = Task.make({
  name: "two projects a root references each compile a symbolic link to a child package's file, whose relative import resolves to different types in each, and each listed path is linted in its own package's run under its own grant and with its own project's types, as 4.5.2 prints it",
  run: Effect.gen(function* () {
    const output = yield* outputOf({
      files: {
        ...packageFiles("", "checked", { "a/linked.ts": EXITS_THE_PROCESS }, []),
        "tsconfig.json": {
          compilerOptions: COMPILER_OPTIONS,
          files: CONFIG_FILES,
          references: [{ path: "./a" }, { path: "./b" }],
        },
        ...referencedProjectFiles("a/", 'export const LABEL = "label";\n'),
        ...referencedProjectFiles("b/", "export const LABEL: any = 1;\n"),
        ...packageFiles("child/", "child", {}, ["src/real.ts", "src/dependency.ts"]),
        "child/src/real.ts":
          'import { LABEL } from "./dependency.ts";\n\nexport const stop = () => process.exit(LABEL.length);\n',
        "child/src/dependency.ts": 'export const LABEL = "label";\n',
      },
      links: [
        ["a/linked.ts", "../child/src/real.ts"],
        ["b/linked.ts", "../child/src/real.ts"],
      ],
      ignored: ".a-declarations\n.b-declarations\n",
    });
    expect(output).toEqual({
      status: 1,
      tasks: TASKS,
      diagnostics: [
        OXLINT_EXITED,
        "error: [oxlint] b/dependency.ts:1:21: typescript(no-explicit-any): Unexpected `any`. Specify a different type.",
        "error: [oxlint] b/linked.ts:3:27: sshkeda(no-process-exit): process.exit exits the process directly",
        "error: [oxlint] b/linked.ts:3:40: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type string | number | null | undefined.",
        "error: [oxlint] b/linked.ts:3:46: typescript(no-unsafe-member-access): Unsafe member access .length on an `any` value.",
        OXLINT_EXITED_IN_THE_CHILD,
        "error: [oxlint] child/src/real.ts:3:27: sshkeda(no-process-exit): process.exit exits the process directly",
      ],
    });
  }),
});
