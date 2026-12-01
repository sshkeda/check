import { Effect, Schema } from "effect";

import { fileKindOf } from "../../../shared/classify-package-paths.ts";
import { URL_REQUESTS } from "../../../shared/module-request-syntax.ts";
import type { MODULE_REQUEST_KINDS } from "../../../shared/module-request-syntax.ts";

class BunConfigInvalid extends Schema.TaggedError<BunConfigInvalid>()("BunConfigInvalid", {
  path: Schema.String,
  reason: Schema.String,
}) {
  public get location() {
    return this.path;
  }
  public override get message() {
    return `is not a bunfig.toml check can read: ${this.reason}`;
  }
}

const BUN_CONFIG_FILE = "bunfig.toml";
const RUNNER_CONFIG_FILE = /^(?:jest|playwright|vitest)\.config\.[cm]?[jt]s$/u;
const DIRECT_BUN_COMMAND = /^\s*bun\s+(?:(?:run|--hot|--watch)\s+)*(?<file>[^\s;&|<>"']+)(?:\s|$)/u;
const PRELOADS = Schema.optionalKey(Schema.Union([Schema.String, Schema.Array(Schema.String)]));
const BUN_CONFIG = Schema.Struct({
  preload: PRELOADS,
  test: Schema.optionalKey(Schema.Struct({ preload: PRELOADS })),
});

const exportsReadFromOutside = (
  paths: readonly string[],
  entrySources: readonly { readonly started: readonly string[] }[],
  preloaded: readonly string[],
  testPreloaded: readonly string[],
  isTopLevelScript: (file: string) => boolean,
  isRootSupportFile: (file: string) => boolean,
) => {
  const packageEntries = new Set(entrySources.flatMap(({ started }) => started));
  const exportsAreReadFromOutside = (file: string) =>
    packageEntries.has(file) || isTopLevelScript(file) || isRootSupportFile(file);
  const roots = new Set([
    ...paths.filter((file) => exportsAreReadFromOutside(file)),
    ...preloaded,
    ...testPreloaded,
  ]);
  return { roots, exportsAreReadFromOutside };
};

const decodeBunConfig = (path: string, text: string) =>
  Effect.try({
    try: () => Bun.TOML.parse(text),
    catch: (error) => new BunConfigInvalid({ path, reason: String(error) }),
  }).pipe(
    Effect.flatMap((parsed) =>
      Schema.decodeEffect(BUN_CONFIG)(parsed).pipe(
        Effect.mapError((error) => new BunConfigInvalid({ path, reason: error.message })),
      ),
    ),
  );

export const EXPORT_ROOT_RULES = {
  bunConfigFile: BUN_CONFIG_FILE,
  decodeBunConfig,
  exportsReadFromOutside,
  fileFromCommand: (command: string) => DIRECT_BUN_COMMAND.exec(command)?.groups?.["file"],
  hasExternalLoader: (file: string, isListedUnderBin: boolean, makesTask: () => boolean) =>
    isListedUnderBin || makesTask() || RUNNER_CONFIG_FILE.test(file),
  preloadedBy: (
    preloads: (typeof BUN_CONFIG.Type)["preload"],
    knownPathOf: (preload: string) => string | undefined,
  ) =>
    (preloads === undefined ? [] : [preloads].flat()).flatMap((preload) => {
      const loaded = knownPathOf(preload);
      return loaded === undefined ? [] : [loaded];
    }),
  otherRoots: (paths: readonly string[], isDeclarationFile: (file: string) => boolean) =>
    paths.filter((file) => isDeclarationFile(file) || fileKindOf(file) === "test"),
  countsUse: (importer: string, imported: string) =>
    imported !== importer && (fileKindOf(importer) !== "test" || fileKindOf(imported) !== "source"),
  skipsBoundaryFailure: (kind: (typeof MODULE_REQUEST_KINDS)[number], isScriptRequest: boolean) =>
    kind === "build" || (URL_REQUESTS.has(kind) && !isScriptRequest),
} as const;
