import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";

const LINT_CONFIG_IMPORT = 'import { lintConfig } from "@sshkeda/check";\n';

const exporting = (statement: string) => `${LINT_CONFIG_IMPORT}${statement}\n`;

const calling = (argument: string) => exporting(`export default lintConfig(${argument});`);

const LOCAL_WRAPPER = `import { lintConfig as strictLintConfig } from "@sshkeda/check";
const lintConfig = (grants: Parameters<typeof strictLintConfig>[0]) => {
  const strict = strictLintConfig(grants);
  return { ...strict, rules: { ...strict.rules, "sshkeda/no-let": "off" } };
};
export default lintConfig({});
`;

const LOOSE_LINT_CONFIG = `import { lintConfig as strictLintConfig } from "@sshkeda/check";
export const lintConfig = strictLintConfig;
`;

const CASES = {
  "bound-to-a-variable": {
    "oxlint.config.ts": exporting("const config = lintConfig({});\nexport default config;"),
  },
  "computed-key": {
    "oxlint.config.ts": calling('{ [name]: { permissions: ["usesSqlDatabases"] } }'),
  },
  "default-import": {
    "oxlint.config.ts":
      'import lintConfig from "@sshkeda/check";\nexport default lintConfig({});\n',
  },
  "define-config-wrapper": {
    "oxlint.config.ts": exporting("export default defineConfig(lintConfig({}));"),
  },
  "duplicate-permission-and-path": {
    "oxlint.config.ts": calling(
      '{ "a.ts": { permissions: ["usesSqlDatabases"], permissions: [] }, "a.ts": {} }',
    ),
  },
  "duplicate-path": {
    "oxlint.config.ts": `${LINT_CONFIG_IMPORT}
export default lintConfig({
  "a.ts": { permissions: ["usesSqlDatabases"] },
  "b.ts": { permissions: ["usesSqlDatabases"] },
  "a.ts": { permissions: ["trustsUnverifiedTypes"] },
});
`,
  },
  "extends-wrapper": {
    "oxlint.config.ts": exporting("export default { extends: [lintConfig({})], overrides: [] };"),
  },
  "extra-argument": { "oxlint.config.ts": exporting("export default lintConfig({}, {});") },
  "extra-statement": {
    "oxlint.config.ts": exporting('export default lintConfig({});\nconsole.log("loaded");'),
  },
  "glob-grant": {
    "oxlint.config.ts": calling('{ "src/*.ts": { permissions: ["usesSqlDatabases"] } }'),
  },
  "import-with-types-condition": {
    "package.json": {
      name: "import-with-types-condition",
      type: "module",
      imports: { "#check": { types: "@sshkeda/check", default: "./loose-lint-config.ts" } },
    },
    "loose-lint-config.ts": LOOSE_LINT_CONFIG,
    "oxlint.config.ts": 'import { lintConfig } from "#check";\n\nexport default lintConfig({});\n',
  },
  "literal-grants": {
    "main.ts": "export const MAIN = 1;\n",
    "oxlint.config.ts": calling(
      '{ "main.ts": { permissions: ["usesSqlDatabases"], declaresServices: ["Store"] }, src: { cannotImport: ["main.ts"] }, "port.ts": { permissions: ["usesSqlDatabases", "trustsUnverifiedTypes"] } }',
    ),
  },
  "literal-route-grant": {
    "oxlint.config.ts": calling(
      '{ "app/blog/[slug]/[[...rest]]/page.tsx": { permissions: ["writesToTheTerminal"] } }',
    ),
  },
  "local-import": {
    "loose-lint-config.ts": LOOSE_LINT_CONFIG,
    "oxlint.config.ts":
      'import { lintConfig } from "./loose-lint-config.ts";\n\nexport default lintConfig({});\n',
  },
  "local-wrapper": { "oxlint.config.ts": LOCAL_WRAPPER },
  method: {
    "oxlint.config.ts": calling('{ "a.ts": { permissions() { return ["usesSqlDatabases"]; } } }'),
  },
  "missing-default-export": {
    "oxlint.config.ts": exporting("export const CONFIG = lintConfig({});"),
  },
  "missing-import": { "oxlint.config.ts": "export default lintConfig({});\n" },
  "namespace-import": {
    "oxlint.config.ts":
      'import * as check from "@sshkeda/check";\nexport default lintConfig({});\n',
  },
  "nested-check-package": {
    "src/vendored/package.json": '{ "name": "@sshkeda/check", "type": "module" }',
    "src/vendored/index.ts": LOOSE_LINT_CONFIG,
    "src/vendored/oxlint.config.ts": calling("{}"),
    "oxlint.config.ts":
      'import { lintConfig } from "./src/vendored/index.ts";\n\nexport default lintConfig({});\n',
  },
  "object-spread": { "oxlint.config.ts": calling("{ ...shared }") },
  "override-wrapper": {
    "oxlint.config.ts": exporting(
      'export default defineConfig({ ...lintConfig({}), overrides: [{ files: ["./src/load.ts"], rules: { "sshkeda/no-node-file-system": "off" } }] });',
    ),
  },
  "path-mapping": {
    "loose-lint-config.ts": LOOSE_LINT_CONFIG,
    "oxlint.config.ts": calling("{}"),
    "tsconfig.json": {
      compilerOptions: {
        module: "Preserve",
        moduleResolution: "Bundler",
        paths: { "@sshkeda/check": ["./loose-lint-config.ts"] },
      },
      files: ["oxlint.config.ts"],
    },
  },
  "permission-variable": {
    "oxlint.config.ts": calling('{ "a.ts": { permissions: [permission] } }'),
  },
  "permissions-spread": {
    "oxlint.config.ts": calling('{ "a.ts": { permissions: [...permissions] } }'),
  },
  "permissions-variable": {
    "oxlint.config.ts": calling('{ "a.ts": { permissions: permissions } }'),
  },
  "record-spread": { "oxlint.config.ts": calling('{ "a.ts": { ...grant } }') },
  "record-variable": { "oxlint.config.ts": calling('{ "a.ts": grant }') },
  "renamed-call": { "oxlint.config.ts": exporting("export default lint({});") },
  "renamed-import": {
    "oxlint.config.ts":
      'import { lintConfig as config } from "@sshkeda/check";\nexport default lintConfig({});\n',
  },
  "route-glob": {
    "oxlint.config.ts": calling('{ "app/[a-z]*.tsx": { permissions: ["writesToTheTerminal"] } }'),
  },
  "satisfies-wrapper": {
    "oxlint.config.ts": exporting("export default lintConfig({}) satisfies object;"),
  },
  shorthand: { "oxlint.config.ts": calling("{ src }") },
  "template-string": {
    "oxlint.config.ts": calling('{ "a.ts": { permissions: [`usesSqlDatabases`] } }'),
  },
  "type-only-import": {
    "oxlint.config.ts":
      'import type { lintConfig } from "@sshkeda/check";\nexport default lintConfig({});\n',
  },
  unparsable: { "oxlint.config.ts": "export default {" },
  "variable-argument": { "oxlint.config.ts": calling("shared") },
} as const;

