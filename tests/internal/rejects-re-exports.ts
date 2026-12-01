import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import {
  FORMAT_CONFIG_TEXT,
  lintConfigSource,
  makeProject,
  writtenFiles,
} from "../shared/checked-project.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

const RUN = "export const run = 1;\n";
const OWN_FORMAT_CONFIG =
  'import { FORMAT_CONFIG } from "@sshkeda/check"; export default FORMAT_CONFIG;';

const SYNTAX_FILES = {
  "src/forms/case-0/case.ts": "export const VALUE = 1;",
  "src/forms/case-1/case.ts": "const VALUE = 1; export { VALUE };",
  "src/forms/case-2/case.ts": "const VALUE = 1; export { VALUE as RENAMED };",
  "src/forms/case-3/case.ts": "export default function run() {}",
  "src/forms/case-4/case.ts": "const run = () => 1; export default run;",
  "src/forms/case-5/case.ts": 'import { make } from "./make.ts"; export const run = () => make();',
  "src/forms/case-6/case.ts":
    'import { LIMIT } from "./limits.ts"; export const DOUBLE_LIMIT = LIMIT * 2;',
  "src/forms/case-7/case.ts":
    'import type { Shape } from "./shape.ts"; export const read = (shape: Shape) => shape;',
  "src/forms/case-8/case.ts":
    'import * as values from "./values.ts"; export const FIRST = values.list[0];',
  "src/forms/case-9/case.ts": 'import { make } from "./make.ts"; export default make();',
  "src/forms/case-10/case.ts": "import Shapes = Geometry.Shapes;",
  "src/forms/case-11/case.ts": "export import Shapes = Geometry.Shapes;",
  "src/forms/case-12/case.ts":
    'import { run } from "./internal/task.ts"; export const start = run;',
  "src/forms/case-13/case.ts": 'import { VALUE } from "./values.ts"; export const ALIAS = VALUE;',
  "src/forms/case-14/case.ts":
    'import * as values from "./values.ts"; export const VALUES = values;',
  "src/forms/case-15/task.ts": 'export { run } from "./internal/task.ts";',
  "src/forms/case-16/index.ts": 'export * from "./internal/task.ts";',
  "src/forms/case-17/task.ts": 'export * as task from "./internal/task.ts";',
  "src/forms/case-18/index.ts": 'export import task = require("./internal/task.ts");',
  "src/forms/case-19/index.ts": "const run = () => 1; export = run;",
  "src/forms/case-20/case.ts": 'export { VALUE } from "./values.ts";',
  "src/forms/case-21/case.ts": 'export type { Shape } from "./shape.ts";',
  "src/forms/case-22/case.ts": 'export * from "./values.ts";',
  "src/forms/case-23/case.ts": 'export * as values from "./values.ts";',
  "src/forms/case-24/case.ts": 'import { VALUE } from "./values.ts"; export { VALUE };',
  "src/forms/case-25/case.ts":
    'import { VALUE as SOURCE } from "./values.ts"; export { SOURCE as VALUE };',
  "src/forms/case-26/case.ts": 'import type { Shape } from "./shape.ts"; export type { Shape };',
  "src/forms/case-27/case.ts": 'import * as values from "./values.ts"; export { values };',
  "src/forms/case-28/case.ts": 'import run from "./run.ts"; export default run;',
  "src/forms/case-29/case.ts":
    'import * as values from "./values.ts"; export default values.VALUE;',
  "src/forms/case-30/case.ts":
    'import * as values from "./values.ts"; export default values["VALUE"];',
  "src/forms/case-31/case.ts": 'export import values = require("./values");',
  "src/forms/case-32/case.ts": "const run = () => 1; export = run;",
  "scripts/case-0.ts": 'import { check } from "./internal/start-check.ts"; export default check;',
  "scripts/case-1.ts":
    'import * as tasks from "./internal/start-check.ts"; export default tasks.check;',
  "scripts/case-2.ts":
    'import { check } from "./internal/start-check.ts"; const ci = check; export default ci;',
  "scripts/case-3.ts": 'import { check } from "./internal/start-check.ts"; export { check };',
  "scripts/case-4.ts": 'export { check } from "./internal/start-check.ts";',
  "scripts/case-5.ts": 'export * from "./internal/start-check.ts";',
  "scripts/case-6.ts":
    'import { check } from "./internal/start-check.ts"; export const ci = check;',
  "src/members/case-0/case.ts": 'import tools = require("./tools.ts"); export { tools };',
  "src/members/case-1/case.ts":
    'import { make } from "./make.ts"; export const run = (make: () => number) => make;',
  "src/members/case-2/case.ts": 'import * as ns from "./ns.ts"; export default ns.run;',
  "src/members/case-3/case.ts": 'import { NAMES } from "./names.ts"; export default NAMES.length;',
  "src/members/case-4/case.ts": 'import { Effect } from "effect"; export default Effect.void;',
  "src/members/case-5/case.ts": 'import tools from "./tools.ts"; export default tools["run"];',
  "src/members/case-6/case.ts":
    'import { data } from "./data.ts"; export default data.items.length;',
  "src/members/case-7/case.ts":
    'import * as values from "./values.ts"; export default values.group.VALUE;',
  "src/initializers/case-0/case.ts":
    'import * as ns from "./ns.ts"; export const { run = fallback } = ns;',
  "src/initializers/case-1/case.ts":
    'import * as ns from "./ns.ts"; export const { [key]: run, ...rest } = ns;',
  "src/initializers/case-2/case.ts":
    'import { Schema } from "effect"; export const Id = Schema.String.pipe(Schema.brand("Id"));',
  "src/initializers/case-3/case.ts": 'import * as ns from "./ns.ts"; export import sub = ns.sub;',
  "src/initializers/case-4/case.ts": 'import { run } from "./run.ts"; export const started = run;',
  "src/initializers/case-5/case.ts": 'import { run } from "./run.ts"; export let started = run;',
  "src/initializers/case-6/case.ts":
    'import * as ns from "./ns.ts"; export const started = ns.run, stopped = ns["stop"];',
  "src/initializers/case-7/case.ts":
    'import * as Schema from "effect/Schema"; export const Id = Schema.String;',
  "src/initializers/case-8/case.ts":
    'import { Schema } from "effect"; export const Id = Schema.String;',
  "src/initializers/case-9/case.ts": 'import { run } from "./run.ts"; export { run as started };',
  "src/initializers/case-10/case.ts":
    'import { handler } from "./handler.ts"; export const GET = handler satisfies (request: Request) => Response;',
  "src/initializers/case-11/case.ts":
    'import * as ns from "./ns.ts"; export const started = ns.run as () => void;',
  "src/initializers/case-12/case.ts":
    'import { handler } from "./handler.ts"; export default handler satisfies Handler;',
  "src/initializers/case-13/case.ts":
    'import { handler } from "./handler.ts"; const GET = handler; export { GET };',
  "src/initializers/case-14/case.ts":
    'import * as ns from "./ns.ts"; const run = ns.run; export default run;',
  "src/initializers/case-15/case.ts":
    'import { handler } from "./handler.ts"; const first = handler; export const GET = first;',
  "src/initializers/case-16/case.ts":
    'import * as ns from "./ns.ts"; export const started = ns.group.run;',
  "src/initializers/case-17/case.ts":
    'import * as ns from "./ns.ts"; export const { run, stop: halt } = ns;',
  "src/initializers/case-18/case.ts":
    'import { TOOLS } from "./tools.ts"; export const { loud: { shout } } = TOOLS.groups;',
  "src/initializers/case-19/case.ts":
    'import { config } from "./config.ts"; export const { "a-b": VALUE } = config;',
  "src/initializers/case-20/case.ts": 'export import values = require("./values.ts");',
  "src/keys/case-0/case.ts":
    'import { LIST } from "./list.ts"; const index = 0; export const FIRST = LIST[index];',
  "src/keys/case-1/case.ts": `import * as ns from "./ns.ts"; const key = "run"; export default ns[\`\${key}\`];`,
  "src/keys/case-2/case.ts": 'import { LIST } from "./list.ts"; export const [FIRST] = LIST;',
  "src/keys/case-3/case.ts": 'import * as ns from "./ns.ts"; export default ns[+1n];',
  "src/keys/case-4/case.ts": 'import * as ns from "./ns.ts"; export default ns[0];',
  "src/keys/case-5/case.ts": 'import * as ns from "./ns.ts"; export default ns[1];',
  "src/keys/case-6/case.ts":
    'import * as ns from "./ns.ts"; export default ns[99999999999999999999];',
  "src/keys/case-7/case.ts": 'import * as ns from "./ns.ts"; export default ns[ 1e21 ];',
  "src/keys/case-8/case.ts": 'import * as ns from "./ns.ts"; export default ns[0x10];',
  "src/keys/case-9/case.ts": 'import * as ns from "./ns.ts"; export default ns[1n];',
  "src/keys/case-10/case.ts": 'import * as ns from "./ns.ts"; export default ns[-1];',
  "src/keys/case-11/case.ts": 'import * as ns from "./ns.ts"; export default ns[+1];',
  "src/keys/case-12/case.ts": 'import * as ns from "./ns.ts"; export default ns[-1n];',
  "src/keys/case-13/case.ts": 'import { LIST } from "./list.ts"; export const FIRST = LIST["0"];',
  "src/keys/case-14/case.ts":
    'import { config } from "./config.ts"; export const VALUE = config["a-b"];',
  "src/keys/case-15/case.ts": 'import { config } from "./config.ts"; export default config[`a-b`];',
  "src/keys/case-16/case.ts": String.raw`import { config } from "./config.ts"; export default config["a\"b"];`,
  "src/keys/case-17/case.ts":
    'import * as ns from "./ns.ts"; export default ns["99999999999999999999"];',
  "src/keys/case-18/case.ts": 'import * as ns from "./ns.ts"; export default ns.café;',
  "src/keys/case-19/case.ts":
    'import * as ns from "./ns.ts"; export default ns // the member\n  .run;',
  "src/keys/case-20/case.ts": 'import * as ns from "./ns.ts"; export default ns\n.run;',
  "src/keys/case-21/case.ts": 'import * as ns from "./ns.ts"; export default ns // x\n.run;',
  "src/keys/case-22/case.ts": 'import * as ns from "./ns.ts"; export default ns["a  b"];',
  "src/keys/case-23/case.ts": 'import * as ns from "./ns.ts"; export default ns[\n  "run"\n];',
  "src/keys/case-24/case.ts": 'import * as ns from "./ns.ts"; export default ns \r\n\t.run;',
  "src/keys/case-25/case.ts": 'import * as ns from "./ns.ts"; export default ns\r.run;',
  "src/keys/case-26/case.ts": 'import * as ns from "./ns.ts"; export default ns /* a */\n  .run;',
  "src/keys/case-27/case.ts": 'import { run } from "./run.ts"; export { run as "a-b" };',
  "scripts/internal/start-check.ts": "export const check = 1;\n",
  "src/oxfmt.ts": OWN_FORMAT_CONFIG,
  "src/namespace.ts": 'export * as View from "./lib/view/index.tsx";',
  "src/star/index.ts": 'export * from "./internal/value.ts";',
  "src/jobs/index.ts": 'export * as Task from "./lib/task/index.ts";',
  "src/views/index.tsx": 'export * as View from "./lib/view/index.tsx";',
};

