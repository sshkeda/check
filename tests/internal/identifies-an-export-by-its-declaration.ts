import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { linesReportedByFive } from "../shared/copy-table.ts";

const TWO_NAMES = "const target = Math.ceil;\nexport { target as first, target as second };\n";

const readerOf = (label: string, request: string, name = "helper") =>
  `import { ${name} as helper } from "${request}";\nexport const read = () => helper("${label}");\n`;

const RENAMES = 10;

const fileOf = (path: string, text: string) => [path, text] as const;

const renameChain = (directory: string) =>
  Object.fromEntries([
    fileOf(`${directory}/model.ts`, "export const helper = Math.ceil;\n"),
    fileOf(`${directory}/a.ts`, readerOf(directory, `./r${RENAMES}.ts`, `h${RENAMES}`)),
    fileOf(`${directory}/b.ts`, readerOf(directory, "./model.ts")),
    ...Array.from({ length: RENAMES }, (_rename, index) => index + 1).map((rename) =>
      fileOf(
        `${directory}/r${rename}.ts`,
        rename === 1
          ? 'export { helper as h1 } from "./model.ts";\n'
          : `export { h${rename - 1} as h${rename} } from "./r${rename - 1}.ts";\n`,
      ),
    ),
  ]);

const LAYERS = 8;

const barrelOf = (directory: string, readsTheNamespace: boolean, layer: number, side: string) => {
  const isTheBottom = layer === 0;
  const hasABackEdge = isTheBottom && !readsTheNamespace;
  const below = isTheBottom ? ["leaf"] : [`a${layer - 1}`, `b${layer - 1}`];
  const backEdge = hasABackEdge ? [`a${LAYERS - 1}`] : [];
  return fileOf(
    `${directory}/${side}${layer}.ts`,
    [...below, ...backEdge].map((file) => `export * from "./${file}.ts";\n`).join(""),
  );
};

const layeredBarrels = (directory: string, readsTheNamespace: boolean) =>
  Object.fromEntries([
    fileOf(`${directory}/leaf.ts`, "export const helper = Math.ceil;\n"),
    ...Array.from({ length: LAYERS }, (_layer, index) => index).flatMap((layer) =>
      ["a", "b"].map((side) => barrelOf(directory, readsTheNamespace, layer, side)),
    ),
    ...["one", "two"].map((reader) =>
      fileOf(
        `${directory}/${reader}.ts`,
        readsTheNamespace
          ? `import * as tool from "./a${LAYERS - 1}.ts";\nexport const values = () => Object.values(tool);\n`
          : `import { helper } from "./a${LAYERS - 1}.ts";\nexport const value = () => helper(4);\n`,
      ),
    ),
  ]);

