import { Task } from "@sshkeda/task";
import { Effect, Path, Result, Schema } from "effect";

import { projectDirectory } from "../../../../project-directory/index.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel, ProjectModelForWorker } from "../../../shared/build-the-project-model.ts";
import { inEachPackage, packageDirectoriesIn } from "../../../shared/check-each-nested-package.ts";
import { startDirectory } from "../../../shared/declare-start-directory-task.ts";
import { quietViolations } from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import { locatedFromTheProject } from "../../../shared/report-paths-from-the-project.ts";
import { unformattedFilesAmong } from "./check-formatting-with-bun-fmt.ts";
import { checkedFormatInputsIn } from "./find-format-input-violations.ts";

const { check: FORMAT_INPUTS } = RULE_REGISTRY.formatInputs;
const { check: BUN_FORMAT_TASK, FormatConfigRefused } = RULE_REGISTRY.formatResults;

const ownedFilesOfPackage = (checkedProject: string, packageDirectory: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const directory = path.join(checkedProject, packageDirectory);
    const project = yield* ProjectModel;
    return { directory: packageDirectory, files: yield* project.ownedFilesIn(directory) };
  });

const FilesOfEachPackage = Schema.Struct({
  checkedProject: Schema.String,
  filesOfEachPackage: Schema.Array(
    Schema.Struct({ directory: Schema.String, files: Schema.Array(Schema.String) }),
  ),
  packageFiles: Schema.Array(Schema.String),
});

const formatterFiles = Task.make({
  name: "formatter-files",
  worker: "parent",
  output: FilesOfEachPackage,
  run: Effect.gen(function* () {
    yield* startDirectory;
    const path = yield* Path.Path;
    const checkedProject = yield* projectDirectory;
    const filesOfEachPackage = yield* Effect.forEach(
      yield* packageDirectoriesIn(checkedProject),
      (packageDirectory) => ownedFilesOfPackage(checkedProject, packageDirectory),
      { concurrency: "unbounded" },
    );
    return {
      checkedProject,
      filesOfEachPackage,
      packageFiles: filesOfEachPackage
        .flatMap(({ directory, files }) => files.map((file) => path.join(directory, file)))
        .toSorted(),
    };
  }).pipe(
    quietViolations("formatter-files"),
    locatedFromTheProject,
    Effect.provide(ProjectModelForWorker),
  ),
});

const formatInputs = Task.make({
  name: FORMAT_INPUTS,
  worker: "parent",
  run: Effect.flatMap(formatterFiles, ({ filesOfEachPackage }) =>
    inEachPackage(FORMAT_INPUTS, (packageDirectory, packageDirectoryFromTheProject) =>
      checkedFormatInputsIn(
        packageDirectory,
        filesOfEachPackage.find(({ directory }) => directory === packageDirectoryFromTheProject)
          ?.files ?? [],
      ).pipe(quietViolations(FORMAT_INPUTS)),
    ),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});

const checkedFormatConfigIn = (directory: string) =>
  Effect.gen(function* () {
    const { checked } = yield* ProjectModel.use((project) => project.formatConfigIn(directory));
    const parsed = yield* checked;
    const violations = Result.isFailure(parsed) ? parsed.failure : parsed.success.violations;
    if (violations.length > 0) {
      return yield* new FormatConfigRefused({ violations });
    }
  });

const unformattedFiles = Task.make({
  name: BUN_FORMAT_TASK,
  worker: "parent",
  run: Effect.andThen(
    inEachPackage(BUN_FORMAT_TASK, (packageDirectory) =>
      checkedFormatConfigIn(packageDirectory).pipe(quietViolations(BUN_FORMAT_TASK)),
    ),
    Effect.flatMap(formatterFiles, ({ checkedProject, packageFiles }) =>
      unformattedFilesAmong(checkedProject, packageFiles),
    ),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});

export const formatting = Task.make({
  name: "formatting",
  worker: "parent",
  run: Task.allSettled([formatInputs, unformattedFiles]).pipe(
    Effect.provide(ProjectModelForWorker),
  ),
});
