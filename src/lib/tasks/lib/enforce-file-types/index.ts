import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { lintConfigFile } from "../../shared/declare-lint-config-task.ts";
import { fileTypeViolationsOfEachPackage } from "./internal/find-file-type-violations.ts";

export const fileTypes = Task.make({
  name: RULE_REGISTRY.fileTypes.task,
  worker: "parent",
  run: Effect.andThen(lintConfigFile, fileTypeViolationsOfEachPackage).pipe(
    Effect.provide(ProjectModelForWorker),
  ),
});
