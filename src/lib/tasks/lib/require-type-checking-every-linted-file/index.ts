import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { lintConfigFile } from "../../shared/declare-lint-config-task.ts";
import { typeScriptConfig } from "../../shared/declare-typescript-config-task.ts";
import { lintedFilesNotTypeCheckedInEachPackage } from "./internal/find-linted-files-not-type-checked.ts";

export const lintedFilesTypeChecked = Task.make({
  name: RULE_REGISTRY.typeCoverage.check,
  worker: "parent",
  run: Effect.andThen(
    Task.all([typeScriptConfig, lintConfigFile]),
    lintedFilesNotTypeCheckedInEachPackage,
  ).pipe(Effect.provide(ProjectModelForWorker)),
});