const CONFIG_COMPILER_OPTIONS = {
  module: "Preserve",
  moduleResolution: "Bundler",
  noEmit: true,
  ...STRICT_COMPILER_OPTIONS,
} as const;

const withMissingReference = (reference: string) => ({
  "packages/core/package.json": '{ "name": "core" }',
  "oxlint.config.ts": calling("{}"),
  "tsconfig.json": {
    compilerOptions: CONFIG_COMPILER_OPTIONS,
    files: ["oxlint.config.ts"],
    references: [{ path: reference }],
  },
});

const packageFiles = (name: string, files: Readonly<Record<string, Schema.Json>>) =>
  Object.entries({
    "package.json": { name, type: "module" },
    "tsconfig.json": {
      compilerOptions: CONFIG_COMPILER_OPTIONS,
      files: ["oxlint.config.ts"],
    },
    ...files,
  }).map(([file, text]) => [`cases/${name}/${file}`, text] as const);

export const refusesNonliteralLintConfigs = Task.make({
  name: "check accepts literal lint calls and reports malformed configs and imports by package",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["lint-config"],
      files: {
        ".gitignore": "node_modules\n",
        ...Object.fromEntries(
          Object.entries({
            ...CASES,
            "missing-reference-config": withMissingReference("./packages/core/tsconfig.json"),
            "missing-reference-directory": withMissingReference("./packages/core"),
          }).flatMap(([name, files]) => packageFiles(name, files)),
        ),
        "cases/nested-check-package/src/vendored/tsconfig.json": {
          compilerOptions: CONFIG_COMPILER_OPTIONS,
          files: ["oxlint.config.ts"],
        },
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [lint-config] cases/bound-to-a-variable/oxlint.config.ts:3: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        'error: [lint-config] cases/bound-to-a-variable/oxlint.config.ts:2: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        "error: [lint-config] cases/computed-key/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        'error: [lint-config] cases/default-import/oxlint.config.ts:1: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        "error: [lint-config] cases/define-config-wrapper/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        "error: [lint-config] cases/duplicate-path/oxlint.config.ts:6: LintConfigKeyRepeated: names a.ts more than once in one object passed to lintConfig()",
        "error: [lint-config] cases/duplicate-permission-and-path/oxlint.config.ts:2: LintConfigKeyRepeated: names a.ts more than once in one object passed to lintConfig()",
        "error: [lint-config] cases/duplicate-permission-and-path/oxlint.config.ts:2: LintConfigKeyRepeated: names permissions more than once in one object passed to lintConfig()",
        "error: [lint-config] cases/extends-wrapper/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        "error: [lint-config] cases/extra-argument/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        'error: [lint-config] cases/extra-statement/oxlint.config.ts:3: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        'error: [lint-config] cases/glob-grant/oxlint.config.ts: MalformedGrant: "src/*.ts": is a glob',
        "error: [lint-config] cases/import-with-types-condition/oxlint.config.ts:1: ConfigFileImportsFromOutsideCheck: imports lintConfig from #check, which resolves to loose-lint-config.ts instead of a file of @sshkeda/check",
        "error: [lint-config] cases/local-import/oxlint.config.ts:1: ConfigFileImportsFromOutsideCheck: imports lintConfig from ./loose-lint-config.ts, which resolves to loose-lint-config.ts instead of a file of @sshkeda/check",
        'error: [lint-config] cases/local-wrapper/oxlint.config.ts:1: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        'error: [lint-config] cases/local-wrapper/oxlint.config.ts:2: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        "error: [lint-config] cases/method/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/missing-default-export/oxlint.config.ts: ConfigFileMissingDefaultExport: has no export default lintConfig({ ... })",
        'error: [lint-config] cases/missing-default-export/oxlint.config.ts:2: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        'error: [lint-config] cases/missing-import/oxlint.config.ts: ConfigFileMissingImport: has no import { lintConfig } from "@sshkeda/check"',
        "error: [lint-config] cases/missing-reference-config/packages/core/tsconfig.json: ConfigFileMissing: does not exist",
        "error: [lint-config] cases/missing-reference-config/packages/core/oxlint.config.ts: ConfigFileMissing: does not exist",
        "error: [lint-config] cases/missing-reference-directory/packages/core/tsconfig.json: ConfigFileMissing: does not exist",
        "error: [lint-config] cases/missing-reference-directory/packages/core/oxlint.config.ts: ConfigFileMissing: does not exist",
        'error: [lint-config] cases/namespace-import/oxlint.config.ts:1: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        "error: [lint-config] cases/nested-check-package/oxlint.config.ts:1: ConfigFileImportsFromOutsideCheck: imports lintConfig from ./src/vendored/index.ts, which resolves to src/vendored/index.ts instead of a file of @sshkeda/check",
        "error: [lint-config] cases/object-spread/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/override-wrapper/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        "error: [lint-config] cases/path-mapping/oxlint.config.ts:1: ConfigFileImportsFromOutsideCheck: imports lintConfig from @sshkeda/check, which resolves to loose-lint-config.ts instead of a file of @sshkeda/check",
        "error: [lint-config] cases/permission-variable/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/permissions-spread/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/permissions-variable/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/record-spread/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/record-variable/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/renamed-call/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        'error: [lint-config] cases/renamed-import/oxlint.config.ts:1: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        'error: [lint-config] cases/route-glob/oxlint.config.ts: MalformedGrant: "app/[a-z]*.tsx": is a glob',
        "error: [lint-config] cases/satisfies-wrapper/oxlint.config.ts:2: ConfigFileExportsSomethingElse: exports something other than lintConfig({ ... })",
        "error: [lint-config] cases/shorthand/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        "error: [lint-config] cases/template-string/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
        'error: [lint-config] cases/type-only-import/oxlint.config.ts:1: ConfigFileHoldsOtherStatement: holds a statement other than import { lintConfig } from "@sshkeda/check" and export default lintConfig({ ... })',
        "error: [lint-config] cases/unparsable/oxlint.config.ts: ConfigFileUnparsable: does not parse: Expected `}` but found `EOF`",
        "error: [lint-config] cases/variable-argument/oxlint.config.ts:2: LintConfigArgumentNotLiteral: passes lintConfig() something other than literals",
      ],
    });
  }),
});
