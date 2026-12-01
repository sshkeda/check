import { Array as Arrays, Effect, Path, Result } from "effect";

import { FORMAT_CONFIG_FILE } from "../../../../../shared/config-file-names.ts";
import { directivesAmong as directiveCommentsAmong } from "../../../../../shared/find-directive-comments.ts";
import { SourceFileUnparsable } from "../../../../../shared/project-input-errors.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel, readProjectSource } from "../../../shared/build-the-project-model.ts";
import { lineOfTheFirstLabel } from "../../../shared/count-the-line-of-an-offset.ts";
import { TYPESCRIPT_PROJECT_FILE } from "../../../shared/load-typescript-project.ts";
import { quietViolations } from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";

const {
  check: DIRECTIVES,
  leadingSlashes: LEADING_SLASHES,
  DirectiveScanViolations,
  DisableDirective,
  SourceFileUnreadable,
} = RULE_REGISTRY.directiveScan;

export const disableDirectivesIn = (file: string, directory = ".", sourceAt = readProjectSource) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const { text, parsed, lineAt } = yield* sourceAt(
      path.isAbsolute(file) ? file : path.resolve(directory, file),
    ).pipe(Effect.mapError((error) => new SourceFileUnreadable({ file, reason: error.message })));
    if (parsed.errors.length > 0) {
      return parsed.errors.map(
        (error) =>
          new SourceFileUnparsable({
            file,
            ...lineOfTheFirstLabel(text, error.labels),
            reason: error.message,
          }),
      );
    }
    return directiveCommentsAmong(text, parsed.comments).map(
      (comment) =>
        new DisableDirective({
          file,
          line: lineAt(comment.start),
          directive: comment.value.replace(LEADING_SLASHES, "").trim(),
        }),
    );
  });

export const findDisableDirectivesInLintedFilesOf = (directory: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const { textRefused: isFormatConfigRefused } = yield* project.formatConfigIn(directory);
    const scripts = yield* project.lintedFilesFor(path.join(directory, TYPESCRIPT_PROJECT_FILE));
    const owned = yield* project.ownedFilesAmong(directory, scripts);
    const files = owned.filter((file) => !isFormatConfigRefused || file !== FORMAT_CONFIG_FILE);
    const scans = yield* Effect.forEach(
      files.map((file) => disableDirectivesIn(file, directory, project.sourceAt)),
      (scan) =>
        scan.pipe(
          Effect.map(Result.succeed),
          Effect.catchTag("SourceFileUnreadable", (unscanned) =>
            Effect.succeed(Result.fail(unscanned)),
          ),
        ),
      { concurrency: "unbounded" },
    );
    const [directivesByFile, unscannedFiles] = Arrays.separate(scans);
    const violations = [...unscannedFiles, ...Arrays.flatten(directivesByFile)];
    if (violations.length > 0) {
      return yield* new DirectiveScanViolations({ violations });
    }
  }).pipe(quietViolations(DIRECTIVES));
