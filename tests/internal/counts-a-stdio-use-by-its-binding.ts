import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { encodeFixtureJson, lintConfigSource } from "../shared/checked-project.ts";

const TERMINAL = "writesToTheTerminal";
const CONFIG = "readsConfig";

const UNRESOLVED = "// @ts-expect-error the package is not installed\n";
const PLATFORM = 'type Platform = Pick<typeof import("effect"), "Config" | "Stdio">;\n\n';

const ADAPTER_PACKAGES = {
  "node_modules/app-services/package.json": {
    name: "app-services",
    type: "module",
    exports: { types: "./index.d.ts", default: "./index.js" },
  },
  "node_modules/app-services/index.js": 'export { Stdio, Config } from "effect";\n',
  "node_modules/app-services/index.d.ts":
    'export declare const Stdio: typeof import("effect/Stdio");\nexport declare const Config: typeof import("effect/Config");\n',
  "node_modules/app-two/package.json": {
    name: "app-two",
    type: "module",
    exports: { types: "./index.d.ts", default: "./index.js" },
  },
  "node_modules/app-two/index.js": 'export { Stdio, Config } from "./inner.js";\n',
  "node_modules/app-two/inner.js": 'export { Stdio, Config } from "effect";\n',
  "node_modules/app-two/index.d.ts": 'export { Stdio, Config } from "./inner.js";\n',
  "node_modules/app-two/inner.d.ts":
    'export declare const Stdio: typeof import("effect/Stdio");\nexport declare const Config: typeof import("effect/Config");\n',
  "node_modules/app-optional/package.json": {
    name: "app-optional",
    type: "module",
    exports: { types: "./index.d.ts", default: "./index.js" },
  },
  "node_modules/app-optional/index.js": 'export { Stdio, Config } from "effect";\n',
  "node_modules/app-optional/index.d.ts":
    'export declare const Stdio: typeof import("effect/Stdio") | undefined;\nexport declare const Config: typeof import("effect/Config") | undefined;\n',
} as const;

