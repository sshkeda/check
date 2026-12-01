import { Effect, Path } from "effect";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";

const { shebangs } = RULE_REGISTRY;

export const findShebangsOutsideBin = (directory: string, files: readonly string[]) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const manifest = yield* project.rootManifestIn(directory);
    const binaryFiles =
      manifest === undefined ? undefined : yield* Effect.fromResult(manifest.binaryFiles);
    const startingWithAShebang = yield* Effect.filter(
      files.filter((file) => binaryFiles?.has(file) !== true),
      (file) =>
        project.textAt(path.join(directory, file)).pipe(Effect.map(shebangs.startsWithShebang)),
      { concurrency: "unbounded" },
    );
    if (startingWithAShebang.length > 0) {
      return yield* new shebangs.Failure({
        violations: startingWithAShebang.map(
          (file) => new shebangs.Violation({ location: shebangs.locationOf(file) }),
        ),
      });
    }
  });
