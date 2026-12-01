import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const IMPORTING_SOURCE =
  'import { one } from "effect";\nimport { two } from "other";\n\nexport const VALUE = [one, two];\n';

const TWO_EFFECT_VERSIONS = {
  "node_modules/effect/package.json": { name: "effect", version: "1.0.0", types: "index.d.ts" },
  "node_modules/effect/index.d.ts": "export declare const one: 1;\n",
  "node_modules/other/package.json": { name: "other", version: "1.0.0", types: "index.d.ts" },
  "node_modules/other/index.d.ts": 'export { two } from "effect";\n',
  "node_modules/other/node_modules/effect/package.json": {
    name: "effect",
    version: "2.0.0",
    types: "index.d.ts",
  },
  "node_modules/other/node_modules/effect/index.d.ts": "export declare const two: 2;\n",
  "first.ts": IMPORTING_SOURCE,
  "second.ts": IMPORTING_SOURCE,
  "third.ts": IMPORTING_SOURCE,
} as const;

export const duplicatedPackageIsReportedOnceForTheProject = Task.make({
  name: "Check reports two Effect versions once per package and honors an inherited duplicate allowance while keeping other diagnostics enabled",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        "main.ts": "export const MAIN = 1;\n",
        ...nestedCheckFiles("duplicates", TWO_EFFECT_VERSIONS),
        ...nestedCheckFiles("intentional", {
          ...TWO_EFFECT_VERSIONS,
          "tsconfig.json": {
            extends: "./tsconfig-settings.json",
            include: ["*.ts"],
            exclude: ["oxlint.config.ts"],
          },
          "tsconfig-settings.json": {
            extends: "../../tsconfig.json",
            compilerOptions: {
              plugins: [
                {
                  name: "@effect/language-service",
                  allowedDuplicatedPackages: ["effect"],
                  diagnosticSeverity: { cryptoRandomUUID: "off" },
                },
              ],
            },
          },
          "random.ts": "export const identifier = crypto.randomUUID();\n",
        }),
      },
      undefined,
      { include: ["main.ts"] },
    );
    const output = yield* checkOutput({ ...project, selectors: ["effect-tsgo"] });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "effect-tsgo": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [effect-tsgo] cases/duplicates: ToolExited: effect-tsgo exited with code 1",
        "error: [effect-tsgo] cases/duplicates: effect(duplicatePackage): Multiple versions of package `effect` were detected: 1.0.0 @ <project>/cases/duplicates/node_modules/effect, 2.0.0 @ <project>/cases/duplicates/node_modules/other/node_modules/effect. Package duplication can change runtime identity and type equality across Effect modules.",
        'error: [effect-tsgo] If this is intentional, set the LSP config `allowedDuplicatedPackages` to ["effect"].',
        "error: [effect-tsgo] cases/intentional: ToolExited: effect-tsgo exited with code 1",
        "error: [effect-tsgo] cases/intentional/random.ts:1:27: effect(cryptoRandomUUID): This code uses `crypto.randomUUID()`, prefer `SecureRandom` from `effect/crypto` instead.",
      ],
    });
  }).pipe(Effect.scoped),
});
