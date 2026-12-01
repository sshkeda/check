import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Option, Path, Record, Schema, Array as Arrays, flow } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { findInferrableAnnotations } from "../../src/lib/tasks/lib/detect-inferrable-annotations/internal/find-inferrable-annotations.ts";
import { encodeJson } from "../../src/lib/tasks/shared/encode-compact-json.ts";
import { ProjectQueryCachesLive } from "../../src/lib/tasks/shared/provide-project-query-caches.ts";
import { openTypeScriptProjects } from "../../src/lib/tasks/shared/query-the-typescript-project.ts";
import { formattedError, printableError } from "../../src/shared/format-reported-failures.ts";
import { makeProject as makeProjectWith } from "../shared/checked-project.ts";

const {
  LooseCompilerOption,
  optionsTheCompilerLeavesUnset: OPTIONS_TSC_LEAVES_UNSET,
  requiredOptions: REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT,
  strictOptions: STRICT_OPTIONS,
} = RULE_REGISTRY.typescriptConfig;

const makeProject = makeProjectWith.bind(undefined, REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT);

const taggedViolations = Arrays.map(flow(printableError, formattedError));

const STRICT_BY_DEFAULT = "default: `true`, unless `strict` is `false`";

const HELP_ENTRY_FLAG = /^--(?<flag>\w+)(?:, -\S+)?\n/u;

const tscHelpEntries = Effect.gen(function* () {
  const path = yield* Path.Path;
  const help = yield* Task.exec(path.resolve("node_modules/.bin/tsc"), ["--help", "--all"], {
    env: { FORCE_COLOR: "1" },
  });
  return Bun.stripANSI(help).split("\n\n");
});

const flagsOf = (entries: readonly string[]) =>
  entries.flatMap((entry) => HELP_ENTRY_FLAG.exec(entry)?.slice(1) ?? []);

const optionsDefaultingToStrict = tscHelpEntries.pipe(
  Effect.map((entries) => flagsOf(entries.filter((entry) => entry.includes(STRICT_BY_DEFAULT)))),
);

export const readsEveryFlagFromTscHelp = Task.make({
  name: "the tsc --help --all reader reads coloured output and flags that have a short form",
  run: Effect.gen(function* () {
    const flags = yield* Effect.map(tscHelpEntries, flagsOf);
    expect(
      ["build", "project", "strictNullChecks", "noCheck"].filter((flag) => !flags.includes(flag)),
    ).toEqual([]);
  }),
});

export const checksExactlyTheOptionsTscDefaultsFromStrict = Task.make({
  name: "the strict options check judges are strict and exactly the options tsc --help --all defaults from strict",
  run: Effect.gen(function* () {
    expect(["strict", ...(yield* optionsDefaultingToStrict)].toSorted()).toEqual(
      [...STRICT_OPTIONS].toSorted(),
    );
  }),
});

const REQUIRED_OPTIONS = [
  ...STRICT_OPTIONS,
  ...Record.keys(REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT),
];

export const looseCompilerOptionNamesOnlyARequiredOption = Task.make({
  name: "LooseCompilerOption decodes an option check requires and refuses any other option",
  run: Effect.sync(() => {
    const decoded = Schema.decodeUnknownOption(LooseCompilerOption.fields.option);
    expect(REQUIRED_OPTIONS.map((option) => Option.isSome(decoded(option)))).toEqual(
      REQUIRED_OPTIONS.map(() => true),
    );
    expect(Option.isNone(decoded("noErrorTruncation"))).toBe(true);
  }),
});

export const judgesUnsetOptionsOutsideStrictByTheirTscDefault = Task.make({
  name: "every option check requires outside strict defaults to false in tsc --help --all, so an unset one resolves to false",
  run: Effect.gen(function* () {
    const entries = yield* tscHelpEntries;
    const optionsThatDefaultToFalse = Record.keys(REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT).filter(
      (option) => !OPTIONS_TSC_LEAVES_UNSET.has(option),
    );
    expect(
      optionsThatDefaultToFalse.map((option) =>
        entries.some(
          (entry) => entry.startsWith(`--${option}\n`) && entry.endsWith("default: false"),
        ),
      ),
    ).toEqual(optionsThatDefaultToFalse.map(() => true));
  }),
});

export const strictKeepsUndefinedOutOfInferrableAnnotations = Task.make({
  name: "only under strict does inferrable-annotations see that an annotation hides undefined, which is why check requires strict",
  run: Effect.gen(function* () {
    const annotationHidingUndefined =
      'const lookup = (key: string) => (key === "a" ? "found" : undefined);\nexport const shout = (key: string) => {\n  const found: string = lookup(key);\n  return found.toUpperCase();\n};\n';
    const violationsUnder = (strict: boolean) =>
      Effect.gen(function* () {
        const { tsconfigFile } = yield* makeProject({
          "tsconfig.json": yield* encodeJson({
            compilerOptions: { strict, types: [] },
            files: ["main.ts"],
          }),
          "main.ts": annotationHidingUndefined,
        });
        return yield* findInferrableAnnotations(
          tsconfigFile,
          openTypeScriptProjects(tsconfigFile),
        ).pipe(
          Effect.map(() => new Array<string>()),
          Effect.catchTag("InferrableTypeAnnotations", (found) =>
            Effect.succeed(taggedViolations(found.violations)),
          ),
        );
      });
    expect(yield* violationsUnder(true)).toEqual([]);
    expect((yield* violationsUnder(false)).join("\n")).toContain(
      "main.ts:3:16: error InferrableTypeAnnotation: found has a type annotation TypeScript can infer",
    );
  }).pipe(Effect.scoped, Effect.provide(ProjectQueryCachesLive)),
});

export const controlFlowChecksRequireExplicitFalse = Task.make({
  name: "the compiler configuration metadata requires false for unreachable code and unused labels",
  run: Effect.sync(() => {
    const { allowUnreachableCode, allowUnusedLabels } = REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT;
    expect([allowUnreachableCode, allowUnusedLabels]).toEqual([false, false]);
  }),
});
