import { Schema } from "effect";

import { describePluginRule } from "./describe-check-plugin-rules.ts";

const RETIRED_WORDS: ReadonlySet<string> = new Set([
  "fingerprint",
  "fingerprints",
  "folder",
  "folders",
  "settings",
  "finding",
  "findings",
  "problem",
  "problems",
]);

const VAGUE_ERROR_NAME = /^(?:Failure|Error|Invalid|Unknown|Refused)+$/u;

const VAGUE_FILE_NAMES: ReadonlySet<string> = new Set([
  "utils",
  "helpers",
  "common",
  "misc",
  "types",
  "logic",
  "impl",
]);

const ENTRY_NAME = "index";

const WORD_START = /(?<!^)(?=[A-Z][a-z])/gu;
const ACRONYM = /^[A-Z]+$/u;
const VOWEL_SOUND_START = /^(?:[aeio]|up)/u;
const UNDEFINED = "undefined";
const EXPORTABLE_DECLARATIONS: ReadonlySet<string> = new Set([
  "TSTypeAliasDeclaration",
  "TSInterfaceDeclaration",
  "TSImportEqualsDeclaration",
]);
const WIRING_STATEMENTS: ReadonlySet<string> = new Set([
  "ImportDeclaration",
  "TSImportEqualsDeclaration",
  "ExportAllDeclaration",
  "TSNamespaceExportDeclaration",
]);
const CONSTANT = "const";
const METHOD_KINDS = { get: "a getter", set: "a setter" } as const;

const DEFAULT_IMPORT_EXPORT = "banned";
const ALLOWED_IMPORT_EXPORT = "allowed";

const RE_EXPORTS_OPTIONS = Schema.Struct({
  defaultExportOfAnImport: Schema.optionalKey(
    Schema.Literals([DEFAULT_IMPORT_EXPORT, ALLOWED_IMPORT_EXPORT]),
  ),
});

const SERVICE_OPTIONS = Schema.Struct({
  services: Schema.optionalKey(Schema.Array(Schema.String)),
});

const SERVICE_RULES = {
  declarations: describePluginRule("no-service-declarations", {
    meta: {
      type: "problem",
      messages: {
        service:
          'Context.{{factory}} declares service {{name}}, but oxlint.config.ts does not grant this file declaresServices: ["{{name}}"]',
        anonymousService:
          "Context.{{factory}} declares an unnamed service. Give it a name and list it in declaresServices in oxlint.config.ts",
        unlisted: "Context.{{factory}} declares unlisted service {{name}}",
        unnamed: "Context.{{factory}} declares a service without a class name",
      },
    },
  }),
  unusedGrants: describePluginRule("no-unused-service-grants", {
    meta: {
      type: "problem",
      messages: {
        missing: "granted service {{name}} is not declared here",
      },
    },
  }),
} as const;

export const NAME_AND_WIRING_RULES = {
  retiredWords: describePluginRule("no-retired-words", {
    meta: {
      type: "suggestion",
      messages: {
        name: "`{{name}}` uses the retired word {{word}}",
        fileName: "file name {{fileName}} uses the retired word {{word}}",
      },
    },
    words: RETIRED_WORDS,
  }),
  vagueErrorNames: describePluginRule("no-vague-error-names", {
    errorBase: { name: "Error", declaration: "/lib.es5.d.ts" },
    meta: {
      type: "suggestion",
      messages: {
        vague: "error class {{name}} has a vague name",
      },
    },
    patterns: { VAGUE_ERROR_NAME },
  }),
  vagueFileNames: describePluginRule("no-vague-file-names", {
    meta: {
      type: "suggestion",
      messages: {
        vague: "file name {{fileName}} is {{name}}, which does not say what it does",
        vagueSuffix: "file name {{fileName}} ends in .{{suffix}}, which does not say what it does",
        index: "file name {{fileName}} is index but is not an entry",
      },
    },
    patterns: { VAGUE_FILE_NAMES, ENTRY_NAME },
  }),
  indexLogic: describePluginRule("no-index-logic", {
    meta: {
      type: "suggestion",
      messages: {
        holds: "index file holds {{kind}}",
        outsideAnExport: "index file holds {{kind}} outside an export statement",
        readsGlobal: "index file reads the global {{name}}",
      },
    },
    patterns: {
      WORD_START,
      ACRONYM,
      VOWEL_SOUND_START,
      UNDEFINED,
      EXPORTABLE_DECLARATIONS,
      WIRING_STATEMENTS,
      CONSTANT,
      METHOD_KINDS,
    },
  }),
  mismatchedServiceKeys: describePluginRule("no-mismatched-service-keys", {
    meta: {
      type: "problem",
      messages: {
        key: "the service key ends with {{suffix}}, not {{className}}",
        unknownKey: "the service key of {{className}} has no static last segment",
      },
    },
  }),
  reExports: describePluginRule("no-re-exports", {
    meta: {
      type: "suggestion",
      messages: {
        fromModule: "export from {{source}} re-exports another module",
        everything: "export * from {{source}} re-exports another module",
        namespace: "export * as {{name}} from {{source}} re-exports another module",
        importedValue: "export {{exported}} re-exports {{binding}}, imported from {{source}}",
        importedMember:
          "export {{exported}} re-exports {{member}}, a member of {{binding}} imported from {{source}}",
        initializedToImport:
          "export {{exported}} is initialized to {{binding}}, imported from {{source}}",
        initializedToMember:
          "export {{exported}} is initialized to {{member}}, a member of {{binding}} imported from {{source}}",
        importEquals: "export import {{name}} re-exports another module",
        exportAssignment: "export = replaces the module's exports",
      },
    },
    options: RE_EXPORTS_OPTIONS,
    defaultImportExport: DEFAULT_IMPORT_EXPORT,
    fileKindOverride: {
      kind: "script",
      order: 0,
      setting: ["error", { defaultExportOfAnImport: ALLOWED_IMPORT_EXPORT }],
    },
  }),
} as const;

export const SERVICE_REGISTRATION = {
  serviceRules: SERVICE_RULES,
  serviceOptions: SERVICE_OPTIONS,
} as const;

export const lintRulesForDeclaredServices = (services: readonly string[]) =>
  services.length === 0
    ? {}
    : Object.fromEntries(
        Object.values(SERVICE_RULES).map(
          ({ configKey, severity }) => [configKey, [severity, { services }]] as const,
        ),
      );