const FORMAT_CONFIG_CASES = [
  FORMAT_CONFIG_TEXT,
  'import { lintConfig as FORMAT_CONFIG } from "@sshkeda/check"; export default FORMAT_CONFIG;',
  'import FORMAT_CONFIG from "./config.ts"; export default FORMAT_CONFIG;',
  'import { lintConfig } from "@sshkeda/check"; export default lintConfig;',
  'import { FORMAT_CONFIG } from "@sshkeda/check"; export { FORMAT_CONFIG };',
];

export const reportsReExportSyntax = Task.make({
  name: "Check reports re-export syntax, local aliases and static members with the locations and names as written",
  run: Effect.gen(function* () {
    const { status, tasks, diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ".gitignore": "node_modules\n",
        ...SYNTAX_FILES,
      },
    });
    const output = {
      status,
      tasks,
      diagnostics: diagnostics.filter(
        (line) => line.includes("sshkeda(no-re-exports):") || line.includes("ToolExited:"),
      ),
    };
    expect(output).toEqual({
      status: 1,
      tasks: {
        oxlint: "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] scripts/case-3.ts:1:61: sshkeda(no-re-exports): export check re-exports check, imported from ./internal/start-check.ts",
        "error: [oxlint] scripts/case-4.ts:1:1: sshkeda(no-re-exports): export from ./internal/start-check.ts re-exports another module",
        "error: [oxlint] scripts/case-5.ts:1:1: sshkeda(no-re-exports): export * from ./internal/start-check.ts re-exports another module",
        "error: [oxlint] scripts/case-6.ts:1:65: sshkeda(no-re-exports): export ci is initialized to check, imported from ./internal/start-check.ts",
        "error: [oxlint] src/forms/case-12/case.ts:1:56: sshkeda(no-re-exports): export start is initialized to run, imported from ./internal/task.ts",
        "error: [oxlint] src/forms/case-13/case.ts:1:51: sshkeda(no-re-exports): export ALIAS is initialized to VALUE, imported from ./values.ts",
        "error: [oxlint] src/forms/case-14/case.ts:1:53: sshkeda(no-re-exports): export VALUES is initialized to values, imported from ./values.ts",
        "error: [oxlint] src/forms/case-15/task.ts:1:1: sshkeda(no-re-exports): export from ./internal/task.ts re-exports another module",
        "error: [oxlint] src/forms/case-16/index.ts:1:1: sshkeda(no-re-exports): export * from ./internal/task.ts re-exports another module",
        "error: [oxlint] src/forms/case-17/task.ts:1:1: sshkeda(no-re-exports): export * as task from ./internal/task.ts re-exports another module",
        "error: [oxlint] src/forms/case-18/index.ts:1:8: sshkeda(no-re-exports): export import task re-exports another module",
        "error: [oxlint] src/forms/case-19/index.ts:1:22: sshkeda(no-re-exports): export = replaces the module's exports",
        "error: [oxlint] src/forms/case-20/case.ts:1:1: sshkeda(no-re-exports): export from ./values.ts re-exports another module",
        "error: [oxlint] src/forms/case-21/case.ts:1:1: sshkeda(no-re-exports): export from ./shape.ts re-exports another module",
        "error: [oxlint] src/forms/case-22/case.ts:1:1: sshkeda(no-re-exports): export * from ./values.ts re-exports another module",
        "error: [oxlint] src/forms/case-23/case.ts:1:1: sshkeda(no-re-exports): export * as values from ./values.ts re-exports another module",
        "error: [oxlint] src/forms/case-24/case.ts:1:47: sshkeda(no-re-exports): export VALUE re-exports VALUE, imported from ./values.ts",
        "error: [oxlint] src/forms/case-25/case.ts:1:57: sshkeda(no-re-exports): export VALUE re-exports SOURCE, imported from ./values.ts",
        "error: [oxlint] src/forms/case-26/case.ts:1:56: sshkeda(no-re-exports): export Shape re-exports Shape, imported from ./shape.ts",
        "error: [oxlint] src/forms/case-27/case.ts:1:49: sshkeda(no-re-exports): export values re-exports values, imported from ./values.ts",
        "error: [oxlint] src/forms/case-28/case.ts:1:29: sshkeda(no-re-exports): export default re-exports run, imported from ./run.ts",
        "error: [oxlint] src/forms/case-29/case.ts:1:40: sshkeda(no-re-exports): export default re-exports values.VALUE, a member of values imported from ./values.ts",
        'error: [oxlint] src/forms/case-30/case.ts:1:40: sshkeda(no-re-exports): export default re-exports values["VALUE"], a member of values imported from ./values.ts',
        "error: [oxlint] src/forms/case-31/case.ts:1:8: sshkeda(no-re-exports): export import values re-exports another module",
        "error: [oxlint] src/forms/case-32/case.ts:1:22: sshkeda(no-re-exports): export = replaces the module's exports",
        "error: [oxlint] src/initializers/case-10/case.ts:1:54: sshkeda(no-re-exports): export GET is initialized to handler, imported from ./handler.ts",
        "error: [oxlint] src/initializers/case-11/case.ts:1:45: sshkeda(no-re-exports): export started is initialized to ns.run, a member of ns imported from ./ns.ts",
        "error: [oxlint] src/initializers/case-12/case.ts:1:41: sshkeda(no-re-exports): export default re-exports handler, imported from ./handler.ts",
        "error: [oxlint] src/initializers/case-13/case.ts:1:71: sshkeda(no-re-exports): export GET is initialized to handler, imported from ./handler.ts",
        "error: [oxlint] src/initializers/case-14/case.ts:1:52: sshkeda(no-re-exports): export default is initialized to ns.run, a member of ns imported from ./ns.ts",
        "error: [oxlint] src/initializers/case-15/case.ts:1:77: sshkeda(no-re-exports): export GET is initialized to handler, imported from ./handler.ts",
        "error: [oxlint] src/initializers/case-16/case.ts:1:45: sshkeda(no-re-exports): export started is initialized to ns.group.run, a member of ns imported from ./ns.ts",
        "error: [oxlint] src/initializers/case-17/case.ts:1:47: sshkeda(no-re-exports): export run is initialized to ns.run, a member of ns imported from ./ns.ts",
        "error: [oxlint] src/initializers/case-17/case.ts:1:52: sshkeda(no-re-exports): export halt is initialized to ns.stop, a member of ns imported from ./ns.ts",
        "error: [oxlint] src/initializers/case-18/case.ts:1:60: sshkeda(no-re-exports): export shout is initialized to TOOLS.groups.loud.shout, a member of TOOLS imported from ./tools.ts",
        'error: [oxlint] src/initializers/case-19/case.ts:1:54: sshkeda(no-re-exports): export VALUE is initialized to config["a-b"], a member of config imported from ./config.ts',
        "error: [oxlint] src/initializers/case-20/case.ts:1:8: sshkeda(no-re-exports): export import values re-exports another module",
        "error: [oxlint] src/initializers/case-4/case.ts:1:46: sshkeda(no-re-exports): export started is initialized to run, imported from ./run.ts",
        "error: [oxlint] src/initializers/case-5/case.ts:1:44: sshkeda(no-re-exports): export started is initialized to run, imported from ./run.ts",
        "error: [oxlint] src/initializers/case-6/case.ts:1:45: sshkeda(no-re-exports): export started is initialized to ns.run, a member of ns imported from ./ns.ts",
        'error: [oxlint] src/initializers/case-6/case.ts:1:63: sshkeda(no-re-exports): export stopped is initialized to ns["stop"], a member of ns imported from ./ns.ts',
        "error: [oxlint] src/initializers/case-7/case.ts:1:55: sshkeda(no-re-exports): export Id is initialized to Schema.String, a member of Schema imported from effect/Schema",
        "error: [oxlint] src/initializers/case-8/case.ts:1:47: sshkeda(no-re-exports): export Id is initialized to Schema.String, a member of Schema imported from effect",
        "error: [oxlint] src/initializers/case-9/case.ts:1:42: sshkeda(no-re-exports): export started re-exports run, imported from ./run.ts",
        'error: [oxlint] src/keys/case-13/case.ts:1:48: sshkeda(no-re-exports): export FIRST is initialized to LIST["0"], a member of LIST imported from ./list.ts',
        'error: [oxlint] src/keys/case-14/case.ts:1:52: sshkeda(no-re-exports): export VALUE is initialized to config["a-b"], a member of config imported from ./config.ts',
        "error: [oxlint] src/keys/case-15/case.ts:1:39: sshkeda(no-re-exports): export default re-exports config[`a-b`], a member of config imported from ./config.ts",
        String.raw`error: [oxlint] src/keys/case-16/case.ts:1:39: sshkeda(no-re-exports): export default re-exports config["a\"b"], a member of config imported from ./config.ts`,
        'error: [oxlint] src/keys/case-17/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns["99999999999999999999"], a member of ns imported from ./ns.ts',
        "error: [oxlint] src/keys/case-18/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns.café, a member of ns imported from ./ns.ts",
        String.raw`error: [oxlint] src/keys/case-19/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns // the member\n  .run, a member of ns imported from ./ns.ts`,
        String.raw`error: [oxlint] src/keys/case-20/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns\n.run, a member of ns imported from ./ns.ts`,
        String.raw`error: [oxlint] src/keys/case-21/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns // x\n.run, a member of ns imported from ./ns.ts`,
        'error: [oxlint] src/keys/case-22/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns["a  b"], a member of ns imported from ./ns.ts',
        String.raw`error: [oxlint] src/keys/case-23/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns[\n  "run"\n], a member of ns imported from ./ns.ts`,
        String.raw`error: [oxlint] src/keys/case-24/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns \n${"\t"}.run, a member of ns imported from ./ns.ts`,
        String.raw`error: [oxlint] src/keys/case-25/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns\n.run, a member of ns imported from ./ns.ts`,
        String.raw`error: [oxlint] src/keys/case-26/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns /* a */\n  .run, a member of ns imported from ./ns.ts`,
        'error: [oxlint] src/keys/case-27/case.ts:1:42: sshkeda(no-re-exports): export "a-b" re-exports run, imported from ./run.ts',
        "error: [oxlint] src/members/case-2/case.ts:1:32: sshkeda(no-re-exports): export default re-exports ns.run, a member of ns imported from ./ns.ts",
        "error: [oxlint] src/members/case-3/case.ts:1:37: sshkeda(no-re-exports): export default re-exports NAMES.length, a member of NAMES imported from ./names.ts",
        "error: [oxlint] src/members/case-4/case.ts:1:34: sshkeda(no-re-exports): export default re-exports Effect.void, a member of Effect imported from effect",
        'error: [oxlint] src/members/case-5/case.ts:1:33: sshkeda(no-re-exports): export default re-exports tools["run"], a member of tools imported from ./tools.ts',
        "error: [oxlint] src/members/case-6/case.ts:1:35: sshkeda(no-re-exports): export default re-exports data.items.length, a member of data imported from ./data.ts",
        "error: [oxlint] src/members/case-7/case.ts:1:40: sshkeda(no-re-exports): export default re-exports values.group.VALUE, a member of values imported from ./values.ts",
        "error: [oxlint] src/namespace.ts:1:1: sshkeda(no-re-exports): export * as View from ./lib/view/index.tsx re-exports another module",
        "error: [oxlint] src/oxfmt.ts:1:49: sshkeda(no-re-exports): export default re-exports FORMAT_CONFIG, imported from @sshkeda/check",
        "error: [oxlint] src/star/index.ts:1:1: sshkeda(no-re-exports): export * from ./internal/value.ts re-exports another module",
      ],
    });
  }),
});

