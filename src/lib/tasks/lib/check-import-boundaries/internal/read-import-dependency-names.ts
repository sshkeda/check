import { Effect, Path, Schema } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../../../shared/config-file-names.ts";
import { PackageManifestFieldInvalid } from "../../../../../shared/project-input-errors.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";

const DEPENDENCY_LIST = Schema.optionalKey(Schema.Record(Schema.String, Schema.Json));
const DEPENDENCY_LISTS = Schema.Struct({
  dependencies: DEPENDENCY_LIST,
  devDependencies: DEPENDENCY_LIST,
  peerDependencies: DEPENDENCY_LIST,
  optionalDependencies: DEPENDENCY_LIST,
});

export const dependencyNamesIn = (packageDirectory: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const manifestFile = path.join(packageDirectory, PACKAGE_MANIFEST_FILE);
    const { object } = yield* project.manifestAt(manifestFile);
    const manifest = yield* Effect.fromResult(object);
    const lists = yield* Schema.decodeEffect(DEPENDENCY_LISTS)(manifest).pipe(
      Effect.mapError(
        (error) => new PackageManifestFieldInvalid({ path: manifestFile, reason: error.message }),
      ),
    );
    const installedWithThePackage = new Set(
      [lists.dependencies, lists.peerDependencies, lists.optionalDependencies].flatMap((list) =>
        Object.keys(list ?? {}),
      ),
    );
    const development = Object.keys(lists.devDependencies ?? {});
    return {
      declared: new Set([...installedWithThePackage, ...development]),
      devOnly: new Set(development.filter((name) => !installedWithThePackage.has(name))),
    };
  });
