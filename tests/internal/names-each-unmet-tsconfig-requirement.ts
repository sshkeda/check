import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Path } from "effect";
import type { Schema } from "effect";

import {
  checkOutput,
  checkOutputWithTranscript,
  STRICT_COMPILER_OPTIONS,
} from "../shared/check-output.ts";
import {
  CHECK_PACKAGE_TYPE_FILES,
  FORMAT_CONFIG_TEXT,
  makeProject,
  writtenFiles,
} from "../shared/checked-project.ts";

const IMPORTS_TASK =
  'import { Task } from "@sshkeda/task";\nexport const NAMED = Task.make.name;\n';

const PROJECT_OPTIONS = {
  ...STRICT_COMPILER_OPTIONS,
  noEmit: true,
  skipLibCheck: true,
} as const;

const CONSUMER_OPTIONS = {
  target: "ES2024",
  module: "Preserve",
  moduleResolution: "Bundler",
  verbatimModuleSyntax: true,
  types: ["bun"],
  resolveJsonModule: true,
  plugins: [{ name: "@effect/language-service" }],
} as const;

const ROOT_FILES = ["src/index.ts", "oxlint.config.ts"] as const;

const STRICT_OVERRIDES = {
  noImplicitAny: false,
  noImplicitThis: false,
  strictBindCallApply: false,
  strictBuiltinIteratorReturn: false,
  strictFunctionTypes: false,
  strictNullChecks: false,
  strictPropertyInitialization: false,
  useUnknownInCatchVariables: false,
} as const;

const EXPLICIT_OPTIONS = {
  noImplicitReturns: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  noPropertyAccessFromIndexSignature: true,
  noImplicitOverride: true,
  noFallthroughCasesInSwitch: true,
  allowUnreachableCode: false,
  allowUnusedLabels: false,
} as const;

const tsconfig = (compilerOptions: Readonly<Record<string, Schema.Json>>) => ({
  compilerOptions,
  files: ROOT_FILES,
});

const projectExtending = (baseOptions: Readonly<Record<string, Schema.Json>>, overrides = {}) => ({
  "base.json": { compilerOptions: { ...PROJECT_OPTIONS, ...baseOptions } },
  "tsconfig.json": { extends: "./base.json", files: ROOT_FILES, ...overrides },
});

const referencedCompilerOptions = {
  composite: true,
  emitDeclarationOnly: true,
  ...STRICT_COMPILER_OPTIONS,
} as const;

const rootWithReferences = (references: readonly string[], fields = {}) => ({
  compilerOptions: PROJECT_OPTIONS,
  files: ROOT_FILES,
  references: references.map((path) => ({ path })),
  ...fields,
});

const tsReference = (options: Readonly<Record<string, Schema.Json>>) => ({
  compilerOptions: options,
  files: ["main.ts"],
});

const solutionStyleProject = (strict: boolean) => ({
  "tsconfig.json": rootWithReferences(["./server"], {
    compilerOptions: { strict: false },
    files: [],
  }),
  "server/tsconfig.json": tsReference({ ...referencedCompilerOptions, strict }),
  "server/main.ts": IMPORTS_TASK,
});

const jsReference = (options: Readonly<Record<string, Schema.Json>>) => ({
  compilerOptions: { ...referencedCompilerOptions, ...options },
  files: ["main.js"],
});

const rewritingProject = (options: Readonly<Record<string, boolean>>) =>
  tsconfig({
    ...EXPLICIT_OPTIONS,
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    noEmit: true,
    skipLibCheck: true,
    ...options,
  });

const withoutOptions = (options: Readonly<Record<string, Schema.Json>>, ...omitted: string[]) =>
  Object.fromEntries(Object.entries(options).filter(([name]) => !omitted.includes(name)));