export const checksFormatConfigExports = Task.make({
  name: "Check accepts the formatter config's public export and reports other imported exports",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["bun-fmt"],
      files: Object.fromEntries(
        FORMAT_CONFIG_CASES.flatMap((code, index) =>
          Object.entries(
            nestedCheckFiles(`format-config-${index}`, {
              "oxfmt.config.ts": code,
              "src/index.ts": RUN,
            }),
          ),
        ),
      ),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "bun-fmt": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [bun-fmt] cases/format-config-1/oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
        "error: [bun-fmt] cases/format-config-2/oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
        "error: [bun-fmt] cases/format-config-3/oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
        "error: [bun-fmt] cases/format-config-4/oxfmt.config.ts: ConfigFileHoldsSomethingElse: holds something other than check's config",
      ],
    });
  }),
});

const runIndexCases = (project: {
  readonly directory: string;
  readonly taskStateDirectory: string;
}) => checkOutput({ ...project, selectors: ["checker-queries"] });

const INDEX_FIXTURE_FILES = [
  "src/a/index.ts",
  "src/a/index.tsx",
  "src/a/a.ts",
  "src/a/child/index.ts",
  "src/a/internal/a.ts",
  "src/a/internal/view.tsx",
  "src/a/internal/index.ts",
  "src/a/internal/shape.d.ts",
  "src/a/internal/legacy.js",
  "src/a/internal/data.json",
  "src/a/internal/sub/a.ts",
  "src/a/internal/sub/index.ts",
  "src/a/shared/a.ts",
  "src/a/shared/index.tsx",
  "src/a/shared/sub/a.ts",
  "src/internal/a.ts",
  "src/b/internal/x.ts",
  "src/d/internal/a.ts",
  "src/c/index.ts",
  "src/c/internal/a.ts",
  "src/e/index.ts",
  "src/e/internal/a.ts",
  "src/f/index.ts",
  "src/f/shared/a.ts",
  "src/g/index.ts",
  "src/g/internal/a.ts",
  "src/h/index.ts",
  "src/h/internal/a.ts",
  "node_modules/pkg/index.js",
  "../hoisted/index.ts",
  "packages/lib/index.ts",
] as const;

