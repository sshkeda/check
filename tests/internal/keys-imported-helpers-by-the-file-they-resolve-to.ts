import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { linesReportedByFive } from "../shared/copy-table.ts";

const registerWith = (verb: string) =>
  `export const register = (${verb}: (path: string, run: () => string) => void) => {\n  for (const route of routes) {\n    ${verb}(route.path, handler);\n  }\n};\n`;

const importingTool = (verb: string) =>
  `import { handler, routes } from './tool.ts';\n\n${registerWith(verb)}`;

const tool = (handler: string, paths: readonly string[]) =>
  `export const handler = () => '${handler}';\nexport const routes = [${paths.map((path) => `{ path: '${path}' }`).join(", ")}];\n`;

const HONO_ROUTER = `import type { RouterInterface } from './tool.mts'
import { routes, handler } from './tool.mts'

type Router = { add: (method: string, path: string, run: () => void) => void; match: (method: string, path: string) => unknown }

export const createHonoRouter = (name: string, router: Router): RouterInterface => {
  for (const route of routes) {
    router.add(route.method, route.path, handler)
  }
  return {
    name: \`Hono \${name}\`,
    match: (route) => {
      router.match(route.method, route.path)
    },
  }
}
`;

const HONO_TOOL = `export const handler = () => {}

export type Route = {
  method: 'GET' | 'POST'
  path: string
}

export interface RouterInterface {
  name: string
  match: (route: Route) => unknown
}

export const routes: Route[] = [
  { method: 'GET', path: '/user' },
  { method: 'GET', path: '/static/*' },
]
`;

const RENAMED_TOOL =
  "const run = () => 'renamed';\nconst list = [{ path: '/user' }];\nexport { run as handler, list as routes };\n";

const MUTABLE_TOOL =
  "export let handler = () => 'mutable';\nexport const routes = [{ path: '/user' }];\n";

