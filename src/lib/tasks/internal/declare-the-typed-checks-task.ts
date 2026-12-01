import { Task } from "@sshkeda/task";
import { Effect, Path } from "effect";

import { projectDirectory } from "../../project-directory/index.ts";
import { effectStrict } from "../lib/check-effect-diagnostics-with-effect-tsgo/index.ts";
import { duplicateFunctions } from "../lib/detect-duplicate-functions/index.ts";
import { layout } from "../lib/enforce-file-layout/index.ts";
import { fileTypes } from "../lib/enforce-file-types/index.ts";
import { formatting } from "../lib/format-with-bun-fmt/index.ts";
import { oxlint } from "../lib/lint-with-oxlint/index.ts";
import { directives } from "../lib/refuse-disable-directives/index.ts";
import { lintedFilesTypeChecked } from "../lib/require-type-checking-every-linted-file/index.ts";
import { typeCheck } from "../lib/type-check-with-bun-check/index.ts";
import { ProjectModelForWorker } from "../shared/build-the-project-model.ts";
import { lintConfigFile } from "../shared/declare-lint-config-task.ts";
import { startDirectory } from "../shared/declare-start-directory-task.ts";
import { typeScriptConfig } from "../shared/declare-typescript-config-task.ts";
import { checkerQueries } from "./declare-the-checker-queries-task.ts";

export const typedChecks: Task.Task<void> = Task.make({
  name: "typed-checks",
  worker: "parent",
  run: Effect.andThen(
    typeScriptConfig,
    Task.allSettled([
      typeCheck,
      oxlint,
      effectStrict,
      directives,
      checkerQueries,
      lintedFilesTypeChecked,
    ]),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});

const GUIDE_FILE = new URL("../../../../docs/how-to-make-check-pass.md", import.meta.url);

const pointAtTheGuide = Effect.gen(function* () {
  const path = yield* Path.Path;
  const guide = path.relative(
    path.resolve(yield* projectDirectory),
    yield* path.fromFileUrl(GUIDE_FILE),
  );
  yield* Effect.logError(`read ${guide} before you change the code`);
});

export const runAllChecks = Effect.andThen(
  startDirectory,
  Task.allSettled([
    typeScriptConfig,
    lintConfigFile,
    typedChecks,
    formatting,
    layout,
    fileTypes,
    duplicateFunctions,
  ]).pipe(Effect.tapError(() => pointAtTheGuide)),
);