const exportFrom = (source: string) => `export { run } from "${source}";`;

export const anIndexReExportIsJudgedByTheFileItResolvesTo = Task.make({
  name: "Check judges index re-exports by their real targets, including packages, built-ins, aliases and symlinks",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const parent = path.join(yield* fileSystem.makeTempDirectoryScoped(), "node_modules");
    yield* fileSystem.makeDirectory(parent);
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      { ".gitignore": "node_modules\n" },
      undefined,
      { include: ["**/*.ts", "**/*.tsx"], exclude: ["node_modules"] },
      parent,
    );
    const { directory } = project;
    const manifests = {
      "node_modules/pkg/package.json": '{ "name": "pkg", "exports": { ".": "./index.js" } }',
      "../hoisted/package.json": '{ "name": "hoisted", "exports": { ".": "./index.ts" } }',
      "packages/lib/package.json": '{ "name": "@ws/lib", "exports": { ".": "./index.ts" } }',
      "src/c/package.json": '{ "type": "module" }',
      "src/e/internal/package.json": '{ "type": "module" }',
      "src/f/shared/package.json": '{ "type": "commonjs" }',
      "src/g/internal/package.json": '{ "sideEffects": false }',
      "src/h/internal/package.json": '{ "name": "nested" }',
    };
    for (const file of [...INDEX_FIXTURE_FILES, ...Object.keys(manifests)]) {
      yield* fileSystem.makeDirectory(path.dirname(path.join(directory, file)), {
        recursive: true,
      });
      yield* fileSystem.writeFileString(
        path.join(directory, file),
        Object.entries(manifests).find(([manifest]) => manifest === file)?.[1] ??
          "export const run = 1;\n",
      );
    }
    yield* fileSystem.symlink(
      "../../b/internal/x.ts",
      path.join(directory, "src/a/internal/link.ts"),
    );
    yield* fileSystem.symlink("../a/index.ts", path.join(directory, "src/d/index.ts"));
    yield* fileSystem.makeDirectory(path.join(directory, "node_modules/@ws"));
    yield* fileSystem.symlink("../../packages/lib", path.join(directory, "node_modules/@ws/lib"));
    const index = path.join(directory, "src/a/index.ts");
    const internalFile = path.join(directory, "src/a/internal/a.ts");
    const indexSources = [
      "./internal/a.ts",
      "./shared/a.ts",
      "./internal/view.tsx",
      "./internal/../shared/a.ts",
      "./internal//a.ts",
      "./internal/./a.ts",
      "../a/internal/a.ts",
      "./internal/a.ts/.",
      "./internal/a.ts/x/..",
      "./internal/a",
      "./internal/a.js",
      "./internal/A.ts",
      "./internal/a.ts/",
      "./internal/missing.ts",
      "missing-package",
      "bun:nope",
      "node:nope",
      "pkg/index.js",
      `/..${internalFile}`,
      `file://${internalFile}`,
      internalFile,
      "pkg",
      "hoisted",
      "@ws/lib",
      "node:fs",
      "fs",
      "bun",
      "bun:test",
      "bun:sqlite",
      "bun:fs",
      "bun:path",
      "bun:child_process",
      "./a.ts",
      "../internal/a.ts",
      "./child/index.ts",
      "./internal/../../b/internal/x.ts",
      "./shared/../a.ts",
      "./internal/link.ts",
      "./internal/sub/a.ts",
      "./internal/./sub//a.ts",
      "./shared/sub/a.ts/.",
      "./internal/index.ts",
      "./shared/index.tsx",
      "./internal/",
      "./internal",
      "./internal/.",
      "./internal/a.ts/..",
      "./internal/index.ts/x/..",
      "./internal/shape.d.ts",
      "./internal/shape",
      "./internal/legacy.js",
      "./internal/data.json",
    ];
    yield* fileSystem.writeFileString(
      index,
      [
        ...indexSources.map((source) => exportFrom(source)),
        'export { run, default } from "./internal/a.ts";',
        'export { run as start } from "./internal/missing.ts";',
        'export { run as start } from "./internal/a.ts";',
        'export { run as start } from "./a.ts";',
      ].join("\n"),
    );
    yield* writtenFiles(directory, {
      "src/a/index.tsx": 'export { type Shape, run } from "./shared/a.ts";',
      "src/c/index.ts": [exportFrom("./internal/a.ts"), exportFrom("../b/internal/x.ts")].join(
        "\n",
      ),
      "src/e/index.ts": exportFrom("./internal/a.ts"),
      "src/f/index.ts": exportFrom("./shared/a.ts"),
      "src/g/index.ts": exportFrom("./internal/a.ts"),
      "src/h/index.ts": exportFrom("./internal/a.ts"),
      "src/k/index.ts": [exportFrom("./internal/a.ts"), exportFrom("./a.ts")].join("\n"),
      "src/k/a.ts": RUN,
      "src/k/internal/a.ts": RUN,
      "src/k/internal/package.json/note.txt": "",
      "src/l/index.ts": [exportFrom("./internal/a.ts"), exportFrom("./a.ts")].join("\n"),
      "src/l/a.ts": RUN,
      "src/l/internal/a.ts": RUN,
      "src/l/package.json/note.txt": "",
      "packages/lib/tsconfig.json": { extends: "../../tsconfig.json", include: ["**/*.ts"] },
      "packages/lib/oxlint.config.ts": lintConfigSource("{}"),
      "src/h/internal/tsconfig.json": { extends: "../../../tsconfig.json", include: ["**/*.ts"] },
      "src/h/internal/oxlint.config.ts": lintConfigSource("{}"),
    });
    const output = yield* runIndexCases(project);
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] src/a/index.ts:36: import-boundaries PlainDirectoryImported: imports src/b/internal/x.ts, inside src/b/internal/, which only src/b/ may import",
        "error: [checker-queries] src/a/index.ts:38: import-boundaries PlainDirectoryImported: imports src/b/internal/x.ts, inside src/b/internal/, which only src/b/ may import",
        "error: [checker-queries] src/c/index.ts:2: import-boundaries PlainDirectoryImported: imports src/b/internal/x.ts, inside src/b/internal/, which only src/b/ may import",
        "error: [checker-queries] src/h/index.ts:1: import-boundaries ModuleInternalsImported: imports src/h/internal/a.ts, inside package src/h/internal/, from outside it",
        "error: [checker-queries] src/a/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/child/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/index.ts:53: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/a/index.ts:53: export-placement UnusedExport: export default is used by nothing",
        "error: [checker-queries] src/a/index.ts:56: export-placement UnusedExport: export start is used by nothing",
        "error: [checker-queries] src/a/index.tsx:1: export-placement UnusedExport: export Shape is used by nothing",
        "error: [checker-queries] src/a/index.tsx:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/a/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/internal/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/internal/legacy.js:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/internal/sub/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/internal/sub/index.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/a/internal/view.tsx:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/shared/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/shared/index.tsx:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/a/shared/sub/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/b/internal/x.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/c/index.ts:2: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/c/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/c/index.ts",
        "error: [checker-queries] src/d/internal/a.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/e/index.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/e/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/e/index.ts",
        "error: [checker-queries] src/f/index.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/f/shared/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/f/index.ts",
        "error: [checker-queries] src/g/index.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/g/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/g/index.ts",
        "error: [checker-queries] src/h/index.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/a/index.ts",
        "error: [checker-queries] src/k/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/k/index.ts",
        "error: [checker-queries] src/k/index.ts:2: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/k/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/k/index.ts",
        "error: [checker-queries] src/l/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/l/index.ts",
        "error: [checker-queries] src/l/index.ts:2: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/l/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/l/index.ts",
        "error: [checker-queries] src/a/index.ts:22: re-exports IndexReExportRefused: export from pkg re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:23: re-exports IndexReExportRefused: export from hoisted re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:24: re-exports IndexReExportRefused: export from @ws/lib re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:25: re-exports IndexReExportRefused: export from node:fs re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:26: re-exports IndexReExportRefused: export from fs re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:27: re-exports IndexReExportRefused: export from bun re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:28: re-exports IndexReExportRefused: export from bun:test re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:29: re-exports IndexReExportRefused: export from bun:sqlite re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:30: re-exports IndexReExportRefused: export from bun:fs re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:31: re-exports IndexReExportRefused: export from bun:path re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:32: re-exports IndexReExportRefused: export from bun:child_process re-exports a package or built-in",
        "error: [checker-queries] src/a/index.ts:33: re-exports IndexReExportRefused: export from ./a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/a/index.ts:34: re-exports IndexReExportRefused: export from ../internal/a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/a/index.ts:35: re-exports IndexReExportRefused: export from ./child/index.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/a/index.ts:36: re-exports IndexReExportRefused: export from ./internal/../../b/internal/x.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/a/index.ts:37: re-exports IndexReExportRefused: export from ./shared/../a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/a/index.ts:38: re-exports IndexReExportRefused: export from ./internal/link.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/a/index.ts:39: re-exports IndexReExportRefused: export from ./internal/sub/a.ts re-exports a file in a subdirectory of internal/",
        "error: [checker-queries] src/a/index.ts:40: re-exports IndexReExportRefused: export from ./internal/./sub//a.ts re-exports a file in a subdirectory of internal/",
        "error: [checker-queries] src/a/index.ts:41: re-exports IndexReExportRefused: export from ./shared/sub/a.ts/. re-exports a file in a subdirectory of shared/",
        "error: [checker-queries] src/a/index.ts:42: re-exports IndexReExportRefused: export from ./internal/index.ts re-exports an index file",
        "error: [checker-queries] src/a/index.ts:43: re-exports IndexReExportRefused: export from ./shared/index.tsx re-exports an index file",
        "error: [checker-queries] src/a/index.ts:44: re-exports IndexReExportRefused: export from ./internal/ re-exports an index file",
        "error: [checker-queries] src/a/index.ts:45: re-exports IndexReExportRefused: export from ./internal re-exports an index file",
        "error: [checker-queries] src/a/index.ts:46: re-exports IndexReExportRefused: export from ./internal/. re-exports an index file",
        "error: [checker-queries] src/a/index.ts:47: re-exports IndexReExportRefused: export from ./internal/a.ts/.. re-exports an index file",
        "error: [checker-queries] src/a/index.ts:48: re-exports IndexReExportRefused: export from ./internal/index.ts/x/.. re-exports an index file",
        "error: [checker-queries] src/a/index.ts:49: re-exports IndexReExportRefused: export from ./internal/shape.d.ts re-exports a declaration file",
        "error: [checker-queries] src/a/index.ts:50: re-exports IndexReExportRefused: export from ./internal/shape re-exports a declaration file",
        "error: [checker-queries] src/a/index.ts:51: re-exports IndexReExportRefused: export from ./internal/legacy.js re-exports a file without a .ts or .tsx extension",
        "error: [checker-queries] src/a/index.ts:52: re-exports IndexReExportRefused: export from ./internal/data.json re-exports a file without a .ts or .tsx extension",
        "error: [checker-queries] src/a/index.ts:55: re-exports IndexReExportRefused: export from ./internal/a.ts renames run to start",
        "error: [checker-queries] src/a/index.ts:56: re-exports IndexReExportRefused: export from ./a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/c/index.ts:2: re-exports IndexReExportRefused: export from ../b/internal/x.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/h/index.ts:1: re-exports IndexReExportRefused: export from ./internal/a.ts re-exports a package or built-in",
        "error: [checker-queries] src/k/index.ts:2: re-exports IndexReExportRefused: export from ./a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/l/index.ts:2: re-exports IndexReExportRefused: export from ./a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/h/internal/a.ts:1: export-placement UnusedExport: export run is used by nothing",
      ],
    });
  }).pipe(Effect.scoped),
});

