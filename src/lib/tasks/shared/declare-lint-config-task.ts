import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { ProjectModel, ProjectModelForWorker } from "./build-the-project-model.ts";
import { inEachPackage } from "./check-each-nested-package.ts";
import { quietViolations } from "./print-failures-and-keep-detail-in-the-trace.ts";

export const lintConfigFile = Task.make({
  name: "lint-config",
  worker: "parent",
  run: inEachPackage("lint-config", (packageDirectory) =>
    ProjectModel.use((project) => project.lintConfigIn(packageDirectory)).pipe(
      Effect.asVoid,
      quietViolations("lint-config"),
    ),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});
