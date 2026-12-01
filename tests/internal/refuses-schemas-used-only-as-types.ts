import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject } from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const PREAMBLE =
  'import { Schema } from "effect";\ndeclare const inspect: (value: unknown) => void;\n';

const typeReadSchema = (name: string) =>
  `export const ${name} = Schema.Struct({ id: Schema.String });
export const show${name} = (value: typeof ${name}.Type) => value.id;`;

const WHOLE_MODULE_READS = [
  ["passed", "PASSED", 'import * as ns from "./passed.ts";\ninspect(ns);'],
  ["defaulted", "DEFAULTED", 'import * as ns from "./defaulted.ts";\nexport default ns;'],
  ["re-exported", "RE_EXPORTED", 'import * as ns from "./re-exported.ts";\nexport { ns };'],
  ["indexed", "INDEXED", 'import * as ns from "./indexed.ts";\ninspect(ns["INDEXED"]);'],
  [
    "destructured",
    "DESTRUCTURED",
    'import * as ns from "./destructured.ts";\nconst { DESTRUCTURED } = ns;\ninspect(DESTRUCTURED);',
  ],
  ["star-as", "STAR_AS", 'export * as ns from "./star-as.ts";'],
  [
    "dynamic",
    "DYNAMIC",
    'export const load = async () => {\n  const { DYNAMIC } = await import("./dynamic.ts");\n  return Schema.decodeUnknownSync(DYNAMIC);\n};',
  ],
  ["barreled", "BARRELED", 'import * as ns from "./barrel.ts";\ninspect(ns);'],
] as const;

const exportingModule = (name: string) => `${typeReadSchema(name)}
const HIDDEN_${name} = Schema.Struct({ id: Schema.String });
export const hide${name} = (value: typeof HIDDEN_${name}.Type) => value.id;`;

const schemaSourcesIn = (directory: string, sources: Readonly<Record<string, string>>) =>
  Object.fromEntries(
    Object.entries(sources).map(([file, code]) => [`${directory}${file}`, `${PREAMBLE}${code}\n`]),
  );

