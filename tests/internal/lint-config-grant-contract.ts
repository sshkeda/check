import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Schema } from "effect";

import { lintConfig } from "../../src/index.ts";
import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { recordedGrantsOf } from "../../src/shared/record-and-grant-permissions-by-path.ts";
import { STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { encodeFixtureJson, makeProject } from "../shared/checked-project.ts";
import {
  GENERATED_GRANT_REFUSALS,
  MALFORMED_GRANT_DIAGNOSTICS,
  MALFORMED_GRANTS,
} from "../shared/malformed-grant-cases.ts";

export const literalLintConfigGrantRecords = Task.make({
  name: "the parsed lint config supplies exact grant and boundary records",
  run: Effect.gen(function* () {
    const { directory } = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      { "main.ts": "export const MAIN = 1;\n" },
      'lintConfig({ "main.ts": { permissions: ["usesSqlDatabases"], declaresServices: ["Store"] }, src: { cannotImport: ["main.ts"] }, "port.ts": { permissions: ["usesSqlDatabases", "trustsUnverifiedTypes"] } })',
    );
    const project = yield* ProjectModel;
    const { grants } = yield* project.lintConfigIn(directory);
    expect(grants).toEqual([
      {
        path: "main.ts",
        permissions: ["usesSqlDatabases"],
        declaresServices: ["Store"],
        cannotImport: [],
      },
      { path: "src", permissions: [], declaresServices: [], cannotImport: ["main.ts"] },
      {
        path: "port.ts",
        permissions: ["usesSqlDatabases", "trustsUnverifiedTypes"],
        declaresServices: [],
        cannotImport: [],
      },
    ]);
  }).pipe(Effect.scoped, Effect.provide(ProjectModelLive)),
});

export const publicLintConfigValidatesLiteralPaths = Task.make({
  name: "the public lint config accepts route segments and rejects globs",
  run: Effect.sync(() => {
    expect(() => lintConfig({ "src/*.ts": { permissions: ["usesSqlDatabases"] } })).toThrow(
      /^oxlint\.config\.ts: error MalformedGrant: "src\/\*\.ts": is a glob$/u,
    );
    expect(() =>
      lintConfig({
        "app/blog/[slug]/[[...rest]]/page.tsx": { permissions: ["writesToTheTerminal"] },
      }),
    ).not.toThrow();
    expect(() =>
      lintConfig({ "app/[a-z]*.tsx": { permissions: ["writesToTheTerminal"] } }),
    ).toThrow(/MalformedGrant: "app\/\[a-z\]\*\.tsx": is a glob/u);
  }),
});

export const publicLintConfigIgnoresNodeModules = Task.make({
  name: "the public lint config ignores node_modules for direct Oxlint runs",
  run: Effect.sync(() => {
    expect(lintConfig({}).ignorePatterns).toContain("**/node_modules/**");
  }),
});

export const generatedGrantRecords = Task.make({
  name: "the grant decoder records generated and unverified-type permission names",
  run: Effect.sync(() => {
    expect(
      recordedGrantsOf({ "docs/output.md": { permissions: ["isGeneratedByATool"] } }),
    ).toMatchObject({
      grants: [{ path: "docs/output.md", permissions: ["isGeneratedByATool"] }],
    });
    expect(
      recordedGrantsOf({
        "port.ts": { permissions: ["usesSqlDatabases", "trustsUnverifiedTypes"] },
        "output.ts": { permissions: ["isGeneratedByATool"] },
      }),
    ).toMatchObject({
      grants: [
        { path: "port.ts", permissions: ["usesSqlDatabases", "trustsUnverifiedTypes"] },
        { path: "output.ts", permissions: ["isGeneratedByATool"] },
      ],
    });
  }),
});

export const grantDecoderReportsMalformedValues = Task.make({
  name: "the grant decoder reports field errors when called with values the CLI's literal grammar refuses",
  run: Effect.sync(() => {
    const inputs = [
      { "a.ts": { permissions: [1] } },
      { "a.ts": { permissions: ["usesSqlDatabases"], reason: "queries the cache" } },
      { "a.ts": ["sql"] },
      { src: { cannotImport: ["lib", "lib", 1] } },
      { src: { cannotImport: "lib" } },
    ];
    expect(
      inputs.map((input) => recordedGrantsOf(input).violations?.map(({ message }) => message)),
    ).toEqual([
      ['"a.ts".permissions[0]: is not a permission name'],
      ['"a.ts".reason: is not one of the grant keys permissions, declaresServices, cannotImport'],
      ['"a.ts": Expected object, got ["sql"]'],
      ['"src".cannotImport[2]: Expected string, got 1', '"src".cannotImport: lists "lib" twice'],
      ['"src".cannotImport: Expected array, got "lib"'],
    ]);
  }),
});

