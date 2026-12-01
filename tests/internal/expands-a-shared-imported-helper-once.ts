import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import {
  duplicateFunctionViolations,
  scriptsWithTheirFunctions,
} from "../../src/lib/tasks/lib/detect-duplicate-functions/internal/find-duplicate-functions.ts";

const WRAPPERS = 180;
const LAYERS = 4;
const HELPERS_PER_LAYER = 8;
const MOST_READS_OF_ONE_DEFINITION = 8;
const FILE_ROOT = "file:///";

const packageFileOf = (importer: string, request: string) =>
  new URL(request, `${FILE_ROOT}${importer}`).pathname.slice(1);

const helperNames = Array.from({ length: HELPERS_PER_LAYER }, (_helper, index) => `helper${index}`);

const layerSource = (layer: number) => {
  const imports =
    layer === 0 ? "" : `import { ${helperNames.join(", ")} } from "./layer-${layer - 1}.ts";\n`;
  const definitions = helperNames.map((name, index) =>
    layer === 0
      ? `const own${name} = (input: number) => input + ${index};`
      : `const own${name} = (input: number) => ${helperNames.map((called) => `${called}(input + ${index})`).join(" + ")};`,
  );
  const exports = helperNames.map((name) => `own${name} as ${name}`).join(", ");
  return `${imports}${definitions.join("\n")}\nexport { ${exports} };\n`;
};

const SOURCES = [
  ...Array.from({ length: LAYERS }, (_layer, layer) => ({
    path: `src/layer-${layer}.ts`,
    text: layerSource(layer),
  })),
  ...Array.from({ length: WRAPPERS }, (_wrapper, index) => ({
    path: `src/folder-${String(index).padStart(String(WRAPPERS).length, "0")}/use.ts`,
    text: `import { ${helperNames.join(", ")} } from "../layer-${LAYERS - 1}.ts";\nexport const run = (input: number) => ${helperNames.map((name) => `${name}(input)`).join(" + ")};\n`,
  })),
];

export const expandsASharedImportedHelperOnce = Task.make({
  name: "duplicate-functions reads the code of each helper that 180 copies import through four shared layers of eight helpers at most once for each depth it is reached at",
  run: Effect.sync(() => {
    const reads = new Map<string, number>();
    const parsed = scriptsWithTheirFunctions(SOURCES).map((file) =>
      Object.assign(file, {
        definitions: new Map(
          [...file.definitions].map(([name, definition]) => [
            name,
            {
              code: definition.code,
              get captures() {
                const read = `${file.path}:${name}`;
                reads.set(read, (reads.get(read) ?? 0) + 1);
                return definition.captures;
              },
            },
          ]),
        ),
      }),
    );
    const violations = duplicateFunctionViolations(parsed, packageFileOf);
    expect(
      violations.map(({ location, functionName, copies }) => ({
        location,
        functionName,
        copies: copies.length,
      })),
    ).toEqual([{ location: "src/folder-000/use.ts:2", functionName: "run", copies: WRAPPERS - 1 }]);
    expect(Math.max(...reads.values())).toBeLessThanOrEqual(MOST_READS_OF_ONE_DEFINITION);
  }),
});

const HELPERS_IN_A_CHAIN = 20_000;

const chainSource = (side: string) => ({
  path: `src/${side}/chain.ts`,
  text: `${Array.from({ length: HELPERS_IN_A_CHAIN }, (_helper, index) =>
    index === HELPERS_IN_A_CHAIN - 1
      ? `const step${index} = () => 1;`
      : `const step${index} = () => step${index + 1}();`,
  ).join("\n")}\nexport { step0 };\n`,
});

export const comparesALongChainOfHelpers = Task.make({
  name: "duplicate-functions compares two files that each chain 20000 helpers, each calling the next, without running out of stack while it looks for cycles",
  run: Effect.sync(() => {
    const violations = duplicateFunctionViolations(
      scriptsWithTheirFunctions([chainSource("x"), chainSource("y")]),
      packageFileOf,
    );
    expect(violations.length).toBeGreaterThan(0);
  }),
});
