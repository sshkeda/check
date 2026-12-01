import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { typeScriptConfig } from "../../shared/declare-typescript-config-task.ts";
import { typesCheckedInEachPackage } from "./internal/check-types-with-bun-check.ts";

export const typeCheck = Task.make({
  name: RULE_REGISTRY.bunTypeCheck.check,
  worker: "parent",
  run: Effect.andThen(typeScriptConfig, typesCheckedInEachPackage).pipe(
    Effect.provide(ProjectModelForWorker),
  ),
});
