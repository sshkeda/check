import { Effect, Path } from "effect";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { isDeclarationFile } from "../../../shared/classify-files-by-role.ts";
import {
  effectiveCompilerOptions,
  includedFiles,
} from "../../../shared/query-the-typescript-project.ts";

const { packageEntries } = RULE_REGISTRY;

export const sourcesOfTypedPackageBuildOutputs = (directory: string, paths: readonly string[]) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const known = new Set(paths);
    const project = yield* ProjectModel;
    const configs = (yield* project.listedFilesIn(directory)).filter((file) =>
      packageEntries.isCompilerConfig(file),
    );
    const mappings = yield* Effect.forEach(configs, (file) =>
      Effect.gen(function* () {
        const projectFile = path.join(directory, file);
        const options = yield* effectiveCompilerOptions(projectFile);
        return yield* packageEntries.mappedOutputsIn(
          directory,
          known,
          (name) => options[name],
          () => includedFiles(projectFile),
          path,
          isDeclarationFile,
        );
      }),
    );
    return packageEntries.uniqueBuildOutputsOf(mappings.flat());
  });
