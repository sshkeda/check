import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";
import { linesReportedByFive } from "../shared/copy-table.ts";

const helperModule = (tag: string) =>
  `export const helper = (value: string) => \`${tag} \${value}\`;\n`;

const wrapper = (request: string, tag: string, binding = "{ helper }") =>
  `import ${binding} from "${request}";\n\nexport const use = (value: string) => helper(\`${tag} \${value}\`);\n`;

const namespaceWrapper = (request: string, tag: string) =>
  `import * as tool from "${request}";\n\nexport const use = (value: string) => tool.helper(\`${tag} \${value}\`);\n`;

const bothSides = (row: string, files: Readonly<Record<string, string>>) =>
  Object.fromEntries(
    ["x", "y"].flatMap((side) =>
      Object.entries(files).map(([file, text]) => [`src/${row}/${side}/${file}`, text]),
    ),
  );

const STEPS_PAST_THE_DEPTH_LIMIT = 7;

const chainOfSteps = (steps: number, tag: string) => ({
  "step0.ts": helperModule(tag),
  ...Object.fromEntries(
    Array.from({ length: steps - 1 }, (_step, index) => [
      `step${index + 1}.ts`,
      `import { helper as next } from "./step${index}.ts";\n\nexport const helper = (value: string) => next(\`${tag} \${value}\`);\n`,
    ]),
  ),
  "use.ts": wrapper(`./step${steps - 1}.ts`, tag),
});

