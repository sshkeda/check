import { lintConfig } from "./src/index.ts";

export default lintConfig({
  "scripts/check.ts": {
    permissions: ["readsConfig", "exitsTheProcess", "importsDynamically", "replacesTheConsole"],
  },
  "src/index.d.ts": { permissions: ["isGeneratedByATool"] },
  "src/lib/rule-registry/internal/effect-testing-helpers.ts": {
    permissions: ["isGeneratedByATool"],
  },
  "src/internal/read-typed-lint-evidence.ts": {
    permissions: ["readsConfig", "handlesEveryFailure"],
  },
  "src/lib/project-directory/internal/read-the-project-directory.ts": {
    permissions: ["readsConfig"],
  },
  "src/lib/tasks/internal/run-checks-over-one-typescript-project.ts": {
    permissions: ["handlesEveryFailure"],
  },
  "src/lib/tasks/shared/manage-tool-processes.ts": {
    permissions: ["spawnsCommands", "readsConfig", "sendsRawProcessSignals"],
  },
  "src/lib/tasks/shared/run-tools-and-decode-their-reports.ts": {
    permissions: ["opensFileHandles"],
  },
  "src/lib/tasks/shared/create-the-module-resolver.ts": { declaresServices: ["ModuleResolvers"] },
  "src/lib/tasks/shared/build-the-project-model.ts": { declaresServices: ["ProjectModel"] },
  "src/lib/tasks/shared/read-project-configs.ts": { declaresServices: ["ProjectConfigs"] },
  "src/lib/tasks/shared/query-the-typescript-project.ts": {
    declaresServices: ["TypeScriptProjects"],
  },
  "src/lib/tasks/shared/resolve-module-requests.ts": { declaresServices: ["ModuleResolutions"] },
  "src/lib/tasks/shared/watch-the-typescript-api-process.ts": {
    permissions: ["handlesEveryFailure"],
    declaresServices: ["TypeScriptApiLaunch"],
  },
  "tests/internal/preserves-effect-state-allocation-behavior.ts": {
    permissions: ["handlesEveryFailure"],
  },
  "tests/shared/failure-as-value.ts": { permissions: ["handlesEveryFailure"] },
  "tests/shared/run-task-files.ts": { permissions: ["usesAbbreviations"] },
  ".github": { permissions: ["isAnUnlistedDirectory"] },
  ".github/workflows/publish.yml": { permissions: ["hasAnUnlistedFileType"] },
});