const CONFIG_CASES = {
  "default-strict": projectExtending({ module: "CommonJS", moduleResolution: "Bundler" }),
  "base-disables-strict": projectExtending({ strict: false }),
  "all-strict-overrides-disabled": projectExtending({ strict: true, ...STRICT_OVERRIDES }),
  "root-restores-strict": projectExtending(
    { strict: false, strictNullChecks: false },
    { compilerOptions: { strict: true, strictNullChecks: true } },
  ),
  "middle-disables-implicit-any": {
    ...projectExtending({ strict: true }, { extends: "./middle.json" }),
    "middle.json": {
      extends: "./base.json",
      compilerOptions: { noImplicitAny: false },
    },
  },
  "extends-package": {
    "node_modules/shared-config/package.json": '{"name":"shared-config"}',
    "node_modules/shared-config/tsconfig.json": '{"compilerOptions":{"strictFunctionTypes":false}}',
    "tsconfig.json": {
      extends: "shared-config/tsconfig.json",
      compilerOptions: PROJECT_OPTIONS,
      files: ["main.ts", "oxlint.config.ts"],
    },
    "main.ts": IMPORTS_TASK,
  },
  "solution-with-strict-project": solutionStyleProject(true),
  "solution-with-loose-project": solutionStyleProject(false),
  "referenced-strict": {
    "tsconfig.json": rootWithReferences(["./server", "./web/jsconfig.json", "./tools"]),
    "server/tsconfig.json": tsReference({ ...referencedCompilerOptions, strictNullChecks: false }),
    "server/main.ts": IMPORTS_TASK,
    "web/jsconfig.json": jsReference({ checkJs: true, strict: false }),
    "web/main.js": "export const WEB = 1;\n",
    "tools/tsconfig.json": tsReference(referencedCompilerOptions),
    "tools/main.ts": IMPORTS_TASK,
  },
  "referenced-js-default-strict": {
    "tsconfig.json": rootWithReferences(["./web/jsconfig.json"]),
    "web/jsconfig.json": jsReference({ checkJs: true }),
    "web/main.js": "export const WEB = 1;\n",
  },
  "root-and-reference-no-check": {
    ...projectExtending({ noCheck: true }, { references: [{ path: "./server" }] }),
    "server/tsconfig.json": tsReference({ ...referencedCompilerOptions, noCheck: true }),
    "server/main.ts": IMPORTS_TASK,
  },
  "invalid-references": { "tsconfig.json": '{"files":[],"references":"./server"}' },
  "unbuilt-base-without-inputs": {
    "config/tsconfig.base.json": {
      compilerOptions: { strict: true, ...STRICT_COMPILER_OPTIONS },
    },
    "tsconfig.json": {
      extends: "./config/tsconfig.base.json",
      compilerOptions: { noEmit: true, skipLibCheck: true },
      include: ROOT_FILES,
    },
  },
  "unbuilt-loose-base": {
    ...projectExtending(
      { strict: false },
      { extends: "./tsconfig.base.json", compilerOptions: { strict: true } },
    ),
    "tsconfig.base.json": {
      compilerOptions: { strict: false, ...PROJECT_OPTIONS },
    },
  },
  "wrong-type-in-reference": {
    "tsconfig.json": rootWithReferences(["./server"]),
    "server/tsconfig.json": tsReference({ ...referencedCompilerOptions, strict: "yes" }),
    "server/main.ts": IMPORTS_TASK,
  },
  "allows-javascript-without-input": projectExtending({ allowJs: true }),
  "javascript-without-check-js": {
    "tsconfig.json": rootWithReferences(["./web/jsconfig.json"]),
    "web/jsconfig.json": jsReference({}),
    "web/main.js": "export const WEB = 1;\n",
  },
  "unparsable-reference": {
    "tsconfig.json": rootWithReferences(["./server"], { files: [] }),
    "server/tsconfig.json": '{"compilerOptions": {,}}',
  },
  "missing-reference": {
    "tsconfig.json": rootWithReferences(["./server"], { files: [] }),
    "server/main.ts": IMPORTS_TASK,
  },
  "imports-task-with-no-extra-options": projectExtending({ strict: true }),
  "missing-config": {},
  "unset-index-and-optional-checking": {
    "tsconfig.json": tsconfig({
      ...EXPLICIT_OPTIONS,
      strict: true,
      noEmit: true,
      skipLibCheck: true,
    }),
  },
  "unset-unreachable-code-and-labels": {
    "tsconfig.json": tsconfig({
      ...withoutOptions(PROJECT_OPTIONS, "allowUnreachableCode", "allowUnusedLabels"),
      strict: true,
    }),
  },
  "rewrites-imports-with-extensions-unset": {
    "tsconfig.json": rewritingProject({ rewriteRelativeImportExtensions: true }),
  },
  "rewrites-imports-with-extensions-off": {
    "tsconfig.json": rewritingProject({
      rewriteRelativeImportExtensions: true,
      allowImportingTsExtensions: false,
    }),
  },
  "does-not-rewrite-with-rewrite-unset": {
    "tsconfig.json": rewritingProject({ allowImportingTsExtensions: false }),
  },
  "does-not-rewrite-with-rewrite-off": {
    "tsconfig.json": rewritingProject({
      rewriteRelativeImportExtensions: false,
      allowImportingTsExtensions: false,
    }),
  },
  "loose-reference-options": {
    "tsconfig.json": rootWithReferences(["./server"]),
    "server/tsconfig.json": tsReference({
      ...referencedCompilerOptions,
      noUncheckedIndexedAccess: false,
      exactOptionalPropertyTypes: false,
      allowImportingTsExtensions: false,
    }),
    "server/main.ts": IMPORTS_TASK,
  },
  "root-emits-output": {
    "tsconfig.json": tsconfig({
      ...PROJECT_OPTIONS,
      noEmit: false,
      outDir: "dist",
      declaration: true,
      declarationDir: "types",
      emitDeclarationOnly: true,
    }),
  },
  "root-no-emit-unset": {
    "tsconfig.json": tsconfig({ ...withoutOptions(PROJECT_OPTIONS, "noEmit"), declaration: false }),
  },
  "reference-emission": {
    "tsconfig.json": rootWithReferences(["./server", "./tools", "./web"]),
    "server/tsconfig.json": tsReference({
      ...referencedCompilerOptions,
      outDir: "../.declarations",
    }),
    "server/main.ts": IMPORTS_TASK,
    "tools/tsconfig.json": tsReference({
      ...withoutOptions(referencedCompilerOptions, "emitDeclarationOnly"),
      outDir: "../.declarations",
    }),
    "tools/main.ts": IMPORTS_TASK,
    "web/tsconfig.json": tsReference({
      ...referencedCompilerOptions,
      outDir: "../.declarations",
      emitDeclarationOnly: false,
    }),
    "web/main.ts": IMPORTS_TASK,
  },
} as const;