export const anIndexMayExportAChildModuleNamespace = Task.make({
  name: "Check accepts namespaces of child module indexes that expose their own unrenamed internal exports",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      { ".gitignore": "node_modules\n" },
      undefined,
      { include: ["**/*.ts", "**/*.tsx"], exclude: ["node_modules"] },
    );
    const { directory } = project;
    yield* writtenFiles(directory, {
      "package.json": '{"name":"namespace-sample"}',
      "src/index.ts": "",
      "src/lib/task/index.ts": 'export { make, run } from "./internal/task.ts";',
      "src/lib/task/internal/task.ts": "export const make = () => 1; export const run = () => 2;",
      "src/lib/renamed/index.ts": 'export { make as create } from "./internal/task.ts";',
      "src/lib/renamed/internal/task.ts": "export const make = () => 1;",
      "src/lib/everything/index.ts": 'export * from "./internal/task.ts";',
      "src/lib/everything/internal/task.ts": "export const make = () => 1;",
      "src/lib/logic/index.ts": "export const make = () => 1;",
      "src/sibling/index.ts": 'export { make } from "./internal/task.ts";',
      "src/sibling/internal/task.ts": "export const make = () => 1;",
      "src/lib/task/lib/deeper/index.ts": 'export { make } from "./internal/task.ts";',
      "src/lib/task/lib/deeper/internal/task.ts": "export const make = () => 1;",
      "src/lib/view/index.tsx": 'export { make } from "./internal/view.ts";',
      "src/lib/view/internal/view.ts": "export const make = () => 1;",
      "src/lib/climbs/index.ts": 'export { make } from "./internal/../shared/task.ts";',
      "src/lib/climbs/internal/a.ts": "export const run = () => 1;",
      "src/lib/climbs/shared/task.ts": "export const make = () => 1;",
      "src/lib/linked/index.ts": 'export { make } from "./internal/task.ts";',
      "src/lib/linked/internal/a.ts": "export const run = () => 1;",
      "src/lib/linked/shared/task.ts": "export const make = () => 1;",
    });
    yield* fileSystem.symlink(
      "../shared/task.ts",
      path.join(directory, "src/lib/linked/internal/task.ts"),
    );
    yield* fileSystem.writeFileString(
      path.join(directory, "src/index.ts"),
      [
        'export * as Task from "./lib/task/index.ts";',
        'export * from "./lib/task/index.ts";',
        'export * as View from "./lib/view/index.tsx";',
        ...[
          "./lib/task/internal/task.ts",
          "./lib/renamed/index.ts",
          "./lib/everything/index.ts",
          "./lib/logic/index.ts",
          "./sibling/index.ts",
          "./lib/task/lib/deeper/index.ts",
          "./lib/climbs/index.ts",
          "./lib/linked/index.ts",
        ].map((source) => `export * as Task from "${source}";`),
      ].join("\n"),
    );
    yield* writtenFiles(directory, {
      "src/index.tsx": 'export * as View from "./lib/view/index.tsx";',
    });
    const output = yield* runIndexCases(project);
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] src/index.ts:4: import-boundaries ModuleInternalsImported: imports src/lib/task/internal/task.ts, inside module src/lib/task/, from outside it",
        "error: [checker-queries] src/index.ts:9: import-boundaries ModuleInternalsImported: imports src/lib/task/lib/deeper/index.ts, inside module src/lib/task/, from outside it",
        "error: [checker-queries] src/index.ts:11: export-placement UnusedExport: export Task is used by nothing",
        "error: [checker-queries] src/index.ts:3: export-placement UnusedExport: export View is used by nothing",
        "error: [checker-queries] src/index.tsx:1: export-placement UnusedExport: export View is used by nothing",
        "error: [checker-queries] src/lib/climbs/index.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/climbs/internal/a.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/lib/climbs/shared/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/lib/climbs/index.ts",
        "error: [checker-queries] src/lib/everything/internal/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/lib/everything/index.ts",
        "error: [checker-queries] src/lib/linked/index.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/linked/internal/a.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/lib/linked/shared/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/lib/linked/index.ts",
        "error: [checker-queries] src/lib/logic/index.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/renamed/index.ts:1: export-placement UnusedExport: export create is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/renamed/internal/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/lib/renamed/index.ts",
        "error: [checker-queries] src/lib/task/index.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/task/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/task/internal/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/task/internal/task.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/task/lib/deeper/index.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/task/lib/deeper/internal/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/lib/task/lib/deeper/index.ts",
        "error: [checker-queries] src/lib/view/index.tsx:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/lib/view/internal/view.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/lib/view/index.tsx",
        "error: [checker-queries] src/sibling/index.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] src/sibling/internal/task.ts:1: export-placement UnusedExport: export make is used only by unreached code, such as src/sibling/index.ts",
        "error: [checker-queries] src/index.ts:4: re-exports IndexReExportRefused: export * as Task from ./lib/task/internal/task.ts re-exports another module",
        "error: [checker-queries] src/index.ts:5: re-exports IndexReExportRefused: export * as Task from ./lib/renamed/index.ts re-exports another module",
        "error: [checker-queries] src/index.ts:6: re-exports IndexReExportRefused: export * as Task from ./lib/everything/index.ts re-exports another module",
        "error: [checker-queries] src/index.ts:7: re-exports IndexReExportRefused: export * as Task from ./lib/logic/index.ts re-exports another module",
        "error: [checker-queries] src/index.ts:8: re-exports IndexReExportRefused: export * as Task from ./sibling/index.ts re-exports another module",
        "error: [checker-queries] src/index.ts:9: re-exports IndexReExportRefused: export * as Task from ./lib/task/lib/deeper/index.ts re-exports another module",
        "error: [checker-queries] src/index.ts:10: re-exports IndexReExportRefused: export * as Task from ./lib/climbs/index.ts re-exports another module",
        "error: [checker-queries] src/index.ts:11: re-exports IndexReExportRefused: export * as Task from ./lib/linked/index.ts re-exports another module",
        "error: [checker-queries] src/lib/renamed/index.ts:1: re-exports IndexReExportRefused: export from ./internal/task.ts renames make to create",
      ],
    });
  }).pipe(Effect.scoped),
});

