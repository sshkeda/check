import { Effect } from "effect";
import type { Schema } from "effect";

import { FORMAT_CONFIG_TEXT, makeProject, theCheckCommand } from "./checked-project.ts";
import { runTaskFile, taskStatesOfRun } from "./run-task-files.ts";

export const STRICT_COMPILER_OPTIONS = {
  allowImportingTsExtensions: true,
  noUncheckedIndexedAccess: true,
  exactOptionalPropertyTypes: true,
  noImplicitReturns: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  noPropertyAccessFromIndexSignature: true,
  noImplicitOverride: true,
  noFallthroughCasesInSwitch: true,
  allowUnreachableCode: false,
  allowUnusedLabels: false,
  noCheck: false,
} as const;

export const isOxlintRuleDiagnostic = (line: string) =>
  /^(?:error|warning): \[oxlint\] [^:\n]+(?::\d+(?::\d+)?)?: [\w-]+\([^)]+\): /u.test(line);

export const OXLINT_PASSED = {
  status: 0,
  tasks: {
    "lint-config": "passed",
    oxlint: "passed",
    "start-directory": "passed",
    "typescript-config": "passed",
  },
  diagnostics: [],
} as const;

export const FULL_CHECK_PASSED = {
  status: 0,
  tasks: {
    "bun-fmt": "passed",
    check: "passed",
    "checker-queries": "passed",
    directives: "passed",
    "duplicate-functions": "passed",
    "effect-tsgo": "passed",
    "file-types": "passed",
    "format-inputs": "passed",
    "formatter-files": "passed",
    formatting: "passed",
    layout: "passed",
    "lint-config": "passed",
    "linted-files-type-checked": "passed",
    oxlint: "passed",
    "start-directory": "passed",
    "type-check": "passed",
    "typed-checks": "passed",
    "typescript-config": "passed",
  },
  diagnostics: [],
} as const;

const DIAGNOSTIC_BLOCK = /^(?:error|warning): [^\r\n]+(?:\r?\n {2}[^\r\n]*)*/gmu;
const OUTPUT_POINTER = /^error: \[[^\]]+\] its output is in /u;
const BUN_VERSION_FOOTER = /^(?<prefix>error: \[bun-fmt\] Bun v)\S+ \([^\r\n]+\)$/mu;
const DIAGNOSTIC_TASK = /^(?:error|warning): \[(?<task>[^\]]+)\]/u;

const diagnosticTask = (block: string) => DIAGNOSTIC_TASK.exec(block)?.groups?.["task"] ?? "";

export const checkOutputWithTranscript = (
  fixture: {
    readonly selectors?: readonly string[];
    readonly environment?: Readonly<Record<string, string>>;
    readonly groupDiagnosticsByTask?: boolean;
    readonly paths?: readonly (readonly [path: string, replacement: string])[];
  } & (
    | {
        readonly directory: string;
        readonly taskStateDirectory: string;
        readonly command?: string;
      }
    | { readonly files: Readonly<Record<string, Schema.Json>> }
  ),
) =>
  Effect.gen(function* () {
    const project =
      "directory" in fixture
        ? { directory: fixture.directory, taskStateDirectory: fixture.taskStateDirectory }
        : yield* makeProject(
            { target: "ES2024", ...STRICT_COMPILER_OPTIONS },
            {
              ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
              "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
              ...fixture.files,
            },
            undefined,
            { exclude: ["node_modules", "oxlint.config.ts", "oxfmt.config.ts"] },
          );
    const { directory, taskStateDirectory } = project;
    const command =
      ("directory" in fixture ? fixture.command : undefined) ?? (yield* theCheckCommand);
    const { printed, status } = yield* runTaskFile(command, {
      cwd: directory,
      taskStateDirectory,
      arguments: fixture.selectors ?? [],
      env: fixture.environment ?? {},
    }).pipe(
      Effect.map((output) => ({ printed: output, status: 0 })),
      Effect.catchTag("CommandFailed", ({ code, standardOutput, standardError }) =>
        Effect.succeed({ printed: standardOutput + standardError, status: code }),
      ),
    );

    const tasks = new Map<string, string>();
    for (const { task, state } of yield* taskStatesOfRun(printed)) {
      tasks.set(task ?? "<no task name>", state ?? "<no state>");
    }
    const blocks = [...printed.matchAll(DIAGNOSTIC_BLOCK)].map(([block]) => block);
    const orderedBlocks =
      fixture.groupDiagnosticsByTask === true
        ? blocks.toSorted((first, second) =>
            diagnosticTask(first).localeCompare(diagnosticTask(second)),
          )
        : blocks;
    const paths = [
      ...(fixture.paths ?? []),
      [directory, "<project>"],
      [taskStateDirectory, "<state>"],
    ] as const;
    const diagnostics: readonly string[] = orderedBlocks.flatMap((block) => {
      if (OUTPUT_POINTER.test(block)) {
        return [];
      }
      const normalized = {
        text: block.replace(BUN_VERSION_FOOTER, "$<prefix><version> (<platform>)"),
      };
      for (const [path, replacement] of paths) {
        normalized.text = normalized.text.replaceAll(path, replacement);
      }
      return normalized.text.split(/\r?\n/u);
    });
    return { status, tasks: Object.fromEntries(tasks), diagnostics, printed };
  }).pipe(Effect.scoped);

export const checkOutput = (fixture: Parameters<typeof checkOutputWithTranscript>[0]) =>
  checkOutputWithTranscript(fixture).pipe(
    Effect.map(({ status, tasks, diagnostics }) => ({ status, tasks, diagnostics })),
  );
