import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";

const IMPORTING_SOURCE =
  'import { one } from "effect";\nimport { two } from "other";\n\nexport const VALUE = [one, two];\n';

export const checksEachReferencedProjectAfterAnEarlierError = Task.make({
  name: "effect-tsgo checks a referenced project with its own duplicate allowance after the root project reports a finding",
  run: Effect.gen(function* () {
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\noxlint.config.ts\n.referenced-declarations\n",
      "tsconfig.json": {
        compilerOptions: {
          strict: true,
          module: "Preserve",
          moduleResolution: "Bundler",
          noEmit: true,
          skipLibCheck: true,
          types: [],
          ...STRICT_COMPILER_OPTIONS,
          plugins: [{ name: "@effect/language-service", allowedDuplicatedPackages: ["effect"] }],
        },
        include: ["random.ts"],
        references: [{ path: "./referenced" }],
      },
      "random.ts": "export const identifier = crypto.randomUUID();\n",
      "referenced/tsconfig.json": {
        extends: "../tsconfig.json",
        compilerOptions: {
          composite: true,
          noEmit: false,
          emitDeclarationOnly: true,
          outDir: "../.referenced-declarations",
          plugins: [{ name: "@effect/language-service" }],
        },
        include: ["*.ts"],
      },
      "referenced/node_modules/effect/package.json": {
        name: "effect",
        version: "1.0.0",
        types: "index.d.ts",
      },
      "referenced/node_modules/effect/index.d.ts": "export declare const one: 1;\n",
      "referenced/node_modules/other/package.json": {
        name: "other",
        version: "1.0.0",
        types: "index.d.ts",
      },
      "referenced/node_modules/other/index.d.ts": 'export { two } from "effect";\n',
      "referenced/node_modules/other/node_modules/effect/package.json": {
        name: "effect",
        version: "2.0.0",
        types: "index.d.ts",
      },
      "referenced/node_modules/other/node_modules/effect/index.d.ts":
        "export declare const two: 2;\n",
      "referenced/values.ts": IMPORTING_SOURCE,
    });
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
        "error: [effect-tsgo] ToolExited: effect-tsgo exited with code 1",
        "error: [effect-tsgo] random.ts:1:27: effect(cryptoRandomUUID): This code uses `crypto.randomUUID()`, prefer `SecureRandom` from `effect/crypto` instead.",
        "error: [effect-tsgo] effect(duplicatePackage): Multiple versions of package `effect` were detected: 1.0.0 @ <project>/referenced/node_modules/effect, 2.0.0 @ <project>/referenced/node_modules/other/node_modules/effect. Package duplication can change runtime identity and type equality across Effect modules.",
        'error: [effect-tsgo] If this is intentional, set the LSP config `allowedDuplicatedPackages` to ["effect"].',
      ],
    });
  }).pipe(Effect.scoped),
});
