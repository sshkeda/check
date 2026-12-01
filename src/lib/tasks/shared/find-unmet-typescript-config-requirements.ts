import { Effect } from "effect";

import { RULE_REGISTRY } from "../../rule-registry/index.ts";
import {
  compilesFiles,
  effectiveCompilerOptions,
  projectConfigFiles,
} from "./query-the-typescript-project.ts";

const { optionViolationsOf, TypeScriptConfigViolations } = RULE_REGISTRY.typescriptConfig;

export const findTypeScriptConfigViolations = (projectFile: string) =>
  Effect.gen(function* () {
    const builtConfigFiles = yield* projectConfigFiles(projectFile).pipe(
      Effect.catchTags({
        TypeScriptProjectFileMissing: (missing) =>
          Effect.fail(new TypeScriptConfigViolations({ violations: [missing] })),
        TypeScriptConfigUnparsable: (unparsable) =>
          Effect.fail(new TypeScriptConfigViolations({ violations: [unparsable] })),
        ProjectReferencesUndecodable: (undecodable) =>
          Effect.fail(new TypeScriptConfigViolations({ violations: [undecodable] })),
        AbsoluteProjectReference: (absolute) =>
          Effect.fail(new TypeScriptConfigViolations({ violations: [absolute] })),
      }),
    );
    const [rootConfigFile] = builtConfigFiles;
    const compilingConfigFiles = yield* Effect.filter(builtConfigFiles, (configFile) =>
      compilesFiles(projectFile, configFile),
    );
    const violations = (yield* Effect.forEach(compilingConfigFiles, (configFile) =>
      effectiveCompilerOptions(projectFile, configFile).pipe(
        Effect.map((options) =>
          optionViolationsOf(options, configFile, configFile !== rootConfigFile),
        ),
      ),
    )).flat();
    if (violations.length > 0) {
      return yield* new TypeScriptConfigViolations({ violations });
    }
  });
