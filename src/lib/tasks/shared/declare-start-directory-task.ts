import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, References, Schema } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../shared/config-file-names.ts";
import { projectDirectory } from "../../project-directory/index.ts";
import { quietViolations } from "./print-failures-and-keep-detail-in-the-trace.ts";

class PackageManifestMissing extends Schema.TaggedError<PackageManifestMissing>()(
  "PackageManifestMissing",
  { directory: Schema.String },
) {
  public override get message() {
    return `${this.directory} has no ${PACKAGE_MANIFEST_FILE}`;
  }
}

class RepositoryNotFound extends Schema.TaggedError<RepositoryNotFound>()("RepositoryNotFound", {
  directory: Schema.String,
}) {
  public override get message() {
    return `${this.directory} is not inside a git repository`;
  }
}

class RepositoryLookupFailed extends Schema.TaggedError<RepositoryLookupFailed>()(
  "RepositoryLookupFailed",
  { reason: Schema.String },
) {
  public override get message() {
    return this.reason;
  }
}

const NOT_A_REPOSITORY = /^fatal: not a git repository(?: \(|$)/u;

export const startDirectory = Task.make({
  name: "start-directory",
  worker: "parent",
  run: Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = path.resolve(yield* projectDirectory);
    if (!(yield* fileSystem.exists(path.join(directory, PACKAGE_MANIFEST_FILE)))) {
      return yield* new PackageManifestMissing({ directory });
    }
    yield* Task.exec("git", ["rev-parse", "--show-toplevel"], {
      cwd: directory,
      env: { LC_ALL: "C" },
    }).pipe(
      Effect.provideService(References.MinimumLogLevel, "Warn"),
      Effect.catchTag("CommandFailed", (failure) => {
        const reason = failure.standardError.trim();
        return Effect.fail(
          NOT_A_REPOSITORY.test(reason)
            ? new RepositoryNotFound({ directory })
            : new RepositoryLookupFailed({ reason: reason || failure.message }),
        );
      }),
    );
  }).pipe(quietViolations("start-directory")),
});
