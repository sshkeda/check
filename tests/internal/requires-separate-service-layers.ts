import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const IMPORTS = 'import { Context, Effect, Layer } from "effect";\n';
const STORE =
  'export class Store extends Context.Service<Store, { readonly value: number }>()("Store") {}\n';
const IMPLEMENTATION = "Layer.succeed(Store, { value: 1 })";

export const checkReportsServiceLayersOnServiceKeys = Task.make({
  name: "Check reports layers on service keys by type and permits separate layer values and factories",
  run: Effect.gen(function* () {
    const staticMembers = [
      "static layer = Layer.succeed(Store, {});",
      "static implementation = Layer.succeed(Store, {});",
      "static get layer() { return Layer.succeed(Store, {}); }",
      "static layer() { return Layer.succeed(Store, {}); }",
      "static layer = () => Layer.succeed(Store, {});",
      'static ["layer"] = Layer.succeed(Store, {});',
      "static readonly Live: Layer.Layer<Store> = Layer.succeed(Store, {});",
      "static layer: Layer.Layer<Store> | undefined = Layer.succeed(Store, {});",
      "static layer?: Layer.Layer<Store>;",
      "static layer: Layer.Layer<Store> | null = null;",
      "static get layer(): Layer.Layer<Store> | undefined { return undefined; }",
      "static layer(): Layer.Layer<Store> | undefined { return undefined; }",
      "static layer: (() => Layer.Layer<Store>) | undefined;",
      "static layer: Layer.Layer<Store> | (() => Layer.Layer<Store>) | undefined;",
    ];
    const staticSources = Object.fromEntries(
      staticMembers.map((member, index) => [
        `static-${index}.ts`,
        `${IMPORTS}export class Store extends Context.Service<Store, {}>()("Store") { ${member} }`,
      ]),
    );
    const externalSources = {
      "assigned.ts": `${IMPORTS}${STORE}Store.layer = ${IMPLEMENTATION};`,
      "computed.ts": `${IMPORTS}${STORE}Store["layer"] = ${IMPLEMENTATION};`,
      "imported.ts": `${IMPORTS}import { Store as Imported } from "./assigned.ts"; Imported.layer = Layer.succeed(Imported, { value: 1 });`,
    };
    const moduleLayers = [
      `const layer = ${IMPLEMENTATION};`,
      `export const layer = ${IMPLEMENTATION};`,
      `export const StoreLayer = ${IMPLEMENTATION};`,
      `export const StoreDefault = ${IMPLEMENTATION};`,
      `export const OtherLive = ${IMPLEMENTATION};`,
      `export const layer = () => ${IMPLEMENTATION};`,
      `export default ${IMPLEMENTATION};`,
    ];
    const operators = ["=", "??=", "||=", "&&="];
    const assignments = Object.fromEntries(
      operators.map((operator, index) => [
        `assignment-${index}.ts`,
        `import { Layer } from "effect"; import { Store as Imported } from "store-key"; Imported.layer ${operator} Layer.succeed(Imported, { value: 1 });`,
      ]),
    );
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "live.ts": `${IMPORTS}${STORE}export const StoreLive = ${IMPLEMENTATION};`,
        "export-list.ts": `${IMPORTS}${STORE}const live = ${IMPLEMENTATION}; export { live as StoreLive };`,
        "factory.ts": `${IMPORTS}${STORE}export const StoreLive = (value: number) => Layer.succeed(Store, { value });`,
        "function.ts": `${IMPORTS}${STORE}export function StoreLive(value: number) { return Layer.succeed(Store, { value }); }`,
        "alternative.ts": `${IMPORTS}${STORE}export const StoreTest = ${IMPLEMENTATION};`,
        "private-helper.ts": `${IMPORTS}${STORE}const makeStoreLayer = (value: number) => Layer.succeed(Store, { value }); export const StoreLive = makeStoreLayer(1);`,
        "private-layer.ts": `${IMPORTS}${STORE}const layer = ${IMPLEMENTATION}; export const StoreLive = layer;`,
        "key-only.ts": `${IMPORTS}${STORE}`,
        "unrelated.ts": `${IMPORTS}class Plain { static layer = Layer.empty; }`,
        "non-layer.ts": `${IMPORTS}export class Store extends Context.Service<Store, {}>()("Store") { static label = "store"; static make() { return Effect.void; } }`,
        "optional-data.ts": `${IMPORTS}export class Store extends Context.Service<Store, {}>()("Store") { static count?: number; static label: string | null = null; static get enabled(): boolean | undefined { return undefined; } }`,
        "alias.ts": `import { Context as Services, Layer as Layers } from "effect"; export class Store extends Services.Service<Store, {}>()("Store") {} export const StoreLive = Layers.succeed(Store, {});`,
        ...staticSources,
        ...externalSources,
        ...Object.fromEntries(
          moduleLayers.map((declaration, index) => [
            `named-${index}.ts`,
            `${IMPORTS}${STORE}${declaration}`,
          ]),
        ),
        "node_modules/store-key/package.json":
          '{ "name": "store-key", "type": "module", "exports": "./index.ts" }',
        "node_modules/store-key/index.ts": `${IMPORTS}export class Store extends Context.Service<Store, { readonly value: number }>()("Store") { static layer: Layer.Layer<Store> | undefined; }`,
        ...assignments,
        "logical-computed.ts":
          'import { Layer } from "effect"; import * as Keys from "store-key"; Keys.Store["layer"] ??= Layer.succeed(Keys.Store, { value: 1 });',
        "plain.ts": `${IMPORTS}export class Plain { static layer: Layer.Layer<never> | undefined; static initialize() { Plain.layer ??= Layer.empty; } }`,
        "scalar.ts": `${IMPORTS}export class Store extends Context.Service<Store, {}>()("Store") { static count?: number; static initialize() { Store.count ??= 1; } }`,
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
        "error: [checker-queries] assigned.ts:3:1: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] assignment-0.ts:1:80: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] assignment-1.ts:1:80: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] assignment-2.ts:1:80: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] assignment-3.ts:1:80: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] computed.ts:3:1: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] imported.ts:2:52: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] logical-computed.ts:1:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-0.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-1.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-10.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-11.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-12.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-13.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-2.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-3.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-4.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-5.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-6.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-7.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-8.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
        "error: [checker-queries] static-9.ts:2:68: service-layers ServiceLayerNotSeparate: Store's layer is inside the service class",
      ],
    });
  }),
});