const LITERAL_ONLY_RUNTIME_DIAGNOSTICS = new Map<string, readonly string[]>([
  ["array-grant", ['"a.ts": Expected object, got ["sql"]']],
  [
    "invalid-and-duplicate-boundaries",
    ['"src".cannotImport[2]: Expected string, got 1', '"src".cannotImport: lists "lib" twice'],
  ],
  ["numeric-permission", ['"a.ts".permissions[0]: is not a permission name']],
  ["scalar-boundary", ['"src".cannotImport: Expected array, got "lib"']],
  [
    "unknown-key",
    ['"a.ts".reason: is not one of the grant keys permissions, declaresServices, cannotImport'],
  ],
]);

export const publicLintConfigThrowsForMalformedGrants = Task.make({
  name: "loading the public lintConfig call throws the complete malformed-grant report for every input",
  run: Effect.gen(function* () {
    const cases = Object.entries(MALFORMED_GRANTS);
    const entries = yield* Effect.forEach(cases, ([name, argument]) =>
      encodeFixtureJson(name).pipe(Effect.map((key) => `  ${key}: () => lintConfig(${argument}),`)),
    );
    const { directory } = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      "run.ts": `import { lintConfig } from "@sshkeda/check";
const cases = {
${entries.join("\n")}
};
const failures = Object.entries(cases).map(([name, load]) => {
  try {
    load();
    return [name, null];
  } catch (failure) {
    return [name, { tag: failure._tag, messages: failure.message.split("\\n").sort() }];
  }
});
console.log(JSON.stringify(Object.fromEntries(failures)));
`,
    });
    const printed = yield* Task.exec("bun", ["run.ts"], { cwd: directory });
    const actual = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(printed);
    const expected = Object.fromEntries(
      cases.map(([name]) => {
        const prefix = `error: [lint-config] cases/${name}/oxlint.config.ts: MalformedGrant: `;
        const messages =
          LITERAL_ONLY_RUNTIME_DIAGNOSTICS.get(name) ??
          MALFORMED_GRANT_DIAGNOSTICS.flatMap((diagnostic) =>
            diagnostic.startsWith(prefix) ? [diagnostic.slice(prefix.length)] : [],
          );
        expect(messages.length).toBeGreaterThan(0);
        return [
          name,
          {
            tag: "PermissionGrantsRefused",
            messages: messages
              .map((message) => `oxlint.config.ts: error MalformedGrant: ${message}`)
              .toSorted(),
          },
        ];
      }),
    );
    expect(actual).toEqual(expected);
  }).pipe(Effect.scoped),
});

export const generatedGrantDecoderRefusesCombinedAndGlobGrants = Task.make({
  name: "the grant decoder refuses generated outputs combined with permissions, services or boundaries, and generated globs",
  run: Effect.sync(() => {
    const combined =
      '"output.ts": generated outputs cannot also have permissions, declared services or import restrictions';
    const refusals = Object.fromEntries(
      Object.entries(GENERATED_GRANT_REFUSALS).map(([name, input]) => {
        const decoded = recordedGrantsOf(input);
        return [name, decoded.violations?.map(({ _tag, message }) => ({ tag: _tag, message }))];
      }),
    );
    expect(refusals).toEqual({
      "combined-permission": [{ tag: "MalformedGrant", message: combined }],
      "declared-service": [{ tag: "MalformedGrant", message: combined }],
      "import-boundary": [{ tag: "MalformedGrant", message: combined }],
      "glob-path": [{ tag: "MalformedGrant", message: '"outputs/*": is a glob' }],
    });
  }),
});

export const oxlintFileKindsFollowPackagePaths = Task.make({
  name: "the standalone config applies file-kind rules before exact grants",
  run: Effect.gen(function* () {
    const { overrides } = lintConfig({
      "tests/case.ts": { permissions: ["pollsWithADeadline"] },
      "packages/example/tests/case.ts": { permissions: ["pollsWithADeadline"] },
      "tests-extra/case.ts": { permissions: ["pollsWithADeadline"] },
    });
    const expected = [
      {
        files: ["./scripts/*"],
        rules: { "sshkeda/no-re-exports": ["error", { defaultExportOfAnImport: "allowed" }] },
      },
      {
        files: ["./tests/**"],
        rules: {
          "sshkeda/no-testing-helpers": "off",
          "sshkeda/no-assertions": "off",
          "sshkeda/no-schedules": "off",
          "sshkeda/no-test-timeouts": "error",
        },
      },
      ...["tests/case.ts", "packages/example/tests/case.ts", "tests-extra/case.ts"].map((file) => ({
        files: [`./${file}`],
        rules: {
          "sshkeda/no-schedules": ["error", { timedSchedules: "allowedWithDeadline" }],
          "sshkeda/no-test-timeouts": "off",
          "sshkeda/no-unused-code-grants": [
            "error",
            {
              permissions: ["pollsWithADeadline"],
              ...(file === "tests/case.ts" ? { testHome: "inside" } : {}),
            },
          ],
        },
      })),
    ];
    expect(yield* encodeFixtureJson(overrides)).toEqual(yield* encodeFixtureJson(expected));
  }),
});