const ROWS = [
  {
    row: "imported-directly",
    permission: TERMINAL,
    source: 'import { Stdio } from "effect";\n\nexport const SERVICE = Stdio.Stdio;\n',
    grantUnused: "neither",
  },
  {
    row: "imported-renamed",
    permission: TERMINAL,
    source:
      'import { Stdio as Terminal } from "effect";\n\nexport const SERVICE = Terminal.Stdio;\n',
    grantUnused: "neither",
  },
  {
    row: "through-a-namespace",
    permission: TERMINAL,
    source: 'import * as Fx from "effect";\n\nexport const SERVICE = Fx.Stdio.Stdio;\n',
    grantUnused: "neither",
  },
  {
    row: "re-exported",
    permission: TERMINAL,
    source: 'import { Stdio } from "../barrel.ts";\n\nexport const SERVICE = Stdio.Stdio;\n',
    grantUnused: "neither",
  },
  {
    row: "local-const",
    permission: TERMINAL,
    source: 'const Stdio = { stdout: "preview" };\n\nexport const PREVIEW = Stdio.stdout;\n',
    grantUnused: "5.0 only",
  },
  {
    row: "local-class",
    permission: TERMINAL,
    source:
      'class Stdio {\n  static readonly stdout = "preview";\n}\n\nexport const PREVIEW = Stdio.stdout;\n',
    grantUnused: "5.0 only",
  },
  {
    row: "parameter",
    permission: TERMINAL,
    source: "export const preview = (Stdio: { readonly stdout: string }) => Stdio.stdout;\n",
    grantUnused: "5.0 only",
  },
  {
    row: "adapter-config",
    permission: CONFIG,
    source:
      'import { Config } from "app-services";\n\nexport const readHost = () => Config.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "adapter-stdio",
    permission: TERMINAL,
    source:
      'import { Stdio } from "app-services";\n\nexport const terminalLayer = () => Stdio.layerTest({});\n',
    grantUnused: "neither",
  },
  {
    row: "adapter-two-files-config",
    permission: CONFIG,
    source:
      'import { Config } from "app-two";\n\nexport const readHost = () => Config.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "adapter-two-files-stdio",
    permission: TERMINAL,
    source:
      'import { Stdio } from "app-two";\n\nexport const terminalLayer = () => Stdio.layerTest({});\n',
    grantUnused: "neither",
  },
  {
    row: "adapter-aliased-const-stdio",
    permission: TERMINAL,
    source:
      'import { Stdio } from "app-services";\n\nconst Terminal = Stdio;\n\nexport const terminalLayer = () => Terminal.layerTest({});\n',
    grantUnused: "neither",
  },
  {
    row: "adapter-renamed-config",
    permission: CONFIG,
    source:
      'import { Config as Settings } from "app-services";\n\nexport const readHost = () => Settings.String("HOST");\n',
    grantUnused: "4.5.2 only",
  },
  {
    row: "namespace-re-export-config",
    permission: CONFIG,
    source:
      'import { Config } from "../config-namespace.ts";\n\nexport const readHost = () => Config.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "namespace-re-export-renamed-config",
    permission: CONFIG,
    source:
      'import { Config as Settings } from "../config-namespace.ts";\n\nexport const readHost = () => Settings.String("HOST");\n',
    grantUnused: "4.5.2 only",
  },
  {
    row: "renamed-effect-import-config",
    permission: CONFIG,
    source:
      'import { Config as Settings } from "effect";\n\nexport const readHost = () => Settings.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "local-const-config",
    permission: CONFIG,
    source:
      'const Config = { String: (name: string) => name };\n\nexport const readHost = () => Config.String("HOST");\n',
    grantUnused: "5.0 only",
  },
  {
    row: "type-namespace-import-property-key",
    permission: TERMINAL,
    source:
      'import type * as Stdio from "effect/Stdio";\n\nexport type Terminal = Stdio.Stdio;\nexport const preview = { Stdio: "local" };\n',
    grantUnused: "5.0 only",
  },
  {
    row: "type-namespace-import-control",
    permission: TERMINAL,
    source:
      'import type * as Stdio from "effect/Stdio";\n\nexport type Terminal = Stdio.Stdio;\nexport const preview = { label: "local" };\n',
    grantUnused: "4.5.2 and 5.0",
  },
  {
    row: "type-named-import-property-key",
    permission: TERMINAL,
    source:
      'import type { Stdio } from "effect";\n\nexport type Terminal = Stdio.Stdio;\nexport const preview = { Stdio: "local" };\n',
    grantUnused: "5.0 only",
  },
  {
    row: "value-import-property-key",
    permission: TERMINAL,
    source:
      'import { Stdio } from "effect";\n\nexport const preview = { Stdio: "local", layer: Stdio.layerTest({}) };\n',
    grantUnused: "neither",
  },
  {
    row: "unresolved-stdio",
    permission: TERMINAL,
    source: `${UNRESOLVED}import { Stdio } from "not-installed";\n\nexport const terminalLayer = () => Stdio.layerTest({});\n`,
    grantUnused: "neither",
  },
  {
    row: "unresolved-config",
    permission: CONFIG,
    source: `${UNRESOLVED}import { Config } from "not-installed";\n\nexport const readHost = () => Config.String("HOST");\n`,
    grantUnused: "neither",
  },
  {
    row: "unresolved-renamed-config",
    permission: CONFIG,
    source: `${UNRESOLVED}import { Config as Settings } from "not-installed";\n\nexport const readHost = () => Settings.String("HOST");\n`,
    grantUnused: "4.5.2 and 5.0",
  },
  {
    row: "unresolved-namespace-stdio",
    permission: TERMINAL,
    source: `${UNRESOLVED}import * as Fx from "not-installed";\n\nexport const terminalLayer = () => Fx.Stdio.layerTest({});\n`,
    grantUnused: "neither",
  },
  {
    row: "optional-adapter-config",
    permission: CONFIG,
    source:
      'import { Config } from "app-optional";\n\nexport const readHost = () => Config?.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "optional-adapter-stdio",
    permission: TERMINAL,
    source:
      'import { Stdio } from "app-optional";\n\nexport const terminalLayer = () => Stdio?.layerTest({});\n',
    grantUnused: "neither",
  },
  {
    row: "partial-platform-config",
    permission: CONFIG,
    source: `${PLATFORM}export const readHost = ({ Config }: Partial<Platform>) => Config?.String("HOST");\n`,
    grantUnused: "neither",
  },
  {
    row: "partial-platform-stdio",
    permission: TERMINAL,
    source: `${PLATFORM}export const terminalLayer = ({ Stdio }: Partial<Platform>) => Stdio?.layerTest({});\n`,
    grantUnused: "neither",
  },
  {
    row: "non-null-adapter-config",
    permission: CONFIG,
    source:
      'import { Config } from "app-optional";\n\nexport const readHost = () => Config!.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "narrowed-adapter-config",
    permission: CONFIG,
    source:
      'import { Config } from "app-optional";\n\nexport const readHost = () => Config && Config.String("HOST");\n',
    grantUnused: "neither",
  },
  {
    row: "local-optional-config",
    permission: CONFIG,
    source:
      'export const readHost = (Config?: { readonly String: (name: string) => string }) =>\n  Config?.String("HOST");\n',
    grantUnused: "5.0 only",
  },
] as const;

export const countsAStdioUseByItsBinding = Task.make({
  name: "Check counts a value reference as a use of writesToTheTerminal or readsConfig only when its binding or its type resolves to the Stdio or Config module Effect exports, through an adapter package, a re-export chain, a renamed import, an aliased const or an optional value, by its name as 4.5.2 did when TypeScript cannot resolve it, and not for a local binding, a property key or a type-only import alone, with or without the grant",
  run: Effect.gen(function* () {
    const grants = Object.fromEntries(
      ROWS.map(({ row, permission }) => [`src/granted/${row}.ts`, { permissions: [permission] }]),
    );
    const output = yield* checkOutput({
      selectors: ["checker-queries", "type-check"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "oxlint.config.ts": lintConfigSource(yield* encodeFixtureJson(grants)),
        "src/barrel.ts": 'export { Stdio } from "effect";\n',
        "src/config-namespace.ts": 'export * as Config from "effect/Config";\n',
        ...ADAPTER_PACKAGES,
        ...Object.fromEntries(
          ROWS.flatMap(({ row, source }) => [
            [`src/granted/${row}.ts`, source],
            [`src/ungranted/${row}.ts`, source],
          ]),
        ),
      },
    });
    const expected = ROWS.flatMap(({ row, permission, grantUnused }) => {
      const isReportedIn5 = grantUnused === "5.0 only" || grantUnused === "4.5.2 and 5.0";
      return isReportedIn5
        ? [
            `error: [checker-queries] src/granted/${row}.ts: stdio GrantNothingUses: this file is granted ${permission}, but uses nothing ${permission} allows`,
          ]
        : [];
    });
    const reported = output.diagnostics.filter((line) => line.includes(": stdio "));
    const typeErrors = output.diagnostics.filter((line) => line.startsWith("error: [type-check]"));
    expect({ reported: reported.toSorted(), typeErrors }).toEqual({
      reported: expected.toSorted(),
      typeErrors: [],
    });
  }),
});
