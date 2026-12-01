#!/usr/bin/env bun
import effectPackage from "effect/package.json" with { type: "json" };

import checkPackage from "../package.json" with { type: "json" };

const requiredEffect = checkPackage.peerDependencies.effect;
const installedEffect = effectPackage.version;
if (!Bun.semver.satisfies(installedEffect, requiredEffect)) {
  console.error(
    `Check needs Effect ${requiredEffect}. The installed Effect version is ${installedEffect}.`,
  );
  process.exit(1);
}

const { PROJECT_DIRECTORY_VARIABLE } = await import("../src/lib/project-directory/index.ts");
if (import.meta.main) {
  process.env[PROJECT_DIRECTORY_VARIABLE] = process.cwd();
}

const { Task } = await import("@sshkeda/task");
const { Effect } = await import("effect");

const { runAllChecks, ProjectModelForWorker } = await import("../src/lib/tasks/index.ts");

export default Task.make({
  name: "check",
  worker: "parent",
  run: runAllChecks.pipe(Effect.provide(ProjectModelForWorker)),
});
