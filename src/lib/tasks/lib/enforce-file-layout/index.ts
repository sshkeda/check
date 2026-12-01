import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { fileLayoutViolationsThenRefusedGrants } from "./internal/find-file-layout-violations.ts";

export const layout = Task.make({
  name: RULE_REGISTRY.layout.task,
  worker: "parent",
  run: fileLayoutViolationsThenRefusedGrants.pipe(Effect.provide(ProjectModelForWorker)),
});