const NAMESPACED_CHILD_MODULE = {
  "src/lib/task/index.ts": 'export { run } from "./internal/task.ts";\n',
  "src/lib/task/internal/task.ts": RUN,
  "src/lib/jobs/index.ts": 'export * as Task from "./lib/task/index.ts";\n',
  "src/lib/jobs/lib/task/index.ts": 'export { run } from "./internal/task.ts";\n',
  "src/lib/jobs/lib/task/internal/task.ts": RUN,
  "src/index.ts": 'export * as Task from "./lib/task/index.ts";\n',
};

export const checksEveryIndexAndSkipsGeneratedIndexes = Task.make({
  name: "Check judges each index, exempts generated indexes, and accepts child namespaces with or without a package entry",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("exports-entry", {
          ...NAMESPACED_CHILD_MODULE,
          "package.json": {
            name: "exports-entry",
            type: "module",
            exports: { ".": "./src/index.ts" },
          },
        }),
        ...nestedCheckFiles("main-entry", NAMESPACED_CHILD_MODULE),
        ...nestedCheckFiles("no-entry", {
          ...NAMESPACED_CHILD_MODULE,
          "package.json": { name: "no-entry", type: "module" },
        }),
        ...nestedCheckFiles("judged-indexes", {
          "package.json": { name: "judged-indexes", type: "module" },
          "src/m/index.ts":
            'export { run } from "./internal/a.ts";\nexport { run as start } from "./a.ts";\n',
          "src/m/internal/a.ts": RUN,
          "src/m/a.ts": RUN,
          "src/n/index.ts":
            'export { run as start } from "./internal/a.ts";\nexport * as M from "../m/index.ts";\n',
          "src/n/internal/a.ts": RUN,
          "src/other.ts": 'export { run } from "./m/a.ts";\n',
        }),
        ...nestedCheckFiles(
          "generated-index",
          {
            "src/index.ts": 'export { run } from "./generated.ts";\n',
            "src/generated.ts": RUN,
            "src/m/index.ts": 'export { run } from "./a.ts";\n',
            "src/m/a.ts": RUN,
          },
          { lintConfig: '{ "src/index.ts": { permissions: ["isGeneratedByATool"] } }' },
        ),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/exports-entry/src/lib/jobs/index.ts:1: export-placement UnusedExport: export Task is used by nothing",
        "error: [checker-queries] cases/exports-entry/src/lib/jobs/lib/task/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/jobs/index.ts",
        "error: [checker-queries] cases/exports-entry/src/lib/jobs/lib/task/internal/task.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/jobs/lib/task/index.ts",
        "error: [checker-queries] cases/generated-index/src/m/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/m/index.ts",
        "error: [checker-queries] cases/generated-index/src/m/index.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] cases/generated-index/src/generated.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/generated-index/src/m/index.ts:1: re-exports IndexReExportRefused: export from ./a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] cases/judged-indexes/src/other.ts:1: import-boundaries ModuleInternalsImported: imports src/m/a.ts, inside module src/m/, from outside it",
        "error: [checker-queries] cases/judged-indexes/src/m/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/m/index.ts",
        "error: [checker-queries] cases/judged-indexes/src/m/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/n/index.ts",
        "error: [checker-queries] cases/judged-indexes/src/m/index.ts:2: export-placement UnusedExport: export start is used only by unreached code, such as src/n/index.ts",
        "error: [checker-queries] cases/judged-indexes/src/m/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/m/index.ts",
        "error: [checker-queries] cases/judged-indexes/src/n/index.ts:1: export-placement UnusedExport: export start is used by nothing",
        "error: [checker-queries] cases/judged-indexes/src/n/index.ts:2: export-placement UnusedExport: export M is used by nothing",
        "error: [checker-queries] cases/judged-indexes/src/n/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/n/index.ts",
        "error: [checker-queries] cases/judged-indexes/src/other.ts:1: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] cases/judged-indexes/src/m/index.ts:2: re-exports IndexReExportRefused: export from ./a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] cases/judged-indexes/src/n/index.ts:1: re-exports IndexReExportRefused: export from ./internal/a.ts renames run to start",
        "error: [checker-queries] cases/judged-indexes/src/n/index.ts:2: re-exports IndexReExportRefused: export * as M from ../m/index.ts re-exports another module",
        "error: [checker-queries] cases/main-entry/src/lib/jobs/index.ts:1: export-placement UnusedExport: export Task is used by nothing",
        "error: [checker-queries] cases/main-entry/src/lib/jobs/lib/task/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/jobs/index.ts",
        "error: [checker-queries] cases/main-entry/src/lib/jobs/lib/task/internal/task.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/jobs/lib/task/index.ts",
        "error: [checker-queries] cases/no-entry/src/index.ts:1: export-placement UnusedExport: export Task is used by nothing",
        "error: [checker-queries] cases/no-entry/src/lib/jobs/index.ts:1: export-placement UnusedExport: export Task is used by nothing",
        "error: [checker-queries] cases/no-entry/src/lib/jobs/lib/task/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/jobs/index.ts",
        "error: [checker-queries] cases/no-entry/src/lib/jobs/lib/task/internal/task.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/jobs/lib/task/index.ts",
        "error: [checker-queries] cases/no-entry/src/lib/task/index.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/index.ts",
        "error: [checker-queries] cases/no-entry/src/lib/task/internal/task.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/lib/task/index.ts",
      ],
    });
  }),
});

