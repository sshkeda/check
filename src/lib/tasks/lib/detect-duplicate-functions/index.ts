import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { duplicateFunctionsOfEachPackage } from "./internal/find-duplicate-functions.ts";

export const duplicateFunctions = Task.make({
  name: RULE_REGISTRY.duplicateFunctions.check,
  worker: "parent",
  run: duplicateFunctionsOfEachPackage.pipe(Effect.provide(ProjectModelForWorker)),
});