const packageFiles = (name: string, files: Readonly<Record<string, Schema.Json>>) =>
  Object.entries({
    "package.json": { name, type: "module" },
    "src/index.ts": IMPORTS_TASK,
    "oxlint.config.ts":
      'import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({});\n',
    ...files,
  }).map(([file, text]) => [`cases/${name}/${file}`, text] as const);

const explicitOptionCases = Object.entries(EXPLICIT_OPTIONS).flatMap(([option, required]) =>
  Object.entries({
    [`${option}-unset`]: tsconfig(withoutOptions(PROJECT_OPTIONS, option)),
    [`${option}-loose`]: tsconfig({ ...PROJECT_OPTIONS, [option]: !required }),
    [`${option}-met`]: tsconfig({ ...PROJECT_OPTIONS, [option]: required }),
  }).flatMap(([name, config]) => packageFiles(name, { "tsconfig.json": config })),
);

export const judgesEachTypeScriptProject = Task.make({
  name: "check names every unmet compiler option and invalid project reference in the package that owns it",
  run: Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules/\n",
      ...Object.fromEntries(
        Object.entries(CONFIG_CASES).flatMap(([name, files]) => packageFiles(name, files)),
      ),
      ...Object.fromEntries(explicitOptionCases),
    });
    const absoluteCases = [
      ["absolute-existing-reference", "server"],
      ["absolute-missing-reference", "missing"],
    ] as const;
    yield* writtenFiles(
      project.directory,
      Object.fromEntries(
        absoluteCases.flatMap(([name, reference]) =>
          packageFiles(name, {
            ...solutionStyleProject(false),
            "tsconfig.json": rootWithReferences(
              [path.join(project.directory, "cases", name, reference)],
              { compilerOptions: { strict: false }, files: [] },
            ),
          }),
        ),
      ),
    );
    const output = yield* checkOutput({ ...project, selectors: ["typescript-config"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "start-directory": "passed",
        "typescript-config": "failed",
      },
      diagnostics: [
        "error: [typescript-config] cases/absolute-existing-reference/tsconfig.json: AbsoluteProjectReference: references <project>/cases/absolute-existing-reference/server by an absolute path",
        "error: [typescript-config] cases/absolute-missing-reference/tsconfig.json: AbsoluteProjectReference: references <project>/cases/absolute-missing-reference/missing by an absolute path",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: noImplicitAny resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: noImplicitThis resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: strictBindCallApply resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: strictBuiltinIteratorReturn resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: strictFunctionTypes resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: strictNullChecks resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: strictPropertyInitialization resolves to false",
        "error: [typescript-config] cases/all-strict-overrides-disabled/tsconfig.json: LooseCompilerOption: useUnknownInCatchVariables resolves to false",
        "error: [typescript-config] cases/allowUnreachableCode-loose/tsconfig.json: LooseCompilerOption: allowUnreachableCode resolves to true",
        "error: [typescript-config] cases/allowUnreachableCode-unset/tsconfig.json: LooseCompilerOption: allowUnreachableCode is unset",
        "error: [typescript-config] cases/allowUnusedLabels-loose/tsconfig.json: LooseCompilerOption: allowUnusedLabels resolves to true",
        "error: [typescript-config] cases/allowUnusedLabels-unset/tsconfig.json: LooseCompilerOption: allowUnusedLabels is unset",
        "error: [typescript-config] cases/base-disables-strict/tsconfig.json: LooseCompilerOption: strict resolves to false",
        "error: [typescript-config] cases/does-not-rewrite-with-rewrite-off/tsconfig.json: LooseCompilerOption: allowImportingTsExtensions resolves to false",
        "error: [typescript-config] cases/does-not-rewrite-with-rewrite-unset/tsconfig.json: LooseCompilerOption: allowImportingTsExtensions resolves to false",
        "error: [typescript-config] cases/extends-package/tsconfig.json: LooseCompilerOption: strictFunctionTypes resolves to false",
        "error: [typescript-config] cases/invalid-references/tsconfig.json: ProjectReferencesUndecodable: references do not decode: Expected array",
        'error: [typescript-config]   at ["references"]',
        "error: [typescript-config] cases/loose-reference-options/server/tsconfig.json: LooseCompilerOption: noUncheckedIndexedAccess resolves to false",
        "error: [typescript-config] cases/loose-reference-options/server/tsconfig.json: LooseCompilerOption: exactOptionalPropertyTypes resolves to false",
        "error: [typescript-config] cases/loose-reference-options/server/tsconfig.json: LooseCompilerOption: allowImportingTsExtensions resolves to false",
        "error: [typescript-config] cases/middle-disables-implicit-any/tsconfig.json: LooseCompilerOption: noImplicitAny resolves to false",
        "error: [typescript-config] cases/missing-config/tsconfig.json: TypeScriptProjectFileMissing: does not exist",
        "error: [typescript-config] cases/missing-reference/server/tsconfig.json: TypeScriptProjectFileMissing: does not exist",
        "error: [typescript-config] cases/noFallthroughCasesInSwitch-loose/tsconfig.json: LooseCompilerOption: noFallthroughCasesInSwitch resolves to false",
        "error: [typescript-config] cases/noFallthroughCasesInSwitch-unset/tsconfig.json: LooseCompilerOption: noFallthroughCasesInSwitch resolves to false",
        "error: [typescript-config] cases/noImplicitOverride-loose/tsconfig.json: LooseCompilerOption: noImplicitOverride resolves to false",
        "error: [typescript-config] cases/noImplicitOverride-unset/tsconfig.json: LooseCompilerOption: noImplicitOverride resolves to false",
        "error: [typescript-config] cases/noImplicitReturns-loose/tsconfig.json: LooseCompilerOption: noImplicitReturns resolves to false",
        "error: [typescript-config] cases/noImplicitReturns-unset/tsconfig.json: LooseCompilerOption: noImplicitReturns resolves to false",
        "error: [typescript-config] cases/noPropertyAccessFromIndexSignature-loose/tsconfig.json: LooseCompilerOption: noPropertyAccessFromIndexSignature resolves to false",
        "error: [typescript-config] cases/noPropertyAccessFromIndexSignature-unset/tsconfig.json: LooseCompilerOption: noPropertyAccessFromIndexSignature resolves to false",
        "error: [typescript-config] cases/noUnusedLocals-loose/tsconfig.json: LooseCompilerOption: noUnusedLocals resolves to false",
        "error: [typescript-config] cases/noUnusedLocals-unset/tsconfig.json: LooseCompilerOption: noUnusedLocals resolves to false",
        "error: [typescript-config] cases/noUnusedParameters-loose/tsconfig.json: LooseCompilerOption: noUnusedParameters resolves to false",
        "error: [typescript-config] cases/noUnusedParameters-unset/tsconfig.json: LooseCompilerOption: noUnusedParameters resolves to false",
        "error: [typescript-config] cases/reference-emission/tools/tsconfig.json: LooseCompilerOption: emitDeclarationOnly is unset",
        "error: [typescript-config] cases/reference-emission/web/tsconfig.json: LooseCompilerOption: emitDeclarationOnly resolves to false",
        "error: [typescript-config] cases/referenced-strict/server/tsconfig.json: LooseCompilerOption: strictNullChecks resolves to false",
        "error: [typescript-config] cases/referenced-strict/web/jsconfig.json: LooseCompilerOption: strict resolves to false",
        "error: [typescript-config] cases/root-and-reference-no-check/tsconfig.json: LooseCompilerOption: noCheck resolves to true",
        "error: [typescript-config] cases/root-and-reference-no-check/server/tsconfig.json: LooseCompilerOption: noCheck resolves to true",
        "error: [typescript-config] cases/root-emits-output/tsconfig.json: LooseCompilerOption: noEmit resolves to false",
        "error: [typescript-config] cases/root-emits-output/tsconfig.json: BuildOutputCompilerOption: outDir configures build output. Check requires the root TypeScript project to be configured for type checking only.",
        "error: [typescript-config] cases/root-emits-output/tsconfig.json: BuildOutputCompilerOption: declaration configures build output. Check requires the root TypeScript project to be configured for type checking only.",
        "error: [typescript-config] cases/root-emits-output/tsconfig.json: BuildOutputCompilerOption: declarationDir configures build output. Check requires the root TypeScript project to be configured for type checking only.",
        "error: [typescript-config] cases/root-emits-output/tsconfig.json: BuildOutputCompilerOption: emitDeclarationOnly configures build output. Check requires the root TypeScript project to be configured for type checking only.",
        "error: [typescript-config] cases/root-no-emit-unset/tsconfig.json: LooseCompilerOption: noEmit is unset",
        "error: [typescript-config] cases/solution-with-loose-project/server/tsconfig.json: LooseCompilerOption: strict resolves to false",
        'error: [typescript-config] cases/unparsable-reference/server/tsconfig.json: TypeScriptConfigUnparsable: does not parse as JSONC: SyntaxError: JSONC Parse error: Expected string but found ","',
        "error: [typescript-config] cases/unset-index-and-optional-checking/tsconfig.json: LooseCompilerOption: noUncheckedIndexedAccess resolves to false",
        "error: [typescript-config] cases/unset-index-and-optional-checking/tsconfig.json: LooseCompilerOption: exactOptionalPropertyTypes resolves to false",
        "error: [typescript-config] cases/unset-index-and-optional-checking/tsconfig.json: LooseCompilerOption: allowImportingTsExtensions resolves to false",
        "error: [typescript-config] cases/unset-unreachable-code-and-labels/tsconfig.json: LooseCompilerOption: allowUnreachableCode is unset",
        "error: [typescript-config] cases/unset-unreachable-code-and-labels/tsconfig.json: LooseCompilerOption: allowUnusedLabels is unset",
      ],
    });
  }).pipe(Effect.scoped),
});

