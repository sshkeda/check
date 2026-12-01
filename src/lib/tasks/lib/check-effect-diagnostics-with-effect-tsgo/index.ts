import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RULE_REGISTRY } from "../../../rule-registry/index.ts";
import { ProjectModelForWorker } from "../../shared/build-the-project-model.ts";
import { inEachPackage } from "../../shared/check-each-nested-package.ts";
import { lintConfigFile } from "../../shared/declare-lint-config-task.ts";
import { typeScriptConfig } from "../../shared/declare-typescript-config-task.ts";
import { effectDiagnosticsIn } from "./internal/check-effect-diagnostics-with-effect-tsgo.ts";

export const effectStrict = Task.make({
  name: RULE_REGISTRY.effectDiagnostics.check,
  worker: "parent",
  run: Effect.andThen(
    Task.all([typeScriptConfig, lintConfigFile]),
    inEachPackage(RULE_REGISTRY.effectDiagnostics.check, effectDiagnosticsIn),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});