export const resolvesIndexesWithinTheGitCheckout = Task.make({
  name: "Check judges index re-exports within Git even with a malformed manifest above the checkout",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const parent = yield* fileSystem.realPath(yield* fileSystem.makeTempDirectoryScoped());
    yield* writtenFiles(parent, { "package.json": "{ broken\n" });
    const project = yield* makeProject(
      STRICT_COMPILER_OPTIONS,
      {
        ".gitignore": "node_modules\noxlint.config.ts\n",
        "package.json": { private: true },
        "src/package.json": { type: "module" },
        "lib/a.ts": RUN,
        "src/other/a.ts": RUN,
        "src/m/internal/a.ts": RUN,
        "src/m/index.ts": [
          exportFrom("./internal/a.ts"),
          exportFrom("../../lib/a.ts"),
          exportFrom("../other/a.ts"),
        ].join("\n"),
      },
      undefined,
      { exclude: ["node_modules", "oxlint.config.ts"] },
      parent,
    );
    const output = yield* checkOutput({
      ...project,
      selectors: ["checker-queries"],
      paths: [[parent, "<parent>"]],
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        'error: Expected string but found "broken"',
        "    at <parent>/package.json:1:3",
        'error: Expected string but found "broken"',
        "    at <parent>/package.json:1:3",
        "error: [checker-queries] lib/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/m/index.ts",
        "error: [checker-queries] src/m/index.ts:3: export-placement UnusedExport: export run is used by nothing",
        "error: [checker-queries] src/m/internal/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/m/index.ts",
        "error: [checker-queries] src/other/a.ts:1: export-placement UnusedExport: export run is used only by unreached code, such as src/m/index.ts",
        "error: [checker-queries] src/m/index.ts:2: re-exports IndexReExportRefused: export from ../../lib/a.ts re-exports a file outside this index's own internal/ and shared/",
        "error: [checker-queries] src/m/index.ts:3: re-exports IndexReExportRefused: export from ../other/a.ts re-exports a file outside this index's own internal/ and shared/",
      ],
    });
  }).pipe(Effect.scoped),
});