const EXPORT_CASES = [
  {
    files: {
      "src/diamond/model.ts": TWO_NAMES,
      "src/diamond/left.ts": 'export { first as helper } from "./model.ts";\n',
      "src/diamond/right.ts": 'export { second as helper } from "./model.ts";\n',
      "src/diamond/barrel.ts": 'export * from "./left.ts";\nexport * from "./right.ts";\n',
      "src/diamond/a.ts": readerOf("diamond", "./barrel.ts"),
      "src/diamond/b.ts": readerOf("diamond", "./left.ts"),
    },
    reports: [
      {
        line: "src/diamond/a.ts:2: DuplicateFunction: read has an exact copy in src/diamond/b.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/one-barrel/model.ts": TWO_NAMES,
      "src/one-barrel/barrel.ts": 'export * from "./model.ts";\n',
      "src/one-barrel/a.ts": readerOf("one-barrel", "./barrel.ts", "first"),
      "src/one-barrel/b.ts": readerOf("one-barrel", "./barrel.ts", "second"),
    },
    reports: [
      {
        line: "src/one-barrel/a.ts:2: DuplicateFunction: read has an exact copy in src/one-barrel/b.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/two-barrels/model.ts": TWO_NAMES,
      "src/two-barrels/one.ts": 'export * from "./model.ts";\n',
      "src/two-barrels/two.ts": 'export * from "./model.ts";\n',
      "src/two-barrels/a.ts": readerOf("two-barrels", "./one.ts", "first"),
      "src/two-barrels/b.ts": readerOf("two-barrels", "./two.ts", "second"),
    },
    reports: [
      {
        line: "src/two-barrels/a.ts:2: DuplicateFunction: read has an exact copy in src/two-barrels/b.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/merged/model.ts": TWO_NAMES,
      "src/merged/left.ts": 'export { first as helper } from "./model.ts";\n',
      "src/merged/right.ts": 'export { second as helper } from "./model.ts";\n',
      "src/merged/barrel.ts": 'export * from "./left.ts";\nexport * from "./right.ts";\n',
      "src/merged/a.ts": readerOf("merged", "./barrel.ts"),
      "src/merged/b.ts": readerOf("merged", "./model.ts", "first"),
    },
    reports: [
      {
        line: "src/merged/a.ts:2: DuplicateFunction: read has an exact copy in src/merged/b.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/two-bindings/model.ts":
        "const target = Math.ceil;\nconst other = Math.ceil;\nexport { target as first, other as second };\n",
      "src/two-bindings/left.ts": 'export { first as helper } from "./model.ts";\n',
      "src/two-bindings/right.ts": 'export { second as helper } from "./model.ts";\n',
      "src/two-bindings/barrel.ts": 'export * from "./left.ts";\nexport * from "./right.ts";\n',
      "src/two-bindings/a.ts": readerOf("two-bindings", "./barrel.ts"),
      "src/two-bindings/b.ts": readerOf("two-bindings", "./model.ts", "first"),
    },
    reports: [
      {
        line: "src/two-bindings/a.ts:2: DuplicateFunction: read has an exact copy in src/two-bindings/b.ts:2",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: renameChain("src/renames"),
    reports: [
      {
        line: "src/renames/a.ts:2: DuplicateFunction: read has an exact copy in src/renames/b.ts:2",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/renamed-cycle/model.ts": "export const helper = Math.ceil;\n",
      "src/renamed-cycle/c1.ts":
        'export * from "./c2.ts";\nexport { helper as alias } from "./model.ts";\n',
      "src/renamed-cycle/c2.ts":
        'export * from "./c1.ts";\nexport { alias as renamed } from "./c1.ts";\n',
      "src/renamed-cycle/a.ts": readerOf("renamed-cycle", "./c2.ts", "renamed"),
      "src/renamed-cycle/b.ts": readerOf("renamed-cycle", "./c1.ts", "alias"),
      "src/renamed-cycle/c.ts": readerOf("renamed-cycle", "./model.ts"),
    },
    reports: [
      {
        line: "src/renamed-cycle/a.ts:2: DuplicateFunction: read has exact copies in src/renamed-cycle/b.ts:2 and src/renamed-cycle/c.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/namespace/model.ts": TWO_NAMES,
      "src/namespace/barrel.ts": 'export * from "./model.ts";\n',
      "src/namespace/a.ts":
        'import * as tool from "./barrel.ts";\nexport const values = () => Object.values(tool);\n',
      "src/namespace/b.ts":
        'import * as tool from "./model.ts";\nexport const values = () => Object.values(tool);\n',
    },
    reports: [
      {
        line: "src/namespace/a.ts:2: DuplicateFunction: values has an exact copy in src/namespace/b.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: layeredBarrels("src/layers", false),
    reports: [
      {
        line: "src/layers/one.ts:2: DuplicateFunction: value has an exact copy in src/layers/two.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: layeredBarrels("src/namespace-layers", true),
    reports: [
      {
        line: "src/namespace-layers/one.ts:2: DuplicateFunction: values has an exact copy in src/namespace-layers/two.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
] as const;

const sortedDiagnostics = (cases: Parameters<typeof linesReportedByFive>[0]) =>
  linesReportedByFive(cases)
    .toSorted((first, second) => Number(first > second) - Number(first < second))
    .map((line) => `error: [duplicate-functions] ${line}`);

export const identifiesAnExportByItsDeclaration = Task.make({
  name: "duplicate-functions identifies an export by the file and local binding that declare it, so two names for one binding, renaming chains and cycles with renames reach one value",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: Object.fromEntries(EXPORT_CASES.flatMap(({ files }) => Object.entries(files))),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: sortedDiagnostics(EXPORT_CASES),
    });
  }),
});

const nameSpaceFile = (initializer: string) =>
  `let nameSpaceContext: string | undefined = ${initializer};\nexport const getNameSpaceContext = () => nameSpaceContext;\nexport const setNameSpaceContext = (value: string) => {\n  nameSpaceContext ||= value;\n};\n`;

const JWT =
  'export function makeJwt(header: object) {\n  return Buffer.from(JSON.stringify(header)).toString("base64url");\n}\n';

const TRAFFIC_CAPACITY = 1000;
const TELEMETRY_CAPACITY = 100;

const studioFile = (capacity: number) =>
  `const studioLayer = { capacity: ${capacity} };\nexport function run(effect: (layer: { capacity: number }) => number) {\n  return effect(studioLayer);\n}\n`;

const bundleFile = (tool: string) =>
  `import { ${tool}Build } from "${tool}-tool";\nconst build = (config: string) => ${tool}Build(config);\nexport function layer(config: string) {\n  return build(config);\n}\n`;

const OPEN_SOURCE_CASES = [
  {
    files: {
      "src/jsx/base.ts": nameSpaceFile("undefined"),
      "src/jsx/dom/render.ts": nameSpaceFile("undefined"),
    },
    reports: [
      {
        line: "src/jsx/base.ts:2: DuplicateFunction: getNameSpaceContext has an exact copy in src/jsx/dom/render.ts:2",
        reportedBy: "4.5.2 and 5.0",
      },
      {
        line: "src/jsx/base.ts:3: DuplicateFunction: setNameSpaceContext has an exact copy in src/jsx/dom/render.ts:3",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
  {
    files: {
      "src/let/base.ts": nameSpaceFile("null"),
      "src/let/render.ts": nameSpaceFile('"svg"'),
    },
    reports: [
      {
        line: "src/let/base.ts:2: DuplicateFunction: getNameSpaceContext has an exact copy in src/let/render.ts:2",
        reportedBy: "4.5.2 only",
      },
      {
        line: "src/let/base.ts:3: DuplicateFunction: setNameSpaceContext has an exact copy in src/let/render.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "benchmarks/preact.ts":
        'import { renderToString } from "preact-render-to-string";\nexport const render = () => renderToString(1);\n',
      "benchmarks/react.ts":
        'import { renderToString } from "react-dom/server";\nexport const render = () => renderToString(1);\n',
    },
    reports: [
      {
        line: "benchmarks/preact.ts:2: DuplicateFunction: render has an exact copy in benchmarks/react.ts:2",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "test/studio/traffic.test.ts": studioFile(TRAFFIC_CAPACITY),
      "test/studio/telemetry.test.ts": studioFile(TELEMETRY_CAPACITY),
    },
    reports: [
      {
        line: "test/studio/telemetry.test.ts:2: DuplicateFunction: run has an exact copy in test/studio/traffic.test.ts:2",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/bun/bundle.ts": bundleFile("bun"),
      "src/esbuild/bundle.ts": bundleFile("esbuild"),
    },
    reports: [
      {
        line: "src/bun/bundle.ts:3: DuplicateFunction: layer has an exact copy in src/esbuild/bundle.ts:3",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/v3/string.ts": `import { Buffer } from "node:buffer";\n${JWT}`,
      "src/v4/string.ts": JWT,
    },
    reports: [
      {
        line: "src/v3/string.ts:2: DuplicateFunction: makeJwt has an exact copy in src/v4/string.ts:1",
        reportedBy: "4.5.2 only",
      },
    ],
  },
  {
    files: {
      "src/global/one.ts": JWT.replace("base64url", "base64"),
      "src/global/two.ts": JWT.replace("base64url", "base64"),
    },
    reports: [
      {
        line: "src/global/one.ts:1: DuplicateFunction: makeJwt has an exact copy in src/global/two.ts:1",
        reportedBy: "4.5.2 and 5.0",
      },
    ],
  },
] as const;

export const comparesTheOpenSourceCopiesThat452Reported = Task.make({
  name: "duplicate-functions reports two getters of a module let with the same initializer, as 4.5.2 did on hono, and keeps apart copies that read different packages, layers, initializers or Buffers",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: Object.fromEntries(OPEN_SOURCE_CASES.flatMap(({ files }) => Object.entries(files))),
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: sortedDiagnostics(OPEN_SOURCE_CASES),
    });
  }),
});
