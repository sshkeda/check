import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { checkRulesTheBaseConfigTurnsOn } from "../../scripts/internal/render-public-config-declarations.ts";
import plugin, { lintConfig } from "../../src/index.ts";

export const countsCheckRulesInTheReadme = Task.make({
  name: "the README gives the number of Check plugin rules the base lint config turns on, and each of them is a rule of the plugin",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const readme = yield* fileSystem.readFileString(
      yield* path.fromFileUrl(new URL("../../README.md", import.meta.url)),
    );
    const turnedOn = Object.entries(lintConfig({}).rules)
      .filter(([name, setting]) => name.startsWith("sshkeda/") && setting !== "off")
      .map(([name]) => name.slice("sshkeda/".length));
    expect(turnedOn.filter((name) => !(name in plugin.rules))).toEqual([]);
    expect(checkRulesTheBaseConfigTurnsOn).toBe(turnedOn.length);
    expect(readme).toContain(` ${turnedOn.length} of them its own,`);
  }),
});