const formattedProject = (
  files: Readonly<Record<string, Schema.Json>>,
  lintConfig = "lintConfig({})",
) =>
  Effect.gen(function* () {
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        "package.json": '{ "name": "checked", "type": "module", "main": "./src/index.ts" }\n',
        ".gitignore": "node_modules\n",
        "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
        ...CHECK_PACKAGE_TYPE_FILES,
        ...files,
      },
      lintConfig,
    );
    yield* Task.exec("bun", ["fmt", "."], { cwd: project.directory });
    return project;
  });

const BASE_GRANT = 'lintConfig({ "base.json": { permissions: ["hasAnUnlistedFileType"] } })';

const withTypeError = `${IMPORTS_TASK}export const COUNT: number = NAMED;\n`;

export const typedChecksWaitForValidCompilerOptions = Task.make({
  name: "check reports each loose option once and stops typed checks before they report compiler failures",
  run: Effect.gen(function* () {
    {
      const project = yield* formattedProject(
        {
          ...projectExtending({ noCheck: true }),
          "src/index.ts": withTypeError,
        },
        BASE_GRANT,
      );
      const output = yield* checkOutput({ ...project, groupDiagnosticsByTask: true });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "bun-fmt": "passed",
          check: "failed",
          "duplicate-functions": "passed",
          "file-types": "passed",
          "format-inputs": "passed",
          "formatter-files": "passed",
          formatting: "passed",
          layout: "passed",
          "lint-config": "passed",
          "start-directory": "passed",
          "typed-checks": "failed",
          "typescript-config": "failed",
        },
        diagnostics: [
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noCheck resolves to true",
        ],
      });
    }
    {
      const project = yield* formattedProject(
        {
          ...projectExtending({ strictNullChecks: false }),
          "src/index.ts": IMPORTS_TASK,
        },
        BASE_GRANT,
      );
      const { printed, ...output } = yield* checkOutputWithTranscript({
        ...project,
        groupDiagnosticsByTask: true,
      });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "bun-fmt": "passed",
          check: "failed",
          "duplicate-functions": "passed",
          "file-types": "passed",
          "format-inputs": "passed",
          "formatter-files": "passed",
          formatting: "passed",
          layout: "passed",
          "lint-config": "passed",
          "start-directory": "passed",
          "typed-checks": "failed",
          "typescript-config": "failed",
        },
        diagnostics: [
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: strictNullChecks resolves to false",
        ],
      });
      expect(printed).toMatch(/^failed: \[typescript-config\] \(1 of \d+ tasks\), /mu);
      expect(
        printed
          .split("\n")
          .filter((line) => line.includes("node_modules") && !line.startsWith("[check] read "))
          .filter(
            (line) =>
              !/^(?:error: )?\[[^\]]+\] {3}detected at \S+\/node_modules\/@sshkeda\/task\/src\//u.test(
                line,
              ),
          )
          .filter((line) => !/^\[[^\]]+\] loading \S+\.ts$/u.test(line)),
      ).toEqual([]);
    }
    {
      const project = yield* formattedProject({
        "tsconfig.json": {
          compilerOptions: {
            module: "Preserve",
            moduleResolution: "Bundler",
            noEmit: true,
            skipLibCheck: true,
            exactOptionalPropertyTypes: true,
          },
          include: ROOT_FILES,
        },
        "src/index.ts": `${IMPORTS_TASK}export const firstWordLength = (text: string) => text.split(" ")[0].length;\n`,
      });
      const output = yield* checkOutput({ ...project, groupDiagnosticsByTask: true });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "bun-fmt": "passed",
          check: "failed",
          "duplicate-functions": "passed",
          "file-types": "passed",
          "format-inputs": "passed",
          "formatter-files": "passed",
          formatting: "passed",
          layout: "passed",
          "lint-config": "passed",
          "start-directory": "passed",
          "typed-checks": "failed",
          "typescript-config": "failed",
        },
        diagnostics: [
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noUncheckedIndexedAccess resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: allowImportingTsExtensions resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noImplicitReturns resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noUnusedLocals resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noUnusedParameters resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noPropertyAccessFromIndexSignature resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noImplicitOverride resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: noFallthroughCasesInSwitch resolves to false",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: allowUnreachableCode is unset",
          "error: [typescript-config] tsconfig.json: LooseCompilerOption: allowUnusedLabels is unset",
        ],
      });
    }
  }).pipe(Effect.scoped),
});

