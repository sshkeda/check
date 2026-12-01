import { expect } from "bun:test";

import { Effect, Order, Record } from "effect";

import {
  bansByKind,
  moduleBansMatcher,
} from "../../src/internal/match-banned-modules-and-globals.ts";
import { bansNoGrantLifts, everyBanOf, RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import {
  equivalentModuleSpecifiers,
  IMPORT_META,
  MODULE_PATTERN_WILDCARD,
  moduleSpecifiersOfGlobalObject,
} from "../../src/shared/bans-each-permission-lifts.ts";
import { checkOutput } from "./check-output.ts";
import type { checkRuleOutput } from "./check-rule-output.ts";
import { DENO_TYPES_REFERENCE, INSTALLED_DENO_TYPE_FILES } from "./installed-deno-types.ts";

const SAMPLE_MODULE_NAME = "sample";

const DECLARED_RECEIVERS = [
  { declaration: "effect/dist/effect.d.ts", type: 'typeof import("effect/Effect")' },
  {
    declaration: "effect/dist/managedruntime.d.ts",
    type: 'import("effect/ManagedRuntime").ManagedRuntime<never, never>',
  },
  { declaration: "effect/dist/fiber.d.ts", type: 'import("effect/Fiber").Fiber<void>' },
  {
    declaration: "@effect/platform-bun/dist/bunruntime.d.ts",
    type: 'typeof import("@effect/platform-bun/BunRuntime")',
  },
  {
    declaration: "effect/dist/sql/sqlclient.d.ts",
    type: 'typeof import("effect/sql").SqlClient',
    publicModule: "effect/sql/SqlClient",
  },
  { declaration: "@types/node/fs.d.ts", type: 'typeof import("node:fs")' },
  { declaration: "@types/deno/index.d.ts", type: "typeof Deno" },
  { declaration: "bun-types/bun.d.ts", type: "typeof Bun" },
] as const;

const CALL_LOCATION = "4:6";
const SQL_CALL_LOCATION = "2:3";
const BINDING_LOCATION = "2:11";

const declaredUsesOf = (member: string, receiver: string) => {
  const call =
    member === "SqlClient"
      ? {
          code: `export const call = (receiver: ${receiver}) =>\n  receiver.SqlClient.use((client) => client.unsafe("select 1"));\n`,
          location: SQL_CALL_LOCATION,
        }
      : {
          code: `export const call = (\n  receiver: ${receiver},\n  ...inputs: Parameters<typeof receiver.${member}>\n) => receiver.${member}(...inputs);\n`,
          location: CALL_LOCATION,
        };
  return [
    call,
    {
      code: `export const read = (receiver: ${receiver}) => {\n  const { ${member} } = receiver;\n  return ${member};\n};\n`,
      location: BINDING_LOCATION,
    },
    {
      code: `export const read = (receiver: ${receiver}) => {\n  const { "${member}": alias } = receiver;\n  return alias;\n};\n`,
      location: BINDING_LOCATION,
    },
  ];
};

export const checkDeclaredMemberBanSamples = Effect.gen(function* () {
  const samples = Object.values(RULE_REGISTRY.permissionBans)
    .flatMap((entry) =>
      everyBanOf(entry).flatMap((ban) => {
        if (ban.kind !== "declared-members") {
          return [];
        }
        const receivers = DECLARED_RECEIVERS.filter(({ declaration }) =>
          ban.declarationFile.test(declaration),
        );
        expect(receivers.length).toBeGreaterThan(0);
        return receivers.flatMap((receiver) => {
          const namesTheModule = ban.namesTheModule && "publicModule" in receiver;
          return ban.memberNames.flatMap((member) =>
            declaredUsesOf(member, receiver.type).map(({ code, location }) => ({
              code,
              location,
              rule: entry.id,
              message: entry.message.replace(
                "{{usage}}",
                namesTheModule ? `${member} from ${receiver.publicModule}` : member,
              ),
            })),
          );
        });
      }),
    )
    .map(({ code, location, rule, message }, index) => ({
      code,
      location,
      rule,
      message,
      file: `src/declared-${index}.ts`,
    }));
  const output = yield* checkOutput({
    selectors: ["oxlint"],
    files: {
      ...Object.fromEntries(samples.map(({ file, code }) => [file, code])),
      ...INSTALLED_DENO_TYPE_FILES,
      "src/deno-types.ts": DENO_TYPES_REFERENCE,
    },
  });
  const rules = [...new Set(samples.map(({ rule }) => `sshkeda(${rule})`))];
  const declaredDiagnostics = output.diagnostics.filter((line) =>
    rules.some((rule) => line.includes(`: ${rule}: `)),
  );
  expect({
    status: output.status,
    tasks: output.tasks,
    declaredDiagnostics: declaredDiagnostics.toSorted(),
  }).toEqual({
    status: 1,
    tasks: {
      "lint-config": "passed",
      oxlint: "failed",
      "start-directory": "passed",
      "typescript-config": "passed",
    },
    declaredDiagnostics: samples
      .map(
        ({ file, location, rule, message }) =>
          `error: [oxlint] ${file}:${location}: sshkeda(${rule}): ${message}`,
      )
      .toSorted(),
  });
});

const sampleSpecifiers = (modulePattern: string) =>
  equivalentModuleSpecifiers(modulePattern.replaceAll(MODULE_PATTERN_WILDCARD, SAMPLE_MODULE_NAME));

const effectMemberSample = (memberPath: readonly [string, ...string[]]) =>
  `import { ${memberPath[0]} } from "effect"; ${memberPath.join(".")};`;

const samplesOf = (
  ban: Exclude<ReturnType<typeof everyBanOf>[number], { readonly kind: "declared-members" }>,
  isWholeModuleBanned: (specifier: string) => boolean,
) => {
  switch (ban.kind) {
    case "module": {
      const specifiers = ban.modulePatterns.flatMap((pattern) => sampleSpecifiers(pattern));
      return {
        invalid: specifiers.map((specifier) => `import moduleValue from "${specifier}";`),
        valid: specifiers.flatMap((specifier) =>
          ban.exceptImportNames.map((name) => `import { ${name} } from "${specifier}";`),
        ),
      };
    }
    case "imports": {
      return {
        invalid: sampleSpecifiers(ban.modulePattern).flatMap((specifier) =>
          ban.importNames.flatMap((name) => [
            `import { ${name.split(".")[0]} } from "${specifier}"; ${name};`,
            ...(isWholeModuleBanned(specifier)
              ? []
              : [
                  `import * as moduleNamespace from "${specifier}"; const { "${name.split(".").at(-1)}": alias } = moduleNamespace${name.includes(".") ? `.${name.split(".").slice(0, -1).join(".")}` : ""};`,
                ]),
          ]),
        ),
        valid: [],
      };
    }
    case "global-members": {
      return {
        invalid: ban.memberNames.flatMap((name) => [
          `${ban.globalObject}.${name};`,
          ...moduleSpecifiersOfGlobalObject(ban.globalObject).map(
            (specifier) => `import { ${name} } from "${specifier}";`,
          ),
        ]),
        valid:
          ban.globalObject === IMPORT_META
            ? []
            : ban.memberNames.map(
                (name) =>
                  `const ${ban.globalObject} = { ${name}: 1 }; ${ban.globalObject}.${name};`,
              ),
      };
    }
    case "effect-members": {
      return {
        invalid: ban.memberPathPrefixes.map(effectMemberSample),
        valid: ban.exceptExactMemberPaths.map(effectMemberSample),
      };
    }
    case "dynamic-import": {
      return { invalid: [`import("${SAMPLE_MODULE_NAME}");`], valid: [] };
    }
    case "created-require": {
      const imports = sampleSpecifiers(ban.modulePattern).flatMap((specifier) =>
        ban.importNames.map((name) => ({
          name,
          declaration: `import { ${name.split(".")[0]} } from "${specifier}";`,
        })),
      );
      return {
        invalid: imports.flatMap(({ name, declaration }) => [
          `${declaration} ${name}(import.meta.url)("${SAMPLE_MODULE_NAME}");`,
          `${declaration} const load = ${name}(import.meta.url); load("${SAMPLE_MODULE_NAME}");`,
          `${declaration} [${name}];`,
        ]),
        valid: imports.flatMap(({ name, declaration }) =>
          ban.exceptMemberNames.flatMap((member) => [
            `${declaration} ${name}(import.meta.url).${member}("${SAMPLE_MODULE_NAME}");`,
            `${declaration} const load = ${name}(import.meta.url); load.${member}("${SAMPLE_MODULE_NAME}");`,
          ]),
        ),
      };
    }
  }
};

const catalogSamples = () =>
  Record.toEntries(RULE_REGISTRY.permissionBans).flatMap(([permission, entry]) => {
    const { id, bans } = entry;
    const permanentBans = bansNoGrantLifts(entry);
    const matchesModule = moduleBansMatcher(bansByKind(permanentBans).module);
    return [
      { bans, grant: undefined },
      { bans: permanentBans, grant: { permissions: [permission] } },
    ]
      .filter(({ bans: entries }) => entries.length > 0)
      .map(({ bans: entries, grant }) => {
        const samples = entries
          .filter((ban) => ban.kind !== "declared-members")
          .map((ban) => samplesOf(ban, (specifier) => matchesModule(specifier, [])));
        return {
          rule: id,
          grant,
          valid: samples.flatMap(({ valid }) => valid).toSorted(Order.String),
          invalid: samples.flatMap(({ invalid }) => invalid).toSorted(Order.String),
        };
      });
  });

const bansTheSample = ({ errors }: { readonly errors: readonly string[] }) =>
  errors.some(
    (message) => !/^this file is granted \w+, but uses nothing \w+ allows$/u.test(message),
  );

export const assertPermissionBanSamples = (rules: Parameters<typeof checkRuleOutput>[1]) =>
  Effect.sync(() => {
    const expected = catalogSamples();
    expect(
      rules.map(({ rule, grant, valid, invalid }, index) => ({
        rule,
        grant,
        valid: [
          ...valid.map((sample) => (typeof sample === "string" ? sample : sample.code)),
          ...invalid.filter((sample) => !bansTheSample(sample)).map(({ code }) => code),
        ]
          .filter((code) => expected[index]?.valid.includes(code) === true)
          .toSorted(Order.String),
        invalid: invalid
          .filter((sample) => bansTheSample(sample))
          .map(({ code }) => code)
          .toSorted(Order.String),
      })),
    ).toEqual(expected);
  });