const CASES = [
  {
    files: {
      "src/slash/tool.ts": helperModule("h3"),
      "src/slash/tool/index.ts": helperModule("h9"),
      "src/slash/one.ts": wrapper("./tool/", "u1"),
      "src/slash/two.ts": wrapper("./tool/index.ts", "u1"),
    },
    reports: [
      {
        line: "src/slash/one.ts:3: DuplicateFunction: use has an exact copy in src/slash/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/two-modules/tool.ts": helperModule("h4"),
      "src/two-modules/tool/index.ts": helperModule("h10"),
      "src/two-modules/one.ts": wrapper("./tool/", "u2"),
      "src/two-modules/two.ts": wrapper("./tool", "u2"),
    },
    reports: [
      {
        line: "src/two-modules/one.ts:3: DuplicateFunction: use has an exact copy in src/two-modules/two.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/js-and-ts/tool.ts": helperModule("h5"),
      "src/js-and-ts/tool.js": "export const helper = (value) => value + 11;\n",
      "src/js-and-ts/first.ts": wrapper("./tool", "u3"),
      "src/js-and-ts/extension.ts": wrapper("./tool.js", "u3"),
    },
    reports: [
      {
        line: "src/js-and-ts/extension.ts:3: DuplicateFunction: use has an exact copy in src/js-and-ts/first.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/four/tool.ts": helperModule("h6"),
      "src/four/tool.js": "export const helper = (value) => value + 12;\n",
      "src/four/tool/index.ts": helperModule("h13"),
      "src/four/first.ts": wrapper("./tool", "u4"),
      "src/four/extension.ts": wrapper("./tool.js", "u4"),
      "src/four/directory.ts": wrapper("./tool/", "u4"),
      "src/four/indexed.ts": wrapper("./tool/index.ts", "u4"),
    },
    reports: [
      {
        line: "src/four/directory.ts:3: DuplicateFunction: use has exact copies in src/four/extension.ts:3, src/four/first.ts:3, and src/four/indexed.ts:3",
        reportedBy: "4.5.2 only",
      },
      {
        line: "src/four/directory.ts:3: DuplicateFunction: use has an exact copy in src/four/indexed.ts:3",
        reportedBy: "5.0 only",
      },
      {
        line: "src/four/extension.ts:3: DuplicateFunction: use has an exact copy in src/four/first.ts:3",
        reportedBy: "5.0 only",
      },
    ],
  },
  {
    files: bothSides("default-arrow", {
      "impl.ts": "export default (value: number) => value + 14;\n",
      "use.ts": wrapper("./impl.ts", "u5", "helper"),
    }),
    reports: [
      {
        line: "src/default-arrow/x/use.ts:3: DuplicateFunction: use has an exact copy in src/default-arrow/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("default-function", {
      "impl.ts": "export default function (value: number) {\n  return value + 15;\n}\n",
      "use.ts": wrapper("./impl.ts", "u6", "helper"),
    }),
    reports: [
      {
        line: "src/default-function/x/use.ts:3: DuplicateFunction: use has an exact copy in src/default-function/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/default-alias/impl.ts":
        "const actual = (value: number) => value + 16;\nexport default actual;\n",
      "src/default-alias/alias.ts": 'export { default } from "./impl.ts";\n',
      "src/default-alias/one.ts": wrapper("./impl.ts", "u7", "helper"),
      "src/default-alias/two.ts": wrapper("./alias.ts", "u7", "helper"),
    },
    reports: [
      {
        line: "src/default-alias/one.ts:3: DuplicateFunction: use has an exact copy in src/default-alias/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("namespace", {
      "impl.ts": `${helperModule("h17")}export const other = (value: number) => value + 18;\n`,
      "use.ts": namespaceWrapper("./impl.ts", "u8"),
    }),
    reports: [
      {
        line: "src/namespace/x/impl.ts:1: DuplicateFunction: helper has an exact copy in src/namespace/y/impl.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/namespace/x/impl.ts:2: DuplicateFunction: other has an exact copy in src/namespace/y/impl.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/namespace/x/use.ts:3: DuplicateFunction: use has an exact copy in src/namespace/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/namespace-member/x/impl.ts": `${helperModule("h19")}export const other = 1;\n`,
      "src/namespace-member/y/impl.ts": `${helperModule("h19")}export const other = 2;\n`,
      "src/namespace-member/x/use.ts": namespaceWrapper("./impl.ts", "u9"),
      "src/namespace-member/y/use.ts": namespaceWrapper("./impl.ts", "u9"),
    },
    reports: [
      {
        line: "src/namespace-member/x/impl.ts:1: DuplicateFunction: helper has an exact copy in src/namespace-member/y/impl.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/namespace-member/x/use.ts:3: DuplicateFunction: use has an exact copy in src/namespace-member/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/namespace-file/impl.ts": helperModule("h20"),
      "src/namespace-file/one.ts": namespaceWrapper("./impl.ts", "u10"),
      "src/namespace-file/two.ts": namespaceWrapper("./impl", "u10"),
    },
    reports: [
      {
        line: "src/namespace-file/one.ts:3: DuplicateFunction: use has an exact copy in src/namespace-file/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("star", {
      "impl.ts": helperModule("h21"),
      "barrel.ts": 'export * from "./impl.ts";\n',
      "use.ts": wrapper("./barrel.ts", "u11"),
    }),
    reports: [
      {
        line: "src/star/x/impl.ts:1: DuplicateFunction: helper has an exact copy in src/star/y/impl.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/star/x/use.ts:3: DuplicateFunction: use has an exact copy in src/star/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("star-namespace", {
      "impl.ts": helperModule("h22"),
      "barrel.ts": 'export * as tool from "./impl.ts";\n',
      "use.ts":
        'import { tool } from "./barrel.ts";\n\nexport const use = (value: number) => tool.helper(value) * 12;\n',
    }),
    reports: [
      {
        line: "src/star-namespace/x/impl.ts:1: DuplicateFunction: helper has an exact copy in src/star-namespace/y/impl.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/star-namespace/x/use.ts:3: DuplicateFunction: use has an exact copy in src/star-namespace/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/star-differs/x/impl.ts": helperModule("h23"),
      "src/star-differs/y/impl.ts": helperModule("h24"),
      "src/star-differs/x/barrel.ts": 'export * from "./impl.ts";\n',
      "src/star-differs/y/barrel.ts": 'export * from "./impl.ts";\n',
      "src/star-differs/x/use.ts": wrapper("./barrel.ts", "u13"),
      "src/star-differs/y/use.ts": wrapper("./barrel.ts", "u13"),
    },
    reports: [
      {
        line: "src/star-differs/x/use.ts:3: DuplicateFunction: use has an exact copy in src/star-differs/y/use.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: bothSides("chain", {
      "impl.ts": helperModule("h25"),
      "one.ts": 'export { helper } from "./impl.ts";\n',
      "two.ts": 'export { helper } from "./one.ts";\n',
      "use.ts": wrapper("./two.ts", "u14"),
    }),
    reports: [
      {
        line: "src/chain/x/impl.ts:1: DuplicateFunction: helper has an exact copy in src/chain/y/impl.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/chain/x/use.ts:3: DuplicateFunction: use has an exact copy in src/chain/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("cycle", {
      "one.ts": 'export { helper } from "./two.ts";\n',
      "two.ts": 'export { helper } from "./one.ts";\n',
      "use.ts": wrapper("./one.ts", "u15"),
    }),
    reports: [
      {
        line: "src/cycle/x/use.ts:3: DuplicateFunction: use has an exact copy in src/cycle/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("depth", chainOfSteps(STEPS_PAST_THE_DEPTH_LIMIT, "c26")),
    reports: [
      {
        line: "src/depth/x/step0.ts:1: DuplicateFunction: helper has an exact copy in src/depth/y/step0.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/depth/x/step1.ts:3: DuplicateFunction: helper has exact copies in src/depth/x/step2.ts:3, src/depth/x/step3.ts:3, src/depth/x/step4.ts:3, src/depth/x/step5.ts:3, src/depth/x/step6.ts:3, src/depth/y/step1.ts:3, src/depth/y/step2.ts:3, src/depth/y/step3.ts:3, src/depth/y/step4.ts:3, src/depth/y/step5.ts:3, and src/depth/y/step6.ts:3",
        reportedBy: "4.5.2 only",
      },
      {
        line: "src/depth/x/step1.ts:3: DuplicateFunction: helper has an exact copy in src/depth/y/step1.ts:3",
        reportedBy: "5.0 only",
      },
      {
        line: "src/depth/x/step2.ts:3: DuplicateFunction: helper has an exact copy in src/depth/y/step2.ts:3",
        reportedBy: "5.0 only",
      },
      {
        line: "src/depth/x/step3.ts:3: DuplicateFunction: helper has an exact copy in src/depth/y/step3.ts:3",
        reportedBy: "5.0 only",
      },
      {
        line: "src/depth/x/step4.ts:3: DuplicateFunction: helper has an exact copy in src/depth/y/step4.ts:3",
        reportedBy: "5.0 only",
      },
      {
        line: "src/depth/x/use.ts:3: DuplicateFunction: use has an exact copy in src/depth/y/use.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/alias/helper.ts": helperModule("h27"),
      "src/alias/one.ts": wrapper("@/alias/helper", "u16"),
      "src/alias/two.ts": wrapper("@/alias/helper.ts", "u16"),
      "src/alias/three.ts": wrapper("./helper.ts", "u16"),
    },
    reports: [
      {
        line: "src/alias/one.ts:3: DuplicateFunction: use has exact copies in src/alias/three.ts:3 and src/alias/two.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/aliases/a/helper.ts": helperModule("h28"),
      "src/aliases/b/helper.ts": helperModule("h29"),
      "src/aliases/a/one.ts": wrapper("@/aliases/a/helper", "u17"),
      "src/aliases/b/two.ts": wrapper("@/aliases/b/helper", "u17"),
    },
    reports: [
      {
        line: "src/aliases/a/one.ts:3: DuplicateFunction: use has an exact copy in src/aliases/b/two.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "packages/lib/package.json": '{ "name": "lib", "type": "module" }\n',
      "packages/lib/oxlint.config.ts": lintConfigSource("{}"),
      "packages/lib/src/one.ts": wrapper("../../../src/outside/shared/helper.ts", "u18"),
      "packages/lib/src/nested/two.ts": wrapper("../../../../src/outside/shared/helper.ts", "u18"),
      "packages/lib/src/three.ts": wrapper("../../../src/outside/other/helper.ts", "u18"),
      "src/outside/shared/helper.ts": helperModule("h30"),
      "src/outside/other/helper.ts": helperModule("h30"),
    },
    reports: [
      {
        line: "src/outside/other/helper.ts:1: DuplicateFunction: helper has an exact copy in src/outside/shared/helper.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "packages/lib/src/nested/two.ts:3: DuplicateFunction: use has exact copies in packages/lib/src/one.ts:3 and packages/lib/src/three.ts:3",
        reportedBy: "4.5.2 only",
      },
      {
        line: "packages/lib/src/nested/two.ts:3: DuplicateFunction: use has an exact copy in packages/lib/src/one.ts:3",
        reportedBy: "5.0 only",
      },
    ],
  },
  {
    files: {
      "src/missing/first.ts":
        'import { shared } from "./common.ts";\n\nexport const read = () => shared * 19;\n',
      "src/missing/nested/third.ts":
        'import { shared } from "../common.ts";\n\nexport const read = () => shared * 19;\n',
    },
    reports: [
      {
        line: "src/missing/first.ts:3: DuplicateFunction: read has an exact copy in src/missing/nested/third.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
] as const;

const ORDER_OF_THE_PACKAGES = ["src/", "packages/"] as const;

const packageRank = (line: string) =>
  ORDER_OF_THE_PACKAGES.findIndex((prefix) => line.startsWith(prefix));

export const followsImportedHelpersThroughTheModuleResolver = Task.make({
  name: "duplicate-functions resolves a copy's imports with the project's module resolver, so a directory request, a .js request, a tsconfig paths alias, a namespace import, export * and a default-exported expression lead to the file and helper TypeScript loads",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        "tsconfig.json": {
          compilerOptions: {
            strict: true,
            module: "Preserve",
            moduleResolution: "Bundler",
            noEmit: true,
            skipLibCheck: true,
            types: ["bun"],
            target: "ES2024",
            ...STRICT_COMPILER_OPTIONS,
            paths: { "@/*": ["./src/*"] },
          },
          include: ["**/*.ts"],
          exclude: ["node_modules", "oxlint.config.ts", "oxfmt.config.ts"],
        },
        ...Object.fromEntries(CASES.flatMap(({ files }) => Object.entries(files))),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: linesReportedByFive(CASES)
        .toSorted(
          (first, second) =>
            packageRank(first) - packageRank(second) ||
            Number(first > second) - Number(first < second),
        )
        .map((line) => `error: [duplicate-functions] ${line}`),
    });
  }),
});

const stateUse = (tag: string) =>
  `import { helper } from "./impl.ts";\n\nexport const use = (key: string) => [helper(key), "${tag}"];\n`;

const copiesOf = (tag: string, implementation: string, helperLine: number) => ({
  files: bothSides(tag, { "impl.ts": implementation, "use.ts": stateUse(tag) }),
  reports: [
    {
      line: `src/${tag}/x/impl.ts:${helperLine}: DuplicateFunction: helper has an exact copy in src/${tag}/y/impl.ts:${helperLine}`,
      reportedBy: "4.5.2 and 5.0",
    },
    {
      line: `src/${tag}/x/use.ts:3: DuplicateFunction: use has an exact copy in src/${tag}/y/use.ts:3`,
      reportedBy: "4.5.2 and 5.0",
    },
  ],
});

const SECOND_LINE = 2;
const THIRD_LINE = 3;
const FOURTH_LINE = 4;
const FIFTH_LINE = 5;

const STATE_CASES = [
  copiesOf(
    "own-map",
    'const registry = new Map<string, string>();\nexport const helper = (key: string) => registry.set(key, "own-map");\n',
    SECOND_LINE,
  ),
  copiesOf(
    "own-symbol",
    'const started = Symbol("own-symbol");\nexport const helper = (key: string) => [started, key];\n',
    SECOND_LINE,
  ),
  copiesOf(
    "own-object",
    'const counts = { total: "own-object" };\nexport const helper = (key: string) => {\n  counts.total += key;\n  return counts.total;\n};\n',
    SECOND_LINE,
  ),
  copiesOf(
    "own-pattern",
    "const PATTERN = /own-pattern/g;\nexport const helper = (key: string) => PATTERN.test(key);\n",
    SECOND_LINE,
  ),
  copiesOf(
    "own-array",
    'const routes = [{ path: "/own-array" }];\nexport const helper = (key: string) => routes.map((route) => route.path + key);\n',
    SECOND_LINE,
  ),
  copiesOf(
    "schema-call",
    'import { Schema } from "effect";\n\nconst Person = Schema.Struct({ name: Schema.String });\nexport const helper = (key: string) => [Schema.decodeUnknownSync(Person)({ name: key }), "schema-call"];\n',
    FOURTH_LINE,
  ),
  copiesOf(
    "math-max",
    'const LIMIT = Math.max(1, 2);\nexport const helper = (key: string) => [key, LIMIT, "math-max"];\n',
    SECOND_LINE,
  ),
  copiesOf(
    "member-read",
    'const config = { y: "member-read" } as const;\nconst setting = config.y;\nexport const helper = (key: string) => [key, setting];\n',
    THIRD_LINE,
  ),
  copiesOf(
    "new-instance",
    'class Point {\n  readonly x = "new-instance";\n}\nconst origin = new Point();\nexport const helper = (key: string) => [key, origin.x];\n',
    FIFTH_LINE,
  ),
  {
    files: bothSides("extends-factory", {
      "impl.ts":
        'const Factory = (tag: string) =>\n  class {\n    readonly tag = tag;\n  };\nexport class Probe extends Factory("X") {}\n',
      "use.ts":
        'import { Probe } from "./impl.ts";\n\nexport const use = (key: string) => [new Probe().tag, key, "extends-factory"];\n',
    }),
    reports: [
      {
        line: "src/extends-factory/x/impl.ts:1: DuplicateFunction: Factory has an exact copy in src/extends-factory/y/impl.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/extends-factory/x/use.ts:3: DuplicateFunction: use has an exact copy in src/extends-factory/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("imported-map", {
      "impl.ts": "export const registry = new Map<string, string>();\n",
      "use.ts":
        'import { registry } from "./impl.ts";\n\nexport const use = (key: string) => [registry.get(key), "imported-map"];\n',
    }),
    reports: [
      {
        line: "src/imported-map/x/use.ts:3: DuplicateFunction: use has an exact copy in src/imported-map/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: bothSides("class", {
      "impl.ts":
        "export class Probe {\n  static cache = new Map<string, string>();\n  read(key: string) {\n    return Probe.cache.get(key);\n  }\n}\n",
      "use.ts":
        'import { Probe } from "./impl.ts";\n\nexport const use = (key: string) => [new Probe().read(key), "class"];\n',
    }),
    reports: [
      {
        line: "src/class/x/use.ts:3: DuplicateFunction: use has an exact copy in src/class/y/use.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
] as const;

export const comparesModuleStateByItsCode = Task.make({
  name: "duplicate-functions follows every module-level const and class into its code, so two files with the same code are copies even when each makes its own Map, symbol, object, array, regular expression, call result, member read, instance or class",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: Object.fromEntries(STATE_CASES.flatMap(({ files }) => Object.entries(files))),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: linesReportedByFive(STATE_CASES)
        .toSorted((first, second) => Number(first > second) - Number(first < second))
        .map((line) => `error: [duplicate-functions] ${line}`),
    });
  }),
});