export const reportsCompilerFailuresAfterValidConfig = Task.make({
  name: "check runs Bun's compiler after config validation and reports type errors, config types and uncovered files",
  run: Effect.gen(function* () {
    {
      const project = yield* formattedProject({
        "tsconfig.json": {
          compilerOptions: { ...PROJECT_OPTIONS, ...CONSUMER_OPTIONS },
          files: [...ROOT_FILES, "oxfmt.config.ts"],
        },
        "src/index.ts": `${withTypeError}export const echo = (value) => value;\n`,
        "src/stray.ts": "export const STRAY = 1;\n",
      });
      const output = yield* checkOutput({
        ...project,
        selectors: ["type-check", "linted-files-type-checked"],
        groupDiagnosticsByTask: true,
      });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "check.ts": "failed",
          "lint-config": "passed",
          "linted-files-type-checked": "failed",
          "start-directory": "passed",
          "type-check": "failed",
          "typescript-config": "passed",
        },
        diagnostics: [
          "error: [linted-files-type-checked] src/stray.ts: LintedFileOutsideTypeScriptProgram: must be type-checked, but no program of tsconfig.json compiles it",
          "error: [type-check] ToolExited: bun exited with code 1",
          "error: [type-check] src/index.ts:3:14: TS2322: Type 'string' is not assignable to type 'number'.",
          "error: [type-check] src/index.ts:4:22: TS7006: Parameter 'value' implicitly has an 'any' type.",
        ],
      });
    }
    {
      const project = yield* formattedProject(
        {
          ...projectExtending({ strict: "yes" }, { compilerOptions: CONSUMER_OPTIONS }),
          "src/index.ts": IMPORTS_TASK,
        },
        BASE_GRANT,
      );
      const output = yield* checkOutput({ ...project, selectors: ["type-check"] });
      expect(output).toEqual({
        status: 1,
        tasks: {
          "start-directory": "passed",
          "type-check": "failed",
          "typescript-config": "passed",
        },
        diagnostics: [
          "error: [type-check] ToolExited: bun exited with code 1",
          "error: [type-check] base.json:17:15: TS5024: Compiler option 'strict' requires a value of type boolean.",
        ],
      });
    }
  }).pipe(Effect.scoped),
});
