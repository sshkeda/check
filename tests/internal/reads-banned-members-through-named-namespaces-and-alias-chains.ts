import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const SYNC_FILE_ACCESS =
  "sshkeda(no-sync-file-access): readFileSync reaches the file system synchronously";
const UNNAMED_RECOVERY = "sshkeda(no-unnamed-recovery): runSync handles failures it does not name";
const NAMED_UNNAMED_RECOVERY =
  "sshkeda(no-unnamed-recovery): Effect.runSync handles failures it does not name";

const CHECKED_RULES = /sshkeda\((?:no-sync-file-access|no-unnamed-recovery)\)/u;

const RECEIVERS = [
  { receiver: "named-import", importLine: 'import { Effect } from "effect";', name: "Effect" },
  {
    receiver: "renamed-named-import",
    importLine: 'import { Effect as Fx } from "effect";',
    name: "Fx",
  },
  {
    receiver: "default-import",
    importLine: 'import Fx from "../barrels/run-default.ts";',
    name: "Fx",
  },
  { receiver: "namespace-import", importLine: 'import * as Fx from "effect/Effect";', name: "Fx" },
  {
    receiver: "barrel-named-re-export-effect",
    importLine: 'import { Effect } from "../barrels/effect.ts";',
    name: "Effect",
  },
  {
    receiver: "barrel-named-re-export-fs",
    importLine: 'import { Files } from "../barrels/files.ts";',
    name: "Files",
    member: "readFileSync",
  },
  {
    receiver: "named-import-of-a-local-object",
    importLine: 'import { Api } from "../barrels/api.ts";',
    name: "Api",
  },
  {
    receiver: "local-object",
    importLine: "const Local = { runSync: () => 1, readFileSync: () => 2 };",
    name: "Local",
  },
] as const;

const BARRELS = {
  "src/barrels/run-default.ts": 'export * as default from "effect/Effect";\n',
  "src/barrels/files.ts": 'export * as Files from "node:fs";\n',
  "src/barrels/effect.ts": 'export { Effect } from "effect";\n',
  "src/barrels/api.ts": "export const Api = { runSync: () => 1 };\n",
} as const;

const receiverFiles = RECEIVERS.flatMap(({ receiver, importLine, name, ...rest }) => {
  const member = "member" in rest ? rest.member : "runSync";
  return [
    [
      `src/${receiver}/wide-const.ts`,
      `${importLine}\n\nconst KEY = "${member}" as keyof typeof ${name};\nexport const pick = () => ${name}[KEY];\n`,
    ],
    [
      `src/${receiver}/literal.ts`,
      `${importLine}\n\nexport const pick = () => ${name}["${member}"];\n`,
    ],
  ] as const;
});

const aliasChain = (depth: number, start: string) =>
  Array.from({ length: depth }, (_alias, index) =>
    index === 0 ? `  const alias0 = ${start};` : `  const alias${index} = alias${index - 1};`,
  ).join("\n");

const indexedThroughAliases = (functions: number, depth: number) =>
  Array.from(
    { length: functions },
    (_function, index) =>
      `export const lookup${index} = (input: readonly number[], index: number) => {\n${aliasChain(depth, "input")}\n  return alias${depth - 1}[index];\n};\n`,
  ).join("\n");

const FILES_IMPORT = 'import * as Files from "node:fs";\n\nconst KEY = "readFileSync" as string;\n';

const readThroughAliases = (functions: number, depth: number) =>
  [
    FILES_IMPORT,
    ...Array.from(
      { length: functions },
      (_function, index) =>
        `export const read${index} = () => {\n${aliasChain(depth, "Files")}\n  return alias${depth - 1}[KEY];\n};\n`,
    ),
  ].join("\n");

const FEW_FUNCTIONS = 3;
const MIDDLE_DEPTH = 4;
const DEEPEST = 8;
const DEPTHS = [1, MIDDLE_DEPTH, DEEPEST] as const;

const aliasFiles = [
  ...DEPTHS.flatMap((depth): (readonly [string, string])[] => [
    [`src/aliases/depth-${depth}-without-import.ts`, indexedThroughAliases(FEW_FUNCTIONS, depth)],
    [`src/aliases/depth-${depth}-with-import.ts`, readThroughAliases(FEW_FUNCTIONS, depth)],
  ]),
  [
    "src/aliases/import-never-reached.ts",
    `import * as Files from "node:fs";\n\nexport const unused = Files;\n\n${indexedThroughAliases(FEW_FUNCTIONS, MIDDLE_DEPTH)}`,
  ],
  [
    "src/aliases/one-alias-name-two-sources.ts",
    `${FILES_IMPORT}\nexport const read = () => {\n  const alias0 = Files;\n  return alias0[KEY];\n};\n\nexport const lookup = (input: readonly number[], index: number) => {\n  const alias0 = input;\n  return alias0[index];\n};\n`,
  ],
] as const;

