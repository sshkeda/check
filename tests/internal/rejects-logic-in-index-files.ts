import { Task } from "@sshkeda/task";

import { checkRuleOutput } from "../shared/check-rule-output.ts";

export const indexFilesHoldOnlyWiring = Task.make({
  name: "no-index-logic lets index.ts and index.tsx hold only imports, import = and export import = aliases, re-exports, export as namespace, type declarations, export const declarations, export default, export = and expression statements built from the file's own bindings, undefined, member reads, calls, new, literals, negative number and bigint literals, templates, arrays, objects, spreads and TypeScript-only wrappers, so an index.ts run directly starts with a top-level call, and reports every other statement, if (import.meta.main) included, let, var and using declarations, every function, method, getter, setter, class, operator and other expression, each namespace, each declaration outside an export statement, even one a later export { } lists or a declare function, and each read of a global",
  run: checkRuleOutput("indexFilesHoldOnlyWiring", [
    {
      rule: "no-index-logic",
      valid: [
        {
          code: `import { Layer } from "effect";
import { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";

export { Reader as default } from "./internal/reader.ts";
export type { Shape } from "./internal/shape.ts";
export { plugin };
export type Size = number;
export const LIVE = Layer.mergeAll(Reader, Writer);
export const NAMES = ["reader", "writer"] as const;
export const SECOND = LIVE.pipe(Layer.provide(Reader));
export const STORE = new Store(make(1, -1, -0n, 2.5, true, false, null, undefined, /a/u));
export const CONFIG = {
  name: "store",
  sizes: [1, , ...Reader.sizes],
  nested: { on: true },
  text: \`size \${Reader.size}\`,
  ...Writer,
  [Reader.key]: Writer[Reader.key],
  plugin,
} satisfies object;
export const TYPED: number = make<number>(1)!;
export const WRAPPED = (<number>make(Reader));
export declare const DECLARED: number;
run(LIVE);
`,
          filename: "src/store/index.ts",
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport default plugin;',
          filename: "src/store/index.ts",
        },
        { code: 'export * from "./internal/make.ts";', filename: "src/store/index.ts" },
        {
          code: "export default interface Shape {\n  size: number;\n}",
          filename: "src/store/index.ts",
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const A = make(1),\n  B = make(2);',
          filename: "src/store/index.ts",
        },
        {
          code: 'import path = require("node:path");\nexport import url = require("node:url");\nexport as namespace Store;',
          filename: "src/store/index.ts",
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport = make(Reader);',
          filename: "src/store/index.ts",
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport default make(Reader);',
          filename: "src/web/index.tsx",
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nrun(make(Reader).pipe(Layer.provide(Writer)));',
          filename: "src/cli/index.ts",
        },
        {
          code: "export const run = () => (ready ? 1 : 2);\nfor (const item of items) {}",
          filename: "src/store/internal/run-the-store.ts",
        },
        { code: "export const run = () => 1;", filename: "src/store/index.js" },
      ],
      invalid: [
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const read = () => 1;',
          filename: "src/store/index.ts",
          errors: ["index file holds an arrow function expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport function read() {\n  return 1;\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds a function declaration"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport default function () {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a function declaration"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport default () => Reader;',
          filename: "src/store/index.ts",
          errors: ["index file holds an arrow function expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const PROGRAM = Layer.effect(Reader, function* () {});',
          filename: "src/store/index.ts",
          errors: ["index file holds a function expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const STORE = { read() {\n  return 1;\n}, get size() {\n  return 1;\n}, set size(value: number) {} };',
          filename: "src/store/index.ts",
          errors: [
            "index file holds a method",
            "index file holds a getter",
            "index file holds a setter",
          ],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport let SIZE = 1;\nexport var COUNT = 2;',
          filename: "src/store/index.ts",
          errors: ["index file holds a let declaration", "index file holds a var declaration"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport = () => Reader;',
          filename: "src/store/index.ts",
          errors: ["index file holds an arrow function expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport class Kept {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a class declaration"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const KEPT = class {};',
          filename: "src/store/index.ts",
          errors: ["index file holds a class expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const PICKED = ready ? Reader : Writer;',
          filename: "src/store/index.ts",
          errors: ["index file holds a conditional expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const PICKED = Reader ?? Writer;',
          filename: "src/store/index.ts",
          errors: ["index file holds a logical expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const SIZE = Reader.size + 1;',
          filename: "src/store/index.ts",
          errors: ["index file holds a binary expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const SIZE = -Reader.size;',
          filename: "src/store/index.ts",
          errors: ["index file holds a unary expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const SIZE = Reader?.size;',
          filename: "src/store/index.ts",
          errors: ["index file holds a chain expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const TAGGED = make`size`;',
          filename: "src/store/index.ts",
          errors: ["index file holds a tagged template expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const LOADED = await make(1);',
          filename: "src/store/index.ts",
          errors: ["index file holds an await expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const LOADED = import("./internal/make.ts");',
          filename: "src/store/index.ts",
          errors: ["index file holds an import expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const NESTED = make(() => 1, [ready ? 1 : 2], { size: Reader.size * 2 });',
          filename: "src/store/index.ts",
          errors: [
            "index file holds an arrow function expression",
            "index file holds a conditional expression",
            "index file holds a binary expression",
          ],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nReader.size = 1;',
          filename: "src/store/index.ts",
          errors: ["index file holds an assignment expression"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const { size } = Reader;',
          filename: "src/store/index.ts",
          errors: ["index file holds an object pattern"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport enum Mode {\n  Read,\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds a TS enum declaration"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const VIEW = <main />;',
          filename: "src/web/index.tsx",
          errors: ["index file holds a JSX element"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const HERE = import.meta.url;',
          filename: "src/store/index.ts",
          errors: ["index file holds a meta property"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nfor (const item of Reader.items) {\n  run(item);\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds a for of statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nwhile (ready) {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a while statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nswitch (ready) {\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds a switch statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\ntry {\n  run(Reader);\n} catch {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a try statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\n{\n  run(Reader);\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds a block statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nif (ready) {\n  run(Reader);\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds an if statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nif (import.meta.main) {\n  run(Reader);\n}',
          filename: "src/store/index.ts",
          errors: ["index file holds an if statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nif (import.meta.main) run(Reader);',
          filename: "src/store/index.ts",
          errors: ["index file holds an if statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nconst local = make(1);\nexport const LOCAL = local;',
          filename: "src/store/index.ts",
          errors: ["index file holds a variable declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nconst local = make(1);\nexport { local };',
          filename: "src/store/index.ts",
          errors: ["index file holds a variable declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nusing held = make(1);\nexport { held };',
          filename: "src/store/index.ts",
          errors: ["index file holds a variable declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\ntype Local = number;',
          filename: "src/store/index.ts",
          errors: ["index file holds a TS type alias declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nfunction local() {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a function declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\ndeclare function local(): void;',
          filename: "src/store/index.ts",
          errors: ["index file holds a TS declare function outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport namespace Store {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a namespace declaration"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nnamespace Local {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a namespace declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\ndeclare module "x" {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a module declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\ndeclare global {}',
          filename: "src/store/index.ts",
          errors: ["index file holds a global declaration outside an export statement"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nexport const ARGUMENTS = process.argv;',
          filename: "src/store/index.ts",
          errors: ["index file reads the global process"],
        },
        {
          code: 'import { Layer } from "effect";\nimport { make, plugin, ready, Reader, run, Store, Writer } from "./internal/make.ts";\nrun(console);',
          filename: "src/store/index.ts",
          errors: ["index file reads the global console"],
        },
      ],
    },
  ]),
});
