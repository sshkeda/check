import { Schema } from "effect";

import { listedViolations } from "../../../shared/format-reported-failures.ts";
import { fileNameOf } from "../../../shared/match-file-names-and-path-prefixes.ts";
import { FILE_TYPE, GENERATED } from "./register-permission-grants.ts";
import { hasExactGrant, PATCH_GRANT } from "./register-project-grants.ts";

class FileTypeNotGranted extends Schema.TaggedError<FileTypeNotGranted>()("FileTypeNotGranted", {
  location: Schema.String,
  fileType: Schema.String,
}) {
  public override get message() {
    return `has file type ${this.fileType}, which is not allowed by default`;
  }
}

class FileTypeViolations extends Schema.TaggedError<FileTypeViolations>()("FileTypeViolations", {
  violations: Schema.Array(FileTypeNotGranted),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const DEFAULT_EXTENSIONS = [".ts", ".tsx", ".md"] as const;

export const FILE_TYPE_RULES = {
  task: "file-types",
  Finding: FileTypeNotGranted,
  Failure: FileTypeViolations,
  isAllowed: (
    path: string,
    grants: Parameters<typeof hasExactGrant>[0],
    listedPatchPaths: ReadonlySet<string>,
    toolAllowsFileType: boolean,
  ) =>
    DEFAULT_EXTENSIONS.some((extension) => path.endsWith(extension)) ||
    toolAllowsFileType ||
    hasExactGrant(grants, path, FILE_TYPE) ||
    hasExactGrant(grants, path, GENERATED) ||
    (listedPatchPaths.has(path) && PATCH_GRANT.covers(path, grants)),
  fileTypeOf: (path: string) => /\.[^.]+$/u.exec(fileNameOf(path))?.[0] ?? fileNameOf(path),
} as const;