const SWITCH_FILE = `import * as Files from "node:fs";

export const getReader = (pick: number) => {
  switch (pick) {
    case 1:
      const name = "readFileSync" as keyof typeof Files;
    default:
      if (pick === 1) return Files[name!];
      return undefined;
  }
};
`;

const REPORTS = [
  {
    at: "src/barrel-named-re-export-effect/literal.ts:3:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 and 5.0",
  },
  {
    at: "src/barrel-named-re-export-effect/wide-const.ts:4:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 and 5.0",
  },
  {
    at: "src/barrel-named-re-export-fs/literal.ts:3:27",
    line: SYNC_FILE_ACCESS,
    by: "4.5.2 and 5.0",
  },
  {
    at: "src/barrel-named-re-export-fs/wide-const.ts:4:27",
    line: SYNC_FILE_ACCESS,
    by: "4.5.2 and 5.0",
  },
  { at: "src/default-import/literal.ts:3:27", line: UNNAMED_RECOVERY, by: "4.5.2 and 5.0" },
  { at: "src/default-import/wide-const.ts:4:27", line: UNNAMED_RECOVERY, by: "4.5.2 and 5.0" },
  {
    at: "src/local-object/literal.ts:3:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 only",
  },
  {
    at: "src/local-object/wide-const.ts:4:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 only",
  },
  {
    at: "src/named-import-of-a-local-object/literal.ts:3:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 only",
  },
  {
    at: "src/named-import-of-a-local-object/wide-const.ts:4:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 only",
  },
  { at: "src/named-import/literal.ts:3:27", line: NAMED_UNNAMED_RECOVERY, by: "4.5.2 and 5.0" },
  { at: "src/named-import/wide-const.ts:4:27", line: UNNAMED_RECOVERY, by: "4.5.2 and 5.0" },
  { at: "src/namespace-import/literal.ts:3:27", line: NAMED_UNNAMED_RECOVERY, by: "4.5.2 and 5.0" },
  { at: "src/namespace-import/wide-const.ts:4:27", line: UNNAMED_RECOVERY, by: "4.5.2 and 5.0" },
  {
    at: "src/renamed-named-import/literal.ts:3:27",
    line: NAMED_UNNAMED_RECOVERY,
    by: "4.5.2 and 5.0",
  },
  {
    at: "src/renamed-named-import/wide-const.ts:4:27",
    line: UNNAMED_RECOVERY,
    by: "4.5.2 and 5.0",
  },
  { at: "src/switch/case-clause-const.ts:8:30", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-1-with-import.ts:7:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-1-with-import.ts:12:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-1-with-import.ts:17:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-4-with-import.ts:10:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-4-with-import.ts:18:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-4-with-import.ts:26:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-8-with-import.ts:14:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-8-with-import.ts:26:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  { at: "src/aliases/depth-8-with-import.ts:38:10", line: SYNC_FILE_ACCESS, by: "4.5.2 and 5.0" },
  {
    at: "src/aliases/one-alias-name-two-sources.ts:7:10",
    line: SYNC_FILE_ACCESS,
    by: "4.5.2 and 5.0",
  },
] as const;

export const readsBannedMembersThroughNamedNamespacesAndAliasChains = Task.make({
  name: "no-sync-file-access and no-unnamed-recovery read a computed member of a named import, a renamed named import or a named re-export that resolves to a module namespace, keep a const of a case clause in scope for the whole switch, and follow chains of 1, 4 and 8 local aliases with and without an import",
  run: Effect.scoped(
    Effect.gen(function* () {
      const project = yield* makeProject(
        { ...STRICT_COMPILER_OPTIONS, target: "ES2024" },
        {
          ...BARRELS,
          ...Object.fromEntries(receiverFiles),
          ...Object.fromEntries(aliasFiles),
          "src/switch/case-clause-const.ts": SWITCH_FILE,
        },
        "lintConfig({})",
        { include: ["src/**/*.ts"] },
      );
      const { diagnostics } = yield* checkOutput({ ...project, selectors: ["oxlint"] });
      const expected = REPORTS.flatMap(({ at, line, by }) =>
        by === "4.5.2 only" ? [] : [`error: [oxlint] ${at}: ${line}`],
      );
      const reported = diagnostics.filter((line) => CHECKED_RULES.test(line));
      expect(reported.toSorted()).toEqual(expected.toSorted());
    }),
  ),
});
