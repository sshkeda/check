import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";

const EFFECT_TSGO_SCHEMA = Schema.fromJsonString(
  Schema.Struct({
    definitions: Schema.Struct({
      effectLanguageServicePluginDiagnosticSeverityDefinition: Schema.Struct({
        properties: Schema.Record(Schema.String, Schema.Struct({ default: Schema.String })),
      }),
    }),
  }),
);

export const setsEverySeverityExplicitly = Task.make({
  name: "Effect diagnostics set the severity of exactly the diagnostics the installed @effect/tsgo schema lists",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const repository = yield* path.fromFileUrl(new URL("../../", import.meta.url));
    const schema = yield* Schema.decodeEffect(EFFECT_TSGO_SCHEMA)(
      yield* fileSystem.readFileString(
        path.join(repository, "node_modules", "@effect", "tsgo", "schema.json"),
      ),
    );
    const listed = Object.keys(
      schema.definitions.effectLanguageServicePluginDiagnosticSeverityDefinition.properties,
    );
    const configured = Object.keys(RULE_REGISTRY.effectDiagnostics.severities);
    expect({
      unconfigured: listed.filter((name) => !configured.includes(name)),
      unlisted: configured.filter((name) => !listed.includes(name)),
    }).toEqual({ unconfigured: [], unlisted: [] });
  }),
});
