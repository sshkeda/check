import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { inEachPackage } from "../../shared/check-each-nested-package.ts";
import { lintConfigFile } from "../../shared/declare-lint-config-task.ts";
import { typeScriptConfig } from "../../shared/declare-typescript-config-task.ts";
import { findDisableDirectivesInLintedFilesOf } from "./internal/find-disable-directives.ts";

export const directives = Task.make({
  name: RULE_REGISTRY.directiveScan.check,
  worker: "parent",
  run: Effect.andThen(
    Task.all([typeScriptConfig, lintConfigFile]),
    inEachPackage(RULE_REGISTRY.directiveScan.check, findDisableDirectivesInLintedFilesOf),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});
