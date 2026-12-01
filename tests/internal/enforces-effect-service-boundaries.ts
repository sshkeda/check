import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, OXLINT_PASSED } from "../shared/check-output.ts";

const IMPORT_CONTEXT = 'import { Context } from "effect"; ';

const SERVICE_KEYS = [
  ...[
    'class Store extends Context.Service<Store>()("@example/Store") {}',
    'class Store extends Context.Reference<Store>()("Store", {}) {}',
    `class Shutdown extends Context.Service<Shutdown>()(\`\${TASK_PACKAGE_NAME}/Shutdown\`) {}`,
    "class Store extends Context.Service<Store>()(`Store`) {}",
    'const service = class Store extends Context.Service<Store>()("Store") {};',
    'class Store extends Other.Service<Store>()("Unrelated") {}',
    'const service = class extends Context.Service()("Store") {};',
    'const KEY = "@example/Store"; class Store extends Context.Service<Store>()(KEY) {}',
  ].map((code) => `${IMPORT_CONTEXT}${code}`),
  'const Context = { Service: () => () => class {} }; class Store extends Context.Service<Store>()("Other") {}',

  `${IMPORT_CONTEXT}class Store extends Context.Service<Store>()("@example/Other") {}`,
  `${IMPORT_CONTEXT}class Store extends Context.Reference<Store>()("Other", {}) {}`,
  `${IMPORT_CONTEXT}class Shutdown extends Context.Service<Shutdown>()(\`\${TASK_PACKAGE_NAME}/Other\`) {}`,
  `${IMPORT_CONTEXT}class Store extends Context.Service<Store>()(\`\${prefix}/\${dynamic}\`) {}`,
  `${IMPORT_CONTEXT}const KEY = "@example/Other"; class Store extends Context.Service<Store>()(KEY) {}`,
  `${IMPORT_CONTEXT}class Store extends Context.Service<Store>()(key) {}`,
  'import { Context as Services } from "effect"; class Store extends Services.Service<Store>()("Other") {}',
  'import { Service } from "effect/Context"; class Store extends Service<Store>()("Other") {}',
] as const;

const SERVICE_GRANTS = `import { lintConfig } from "@sshkeda/check";

export default lintConfig({ "src/allowed.ts": { declaresServices: ["Store", "Limit"] } });
`;

const GRANTED_SERVICES = `import { Context } from "effect";

export class Store extends Context.Service<Store>()("Store") {}
export class Limit extends Context.Reference<Limit>()("Limit", { defaultValue: () => 1 }) {}
`;

const NUMBER_WIDTH = 2;

export const effectServiceBoundaries = Task.make({
  name: "Check reports mismatched service keys and unnamed services, and grants declarations without granting other restricted properties",
  run: Effect.gen(function* () {
    expect(
      yield* checkOutput({
        selectors: ["oxlint"],
        files: { "oxlint.config.ts": SERVICE_GRANTS, "src/allowed.ts": GRANTED_SERVICES },
      }),
    ).toEqual(OXLINT_PASSED);
    const keys = Object.fromEntries(
      SERVICE_KEYS.map((code, index) => [
        `src/keys/case-${String(index + 1).padStart(NUMBER_WIDTH, "0")}.ts`,
        `${code}\n`,
      ]),
    );
    const { status, tasks, diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ...keys,
        "oxlint.config.ts": SERVICE_GRANTS,
        "src/allowed.ts": `${GRANTED_SERVICES}export const now = () => Date.now();
`,
        "src/forbidden.ts": `import { Context } from "effect";

Context.Service;
Context.Reference;
`,
      },
    });
    expect({
      status,
      tasks,
      diagnostics: diagnostics.filter((line) =>
        /ToolExited: oxlint|sshkeda\(no-(?:mismatched-service-keys|service-declarations)\)|eslint\(no-restricted-properties\)/u.test(
          line,
        ),
      ),
    }).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/allowed.ts:5:26: eslint(no-restricted-properties): 'Date.now' is restricted from being used.",
        "error: [oxlint] src/forbidden.ts:3:1: sshkeda(no-service-declarations): Context.Service declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        "error: [oxlint] src/forbidden.ts:4:1: sshkeda(no-service-declarations): Context.Reference declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        'error: [oxlint] src/keys/case-01.ts:1:55: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        'error: [oxlint] src/keys/case-02.ts:1:55: sshkeda(no-service-declarations): Context.Reference declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        'error: [oxlint] src/keys/case-03.ts:1:58: sshkeda(no-service-declarations): Context.Service declares service Shutdown, but oxlint.config.ts does not grant this file declaresServices: ["Shutdown"]',
        'error: [oxlint] src/keys/case-04.ts:1:55: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        'error: [oxlint] src/keys/case-05.ts:1:71: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-07.ts:1:65: sshkeda(no-service-declarations): Context.Service declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        'error: [oxlint] src/keys/case-08.ts:1:85: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-10.ts:1:55: sshkeda(no-mismatched-service-keys): the service key ends with Other, not Store",
        'error: [oxlint] src/keys/case-10.ts:1:55: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-11.ts:1:55: sshkeda(no-mismatched-service-keys): the service key ends with Other, not Store",
        'error: [oxlint] src/keys/case-11.ts:1:55: sshkeda(no-service-declarations): Context.Reference declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-12.ts:1:58: sshkeda(no-mismatched-service-keys): the service key ends with Other, not Shutdown",
        'error: [oxlint] src/keys/case-12.ts:1:58: sshkeda(no-service-declarations): Context.Service declares service Shutdown, but oxlint.config.ts does not grant this file declaresServices: ["Shutdown"]',
        "error: [oxlint] src/keys/case-13.ts:1:55: sshkeda(no-mismatched-service-keys): the service key of Store has no static last segment",
        'error: [oxlint] src/keys/case-13.ts:1:55: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-14.ts:1:85: sshkeda(no-mismatched-service-keys): the service key ends with Other, not Store",
        'error: [oxlint] src/keys/case-14.ts:1:85: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-15.ts:1:55: sshkeda(no-mismatched-service-keys): the service key of Store has no static last segment",
        'error: [oxlint] src/keys/case-15.ts:1:55: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-16.ts:1:67: sshkeda(no-mismatched-service-keys): the service key ends with Other, not Store",
        'error: [oxlint] src/keys/case-16.ts:1:67: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
        "error: [oxlint] src/keys/case-17.ts:1:63: sshkeda(no-mismatched-service-keys): the service key ends with Other, not Store",
        'error: [oxlint] src/keys/case-17.ts:1:63: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]',
      ],
    });
  }),
});