const CASES = [
  {
    files: {
      "benchmarks/routers/src/hono.mts": HONO_ROUTER,
      "benchmarks/routers/src/tool.mts": HONO_TOOL,
      "benchmarks/routers-deno/src/hono.mts": HONO_ROUTER,
      "benchmarks/routers-deno/src/tool.mts": HONO_TOOL,
    },
    reports: [
      {
        line: "benchmarks/routers-deno/src/hono.mts:6: DuplicateFunction: createHonoRouter has an exact copy in benchmarks/routers/src/hono.mts:6",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "benchmarks/routers-deno/src/tool.mts:1: DuplicateFunction: handler has an exact copy in benchmarks/routers/src/tool.mts:1",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/alias/helper.ts": 'export const probe = (id: string) => ({ id, kind: "alias" });\n',
      "src/alias/one.ts":
        'import { probe } from "@/alias/helper";\n\nexport const reach = (id: string) => probe(id);\n',
      "src/alias/two.ts":
        'import { probe } from "@/alias/helper.ts";\n\nexport const reach = (id: string) => probe(id);\n',
    },
    reports: [
      {
        line: "src/alias/one.ts:3: DuplicateFunction: reach has an exact copy in src/alias/two.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/diff/x/tool.ts": tool("diff", ["/user", "/status"]),
      "src/diff/y/tool.ts": tool("diff", ["/user", "/other"]),
      "src/diff/x/use.ts": importingTool("put"),
      "src/diff/y/use.ts": importingTool("put"),
    },
    reports: [
      {
        line: "src/diff/x/tool.ts:1: DuplicateFunction: handler has an exact copy in src/diff/y/tool.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/diff/x/use.ts:3: DuplicateFunction: register has an exact copy in src/diff/y/use.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/ext/helper.ts":
        'export const probe = (id: string) => ({ id, kind: "ext" });\nexport class Probe { id = "x"; }\n',
      "src/ext/one.ts":
        'import { probe } from "./helper.ts";\n\nexport const site = (id: string) => probe(id);\n',
      "src/ext/two.ts":
        'import { probe } from "./helper";\n\nexport const site = (id: string) => probe(id);\n',
      "src/ext/three.ts":
        'import { Probe } from "./helper.ts";\n\nexport const make = () => new Probe();\n',
      "src/ext/four.ts":
        'import { Probe } from "./helper";\n\nexport const make = () => new Probe();\n',
    },
    reports: [
      {
        line: "src/ext/four.ts:3: DuplicateFunction: make has an exact copy in src/ext/three.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/ext/one.ts:3: DuplicateFunction: site has an exact copy in src/ext/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/idx/lib/index.ts": 'export const probe = (id: string) => ({ id, kind: "idx" });\n',
      "src/idx/one.ts":
        'import { probe } from "./lib";\n\nexport const locate = (id: string) => probe(id);\n',
      "src/idx/two.ts":
        'import { probe } from "./lib/index.ts";\n\nexport const locate = (id: string) => probe(id);\n',
    },
    reports: [
      {
        line: "src/idx/one.ts:3: DuplicateFunction: locate has an exact copy in src/idx/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/js/helper.ts": 'export const probe = (id: string) => ({ id, kind: "js" });\n',
      "src/js/one.ts":
        'import { probe } from "./helper.js";\n\nexport const find = (id: string) => probe(id);\n',
      "src/js/two.ts":
        'import { probe } from "./helper.ts";\n\nexport const find = (id: string) => probe(id);\n',
    },
    reports: [
      {
        line: "src/js/one.ts:3: DuplicateFunction: find has an exact copy in src/js/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/mixed/x/tool.ts": tool("mixed", ["/user"]),
      "src/mixed/x/use.ts": importingTool("attach"),
      "src/mixed/y/use.ts": `const handler = () => 'mixed';\nconst routes = [{ path: '/user' }];\n\n${registerWith("attach")}`,
    },
    reports: [
      {
        line: "src/mixed/x/tool.ts:1: DuplicateFunction: handler has an exact copy in src/mixed/y/use.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/mixed/x/use.ts:3: DuplicateFunction: register has an exact copy in src/mixed/y/use.ts:4",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/mutable/x/tool.ts": MUTABLE_TOOL,
      "src/mutable/y/tool.ts": MUTABLE_TOOL,
      "src/mutable/x/use.ts": importingTool("push"),
      "src/mutable/y/use.ts": importingTool("push"),
    },
    reports: [
      {
        line: "src/mutable/x/tool.ts:1: DuplicateFunction: handler has an exact copy in src/mutable/y/tool.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/mutable/x/use.ts:3: DuplicateFunction: register has an exact copy in src/mutable/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/reexport/x/source.ts": tool("reexport", ["/user"]),
      "src/reexport/y/source.ts": tool("reexport", ["/user"]),
      "src/reexport/x/tool.ts": "export { handler, routes } from './source.ts';\n",
      "src/reexport/y/tool.ts": "export { handler, routes } from './source.ts';\n",
      "src/reexport/x/use.ts": importingTool("append"),
      "src/reexport/y/use.ts": importingTool("append"),
    },
    reports: [
      {
        line: "src/reexport/x/source.ts:1: DuplicateFunction: handler has an exact copy in src/reexport/y/source.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/reexport/x/use.ts:3: DuplicateFunction: register has an exact copy in src/reexport/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/rel/shared/helper.ts": 'export const probe = (id: string) => ({ id, kind: "rel" });\n',
      "src/rel/one.ts":
        'import { probe } from "./shared/helper.ts";\n\nexport const site = (id: string) => probe(id).id;\n',
      "src/rel/nested/two.ts":
        'import { probe } from "../shared/helper.ts";\n\nexport const site = (id: string) => probe(id).id;\n',
    },
    reports: [
      {
        line: "src/rel/nested/two.ts:3: DuplicateFunction: site has an exact copy in src/rel/one.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/renamed/x/tool.ts": RENAMED_TOOL,
      "src/renamed/y/tool.ts": RENAMED_TOOL,
      "src/renamed/x/use.ts": importingTool("insert"),
      "src/renamed/y/use.ts": importingTool("insert"),
    },
    reports: [
      {
        line: "src/renamed/x/tool.ts:1: DuplicateFunction: run has an exact copy in src/renamed/y/tool.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/renamed/x/use.ts:3: DuplicateFunction: register has an exact copy in src/renamed/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/same/x/tool.ts": tool("same", ["/user", "/status"]),
      "src/same/y/tool.ts": tool("same", ["/user", "/status"]),
      "src/same/x/use.ts": importingTool("add"),
      "src/same/y/use.ts": importingTool("add"),
    },
    reports: [
      {
        line: "src/same/x/tool.ts:1: DuplicateFunction: handler has an exact copy in src/same/y/tool.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/same/x/use.ts:3: DuplicateFunction: register has an exact copy in src/same/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
] as const;

export const keysImportedHelpersByTheFileTheyResolveTo = Task.make({
  name: "duplicate-functions follows a copy's relative imports to the file they resolve to, so one module imported through two specifiers and two files with identical bytes are copies as in 4.5.2, while helpers with different code stay apart",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: Object.fromEntries(CASES.flatMap(({ files }) => Object.entries(files))),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: linesReportedByFive(CASES).map((line) => `error: [duplicate-functions] ${line}`),
    });
  }),
});

export const matchesImportsThatResolveToTheSameModule = Task.make({
  name: "duplicate functions match helpers that reach the same module through { Effect } from effect and * as Effect from effect/Effect, or read a member of a named subpath import resolving to the same file, and keep apart a helper whose import resolves to another module or file",
  run: Effect.gen(function* () {
    const helper =
      "const normalize = (label: string) => Effect.succeed(label.trim().toLowerCase());\n";
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        "src/order.ts": `import { Effect } from "effect";\n\n${helper}\nexport const prepareOrder = (reference: string) => normalize(reference);\n`,
        "src/account.ts": `import * as Effect from "effect/Effect";\n\n${helper}\nexport const prepareAccount = (handle: string) => normalize(handle);\n`,
        "src/stream.ts": `import * as Effect from "effect/Stream";\n\n${helper}\nexport const prepareStream = (name: string) => normalize(name);\n`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("DuplicateFunction:"))).toEqual([
      "error: [duplicate-functions] src/account.ts:3: DuplicateFunction: normalize has an exact copy in src/order.ts:3",
    ]);
    const subpathHelper = "const portOf = () => config.port + 1;\n";
    const subpathOutput = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        "package.json":
          '{ "name": "subpaths", "type": "module", "imports": { "#config": "./src/config.ts", "#other": "./src/other.ts" } }\n',
        "src/config.ts": "export const config = { port: 1 };\n",
        "src/other.ts": "export const config = { port: 2 };\n",
        "src/first.ts": `import { config } from "#config";\n\n${subpathHelper}\nexport const first = () => portOf();\n`,
        "src/second.ts": `import { config } from "#config";\n\n${subpathHelper}\nexport const second = () => portOf();\n`,
        "src/third.ts": `import { config } from "#other";\n\n${subpathHelper}\nexport const third = () => portOf();\n`,
      },
    });
    expect(subpathOutput.diagnostics.filter((line) => line.includes("DuplicateFunction:"))).toEqual(
      [
        "error: [duplicate-functions] src/first.ts:3: DuplicateFunction: portOf has an exact copy in src/second.ts:3",
      ],
    );
  }),
});

const VARIANT_KIT = {
  "node_modules/variant-kit/package.json":
    '{ "name": "variant-kit", "type": "module", "exports": { ".": { "types": "./common.d.ts", "default": "./full.js" }, "./lite": { "types": "./common.d.ts", "default": "./lite.js" }, "./same": { "types": "./common.d.ts", "default": "./lite.js" }, "./runtime": { "types": "./common.d.ts", "bun": "./bun.js", "default": "./lite.js" } } }\n',
  "node_modules/variant-kit/common.d.ts":
    "export declare function normalize(value: string): string;\n",
  "node_modules/variant-kit/full.js": 'export const normalize = (value) => "full:" + value;\n',
  "node_modules/variant-kit/lite.js": 'export const normalize = (value) => "lite:" + value;\n',
  "node_modules/variant-kit/bun.js": 'export const normalize = (value) => "bun:" + value;\n',
} as const;

const usingVariant = (request: string, name: string) =>
  `import { normalize } from "${request}";\n\nconst canonical = (value: string) => normalize(value.trim());\n\nexport const ${name} = (value: string) => canonical(value);\n`;

export const keysPackageImportsByTheFileBunLoads = Task.make({
  name: "duplicate functions key a package import by the file Bun loads, so helpers whose imports share a declaration file but load different code stay apart, and helpers whose imports load the same file match",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        ...VARIANT_KIT,
        "src/full.ts": usingVariant("variant-kit", "full"),
        "src/lite.ts": usingVariant("variant-kit/lite", "lite"),
        "src/same.ts": usingVariant("variant-kit/same", "same"),
        "src/runtime.ts": usingVariant("variant-kit/runtime", "runtime"),
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("DuplicateFunction:"))).toEqual([
      "error: [duplicate-functions] src/lite.ts:3: DuplicateFunction: canonical has an exact copy in src/same.ts:3",
    ]);
  }),
});