export const schemaReadsAreReported = Task.make({
  name: "Check reports type-only schemas and follows value reads through consumers, aliases, exports, namespaces and composition",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        "main.ts": "export const MAIN = 1;\n",
        ...schemaSourcesIn("src/type-reads/", {
          "entry.ts": `export const ENTRY = Schema.Struct({ log: Schema.String });
export const describe = (entry: typeof ENTRY.Type) => entry.log;`,
          "encoded.ts": `const ENCODED = Schema.NumberFromString;
export const show = (encoded: typeof ENCODED.Encoded) => encoded;`,
          "whole.ts": `import { ENTRY } from "./entry.ts";
const WHOLE = Schema.Array(Schema.String).pipe(Schema.brand("Whole"));
export const keep = (whole: typeof WHOLE, entry: typeof ENTRY.Type) => [whole, entry];`,
          "imported.ts": "export const IMPORTED = Schema.Struct({ id: Schema.String });",
          "import-type.ts":
            'export const show = (value: (typeof import("./imported.ts").IMPORTED)["Type"]) => value.id;',
        }),
        ...schemaSourcesIn("src/runtime-reads/", {
          "decoded.ts": `const ENTRY = Schema.Struct({ log: Schema.String });
export const decoded = (input: unknown): typeof ENTRY.Type => Schema.decodeUnknownSync(ENTRY)(input);`,
          "encoded.ts": `const COUNT = Schema.NumberFromString;
export const encoded = (count: typeof COUNT.Type) => Schema.encodeSync(COUNT)(count);`,
          "passed.ts": `const NAME = Schema.String;
inspect(NAME);
export const show = (name: typeof NAME.Type) => name;`,
          "shorthand.ts": `const TAG = Schema.Literal("tag");
export const SCHEMAS = { TAG };
export const show = (tag: typeof TAG.Type) => tag;`,
        }),
        ...schemaSourcesIn("src/effect-apis/", {
          "codecs.ts": `const DECODED = Schema.Struct({ a: Schema.String });
const ENCODED = Schema.NumberFromString;
const GUARDED = Schema.String;
const ASSERTED = Schema.Number;
export const decode = Schema.decodeUnknownEffect(DECODED);
export const encode = Schema.encodeEffect(ENCODED);
export const isGuarded = Schema.is(GUARDED);
export const assertNumber = (input: unknown) => Schema.asserts(ASSERTED, input);
export const read = (
  decoded: typeof DECODED.Type,
  encoded: typeof ENCODED.Encoded,
  guarded: typeof GUARDED.Type,
  asserted: typeof ASSERTED.Type,
) => [decoded, encoded, guarded, asserted];`,
          "classes.ts": `const REASON = Schema.Literals(["missing", "late"]);
const NAME = Schema.String;
export class Failed extends Schema.TaggedError<Failed>()("Failed", { reason: REASON }) {}
export class Person extends Schema.Class<Person>("Person")({ name: NAME }) {}
export const describe = (reason: typeof REASON.Type, name: typeof NAME.Type) => [reason, name];`,
          "api.ts": `import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { Rpc, RpcGroup } from "effect/rpc";
const USER = Schema.Struct({ id: Schema.String });
const USER_ID = Schema.String;
const TODO = Schema.Struct({ title: Schema.String });
export const Api = HttpApi.make("api").add(
  HttpApiGroup.make("users").add(
    HttpApiEndpoint.get("user", "/users/:id", { params: { id: USER_ID }, success: USER }),
  ),
);
export const Todos = RpcGroup.make(Rpc.make("todo", { success: TODO }));
export const show = (user: typeof USER.Type, id: typeof USER_ID.Type, todo: typeof TODO.Type) => [
  user,
  id,
  todo,
];`,
          "config.ts": `import { Config } from "effect";
const PORT = Schema.NumberFromString;
export const port = Config.schema(PORT, "PORT");
export const listen = (value: typeof PORT.Type) => value;`,
        }),
        ...schemaSourcesIn("src/composition/", {
          "decoded.ts": `const LOG = Schema.Struct({ line: Schema.String });
const ENTRY = Schema.Struct({ log: LOG });
export const decoded = Schema.decodeUnknownSync(ENTRY);
export const line = (log: typeof LOG.Type) => log.line;`,
          "typed.ts": `const ENTRY = Schema.Struct({ log: Schema.String });
const LOGGED_ENTRY = Schema.Struct({ file: Schema.String, entry: ENTRY });
export const describe = (logged: typeof LOGGED_ENTRY.Type, entry: typeof ENTRY.Type) => [
  logged.file,
  entry.log,
];`,
          "recursive.ts": `interface Tree {
  readonly forest: ReadonlyArray<Tree>;
}
const TREE = Schema.Struct({
  forest: Schema.Array(Schema.suspend((): Schema.Codec<Tree> => TREE)),
});
export const show = (tree: typeof TREE.Type) => tree.forest;`,
        }),
        ...schemaSourcesIn("src/classes/", {
          "entry.ts": `export class Entry extends Schema.Class<Entry>("Entry")({ log: Schema.String }) {}
export const describe = (entry: Entry, raw: typeof Entry.Encoded) => [entry.log, raw.log];`,
          "tagged.ts": `export class Tagged extends Schema.TaggedClass<Tagged>()("Tagged", { id: Schema.String }) {}
export const show = (tagged: Tagged) => tagged.id;`,
          "typed-error.ts": `export class TypedError extends Schema.TaggedError<TypedError>()("TypedError", {}) {}
export const handle = (failure: TypedError) => failure._tag;`,
          "decoded.ts": `export class Decoded extends Schema.Class<Decoded>("Decoded")({ log: Schema.String }) {}
export const decode = (input: unknown): Decoded => Schema.decodeUnknownSync(Decoded)(input);`,
          "built.ts": `export class Built extends Schema.Class<Built>("Built")({ log: Schema.String }) {}
export const build = (): Built => new Built({ log: "built" });`,
          "failed.ts": `import { Effect } from "effect";
export class Failed extends Schema.TaggedError<Failed>()("Failed", {}) {}
export const fail = Effect.fail(new Failed());
export const handle = (failure: Failed) => failure._tag;`,
          "extended.ts": `class Base extends Schema.Class<Base>("Base")({ id: Schema.String }) {}
export class Derived extends Base {}
export const show = (base: Base) => base.id;`,
          "unused.ts":
            'export class Unused extends Schema.Class<Unused>("Unused")({ id: Schema.String }) {}',
        }),
        ...schemaSourcesIn("src/candidates/", {
          "decoder.ts": `const ENTRY = Schema.Struct({ log: Schema.String });
const decodeEntry = Schema.decodeUnknownSync(ENTRY);
export const keep = (decoded: ReturnType<typeof decodeEntry>) => decoded;`,
          "unused.ts": "export const UNUSED = Schema.Struct({ log: Schema.String });",
          "based.ts": `const BASE = Schema.Struct({ id: Schema.String });
const BRANDED = BASE.pipe(Schema.brand("Branded"));
export const keep = (branded: typeof BRANDED.Type) => branded;`,
        }),
        ...schemaSourcesIn("src/aliases/", {
          "renamed.ts": typeReadSchema("RENAMED"),
          "decode-renamed.ts": `import { RENAMED as LogEntry } from "./renamed.ts";
export const decodeRenamed = Schema.decodeUnknownSync(LogEntry);`,
          "chained.ts": typeReadSchema("CHAINED"),
          "first-barrel.ts": 'export { CHAINED as FIRST } from "./chained.ts";',
          "second-barrel.ts": 'export { FIRST as SECOND } from "./first-barrel.ts";',
          "decode-chained.ts": `import { SECOND as Chained } from "./second-barrel.ts";
export const decodeChained = Schema.decodeUnknownSync(Chained);`,
          "named-default.ts": `const NAMED_DEFAULT = Schema.Struct({ id: Schema.String });
export const show = (value: typeof NAMED_DEFAULT.Type) => value.id;
export { NAMED_DEFAULT as default };`,
          "decode-named-default.ts": `import NamedDefault from "./named-default.ts";
export const decodeNamedDefault = Schema.decodeUnknownSync(NamedDefault);`,
          "default-renamed.ts": `const DEFAULT_RENAMED = Schema.Struct({ id: Schema.String });
export const show = (value: typeof DEFAULT_RENAMED.Type) => value.id;
export { DEFAULT_RENAMED as default };`,
          "decode-default-renamed.ts": `import { default as Renamed } from "./default-renamed.ts";
export const decodeDefaultRenamed = Schema.decodeUnknownSync(Renamed);`,
          "equals.ts": typeReadSchema("EQUALS"),
          "decode-equals.ts": `import * as schemas from "./equals.ts";
import Equals = schemas.EQUALS;
export const decodeEquals = Schema.decodeUnknownSync(Equals);`,
          "typed.ts": "export const TYPED = Schema.Struct({ log: Schema.String });",
          "typed-barrel.ts": 'export { TYPED as TYPED_ENTRY } from "./typed.ts";',
          "show-typed.ts": `import { TYPED_ENTRY as Typed } from "./typed-barrel.ts";
export const showTyped = (value: typeof Typed.Type) => value.log;`,
        }),
        ...schemaSourcesIn("src/default-exports/", {
          "named.ts": `const NAMED = Schema.Struct({ id: Schema.String });
export const show = (value: typeof NAMED.Type) => value.id;
export default NAMED;`,
          "read-named.ts": `import * as named from "./named.ts";
export const decodeNamed = Schema.decodeUnknownSync(named.default);`,
          "config.ts": `const CONFIG = Schema.Struct({ port: Schema.Number });
export const describe = (config: typeof CONFIG.Type) => config.port;
export default { schema: CONFIG };`,
          "sides.ts": `const LEFT = Schema.Struct({ left: Schema.String });
const RIGHT = Schema.Struct({ right: Schema.String });
export const side = (left: typeof LEFT.Type, right: typeof RIGHT.Type) => [left, right];
export default Schema.Union([LEFT, RIGHT]);`,
        }),
        ...schemaSourcesIn("src/namespace-reads/", {
          "decoded.ts": typeReadSchema("DECODED"),
          "barrel.ts": 'export { DECODED as RENAMED } from "./decoded.ts";',
          "decode.ts": `import * as direct from "./decoded.ts";
import * as barrel from "./barrel.ts";
export const decodeDirect = Schema.decodeUnknownSync(direct.DECODED);
export const decodeBarrel = Schema.decodeUnknownSync(barrel.RENAMED);`,
          "typed.ts": "export const TYPED = Schema.Struct({ id: Schema.String });",
          "show.ts": `import * as typed from "./typed.ts";
export const show = (value: typeof typed.TYPED.Type) => value.id;`,
        }),
        ...schemaSourcesIn("src/whole-module-reads/", {
          "barrel.ts": 'export * from "./barreled.ts";',
          ...Object.fromEntries(
            WHOLE_MODULE_READS.flatMap(([file, name, reader]) => [
              [`${file}.ts`, exportingModule(name)],
              [`read-${file}.ts`, reader],
            ]),
          ),
        }),
        ...schemaSourcesIn("src/template-import/", {
          "loaded.ts": typeReadSchema("LOADED"),
          "other.ts": typeReadSchema("OTHER"),
          "load.ts": "export const load = () => import(`./loaded.ts`);",
        }),
        ...nestedCheckFiles("package-exports", {
          "package.json": {
            name: "library",
            type: "module",
            main: "./src/index.ts",
            module: "./src/index.ts",
            exports: { ".": "./src/index.ts" },
          },
          ...schemaSourcesIn("src/", {
            "index.ts": `export const PUBLIC = Schema.Struct({ id: Schema.String });
export const show = (value: typeof PUBLIC.Type) => value.id;
const LISTED = Schema.Struct({ id: Schema.String });
export { LISTED };
export const showListed = (value: typeof LISTED.Type) => value.id;
const PRIVATE = Schema.Struct({ id: Schema.String });
export const hide = (value: typeof PRIVATE.Type) => value.id;
export const local = () => {
  const PUBLIC = Schema.Number;
  return (value: typeof PUBLIC.Type) => value;
};`,
            "load.ts": "export const load = (where: string) => import(where);",
          }),
        }),
        ...nestedCheckFiles(
          "outside-project",
          schemaSourcesIn("", {
            "src/entry.ts": typeReadSchema("ENTRY"),
            "src/typed.ts": `const TYPED = Schema.Struct({ log: Schema.String });
export const showTyped = (typed: typeof TYPED.Type) => typed.log;`,
            "scripts/decode.ts": `import { ENTRY } from "../src/entry.ts";
export const decodeEntry = Schema.decodeUnknownSync(ENTRY);`,
          }),
          { include: ["src/**/*.ts"] },
        ),
      },
      undefined,
      { include: ["main.ts", "src/**/*.ts"] },
    );
    const { status, tasks, diagnostics } = yield* checkOutput({
      ...project,
      selectors: ["checker-queries"],
    });
    expect({
      status,
      tasks,
      diagnostics: diagnostics.filter(
        (line) =>
          !/^error: \[checker-queries\] [^:]+(?::\d+)?: export-placement \w+: /u.test(line) ||
          line.startsWith("error: [checker-queries] src/candidates/unused.ts:3: export-placement "),
      ),
    }).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "lint-config": "passed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [checker-queries] src/aliases/typed.ts:3: declared-uses SchemaUsedOnlyAsType: TYPED is a schema used only as a type",
        "error: [checker-queries] src/candidates/based.ts:4: declared-uses SchemaUsedOnlyAsType: BRANDED is a schema used only as a type",
        "error: [checker-queries] src/classes/entry.ts:3: declared-uses SchemaUsedOnlyAsType: Entry is a schema used only as a type",
        "error: [checker-queries] src/classes/tagged.ts:3: declared-uses SchemaUsedOnlyAsType: Tagged is a schema used only as a type",
        "error: [checker-queries] src/classes/typed-error.ts:3: declared-uses SchemaUsedOnlyAsType: TypedError is a schema used only as a type",
        "error: [checker-queries] src/composition/recursive.ts:6: declared-uses SchemaUsedOnlyAsType: TREE is a schema used only as a type",
        "error: [checker-queries] src/composition/typed.ts:4: declared-uses SchemaUsedOnlyAsType: LOGGED_ENTRY is a schema used only as a type",
        "error: [checker-queries] src/composition/typed.ts:3: declared-uses SchemaUsedOnlyAsType: ENTRY is a schema used only as a type",
        "error: [checker-queries] src/namespace-reads/typed.ts:3: declared-uses SchemaUsedOnlyAsType: TYPED is a schema used only as a type",
        "error: [checker-queries] src/template-import/other.ts:3: declared-uses SchemaUsedOnlyAsType: OTHER is a schema used only as a type",
        "error: [checker-queries] src/type-reads/encoded.ts:3: declared-uses SchemaUsedOnlyAsType: ENCODED is a schema used only as a type",
        "error: [checker-queries] src/type-reads/entry.ts:3: declared-uses SchemaUsedOnlyAsType: ENTRY is a schema used only as a type",
        "error: [checker-queries] src/type-reads/imported.ts:3: declared-uses SchemaUsedOnlyAsType: IMPORTED is a schema used only as a type",
        "error: [checker-queries] src/type-reads/whole.ts:4: declared-uses SchemaUsedOnlyAsType: WHOLE is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/barreled.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_BARRELED is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/defaulted.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_DEFAULTED is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/destructured.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_DESTRUCTURED is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/dynamic.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_DYNAMIC is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/indexed.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_INDEXED is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/passed.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_PASSED is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/re-exported.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_RE_EXPORTED is a schema used only as a type",
        "error: [checker-queries] src/whole-module-reads/star-as.ts:5: declared-uses SchemaUsedOnlyAsType: HIDDEN_STAR_AS is a schema used only as a type",
        "error: [checker-queries] src/candidates/unused.ts:3: export-placement UnusedExport: export UNUSED is used by nothing",
        "error: [checker-queries] cases/outside-project/src/entry.ts:3: declared-uses SchemaUsedOnlyAsType: ENTRY is a schema used only as a type",
        "error: [checker-queries] cases/outside-project/src/typed.ts:3: declared-uses SchemaUsedOnlyAsType: TYPED is a schema used only as a type",
        "error: [checker-queries] cases/package-exports/src/index.ts:3: declared-uses SchemaUsedOnlyAsType: PUBLIC is a schema used only as a type",
        "error: [checker-queries] cases/package-exports/src/index.ts:5: declared-uses SchemaUsedOnlyAsType: LISTED is a schema used only as a type",
        "error: [checker-queries] cases/package-exports/src/index.ts:8: declared-uses SchemaUsedOnlyAsType: PRIVATE is a schema used only as a type",
        "error: [checker-queries] cases/package-exports/src/index.ts:11: declared-uses SchemaUsedOnlyAsType: PUBLIC is a schema used only as a type",
      ],
    });
  }).pipe(Effect.scoped),
});
