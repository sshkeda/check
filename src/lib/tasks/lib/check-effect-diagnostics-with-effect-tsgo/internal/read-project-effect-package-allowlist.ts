import { Effect, Path, Schema } from "effect";
import type { FileSystem } from "effect";
import { ResolverFactory } from "oxc-resolver";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { parsedProjectFile } from "../../../shared/load-typescript-project.ts";

const { TypeScriptConfigUnparsable } = RULE_REGISTRY.typescriptConfig;

const { isEffectLanguageService, languageService } = RULE_REGISTRY.effectDiagnostics;

class EffectProjectConfigInvalid extends Schema.TaggedError<EffectProjectConfigInvalid>()(
  "EffectProjectConfigInvalid",
  { location: Schema.String, reason: Schema.String },
) {
  public override get message() {
    return `has invalid Effect project settings. ${this.reason}`;
  }
}

const CONFIG_OPTIONS = Schema.Struct({
  extends: Schema.optionalKey(Schema.Union([Schema.String, Schema.Array(Schema.String)])),
  compilerOptions: Schema.optionalKey(
    Schema.Struct({ plugins: Schema.optionalKey(Schema.Array(Schema.Json)) }),
  ),
});
const CONFIG_RESOLVER = new ResolverFactory({
  extensions: [".json"],
  mainFields: ["tsconfig"],
  mainFiles: ["tsconfig"],
});

const extendedConfigFile = (file: string, directory: string, specifier: string) =>
  Effect.tryPromise({
    try: () => CONFIG_RESOLVER.async(directory, specifier),
    catch: (cause) => new TypeScriptConfigUnparsable({ projectFile: file, reason: String(cause) }),
  }).pipe(Effect.map((resolved) => resolved.path));

export const intentionalDuplicatePackagesIn = (project: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const visited = new Set<string>();
    const findAllowlist = (
      file: string,
    ): Effect.Effect<
      readonly string[] | undefined,
      Effect.Error<ReturnType<typeof parsedProjectFile>> | EffectProjectConfigInvalid,
      FileSystem.FileSystem | Path.Path
    > =>
      Effect.gen(function* () {
        if (visited.has(file)) {
          return;
        }
        visited.add(file);
        const config = yield* Schema.decodeUnknownEffect(CONFIG_OPTIONS)(
          yield* parsedProjectFile(file),
        ).pipe(
          Effect.mapError(
            (error) => new EffectProjectConfigInvalid({ location: file, reason: error.message }),
          ),
        );
        const { compilerOptions, extends: inherited = [] } = config;
        if (compilerOptions?.plugins !== undefined) {
          const plugin = compilerOptions.plugins.find(isEffectLanguageService);
          if (plugin === undefined) {
            return [];
          }
          const pluginOptions = yield* Schema.decodeEffect(languageService)(plugin).pipe(
            Effect.mapError(
              (error) =>
                new EffectProjectConfigInvalid({
                  location: file,
                  reason: `Check could not read compilerOptions.plugins.allowedDuplicatedPackages. ${error.message}`,
                }),
            ),
          );
          return pluginOptions.allowedDuplicatedPackages ?? [];
        }
        const parents = typeof inherited === "string" ? [inherited] : inherited.toReversed();
        for (const parent of parents) {
          const parentFile = yield* extendedConfigFile(file, path.dirname(file), parent);
          if (parentFile !== undefined) {
            const allowlist = yield* findAllowlist(parentFile);
            if (allowlist !== undefined) {
              return allowlist;
            }
          }
        }
        return yield* Effect.undefined;
      });
    return (yield* findAllowlist(project)) ?? [];
  });
