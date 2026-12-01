import { Effect, Result, Schema } from "effect";

import { TASK_PACKAGE } from "../../../shared/bans-each-permission-lifts.ts";
import { fileKindOf } from "../../../shared/classify-package-paths.ts";
import {
  DOCS_DIRECTORY,
  PACKAGE_MANIFEST_FILE,
  CHECK_PACKAGE,
  LINT_CONFIG_FILE,
} from "../../../shared/config-file-names.ts";
import { isWithin } from "../../../shared/match-file-names-and-path-prefixes.ts";
import { RedundantGrant } from "../../../shared/permission-grant-errors.ts";
import { IMPORT_RESTRICTIONS } from "./register-import-restrictions.ts";
import { DIRECTORY, FILE_TYPE, PATCH } from "./register-permission-grants.ts";
import { PATCH_GRANT, isMarkdown, hasExactGrant } from "./register-project-grants.ts";

const GRANT_LOCATION = Schema.Literal(LINT_CONFIG_FILE).pipe(
  Schema.optionalKey,
  Schema.withConstructorDefault(Effect.succeed(LINT_CONFIG_FILE)),
);

class UngrantedDocument extends Schema.TaggedError<UngrantedDocument>()("UngrantedDocument", {
  location: Schema.String,
}) {
  public override get message() {
    return `is a document that ${LINT_CONFIG_FILE} does not allow`;
  }
}

class UngrantedDirectory extends Schema.TaggedError<UngrantedDirectory>()("UngrantedDirectory", {
  location: Schema.String,
}) {
  public override get message() {
    return `is a directory outside the default layout that ${LINT_CONFIG_FILE} does not allow`;
  }
}

class DirectoryGrantOnFile extends Schema.TaggedError<DirectoryGrantOnFile>()(
  "DirectoryGrantOnFile",
  {
    path: Schema.String,
    location: GRANT_LOCATION,
  },
) {
  public override get message() {
    return `${this.path} is granted ${DIRECTORY}, but is a file`;
  }
}

class CheckOrTaskPatched extends Schema.TaggedError<CheckOrTaskPatched>()("CheckOrTaskPatched", {
  location: Schema.String,
  dependency: Schema.String,
  patchPath: Schema.String,
}) {
  public override get message() {
    return `patches ${this.dependency} with ${this.patchPath}; patches to ${CHECK_PACKAGE} or ${TASK_PACKAGE} are forbidden even when granted`;
  }
}

class PatchNotGranted extends Schema.TaggedError<PatchNotGranted>()("PatchNotGranted", {
  location: Schema.String,
  dependency: Schema.String,
  patchPath: Schema.String,
}) {
  public override get message() {
    return `patches ${this.dependency} with ${this.patchPath}, which ${LINT_CONFIG_FILE} doesn't grant ${PATCH}`;
  }
}

class UnlistedPatchGranted extends Schema.TaggedError<UnlistedPatchGranted>()(
  "UnlistedPatchGranted",
  {
    path: Schema.String,
    location: GRANT_LOCATION,
  },
) {
  public override get message() {
    return `${this.path} is granted ${PATCH}, but ${PACKAGE_MANIFEST_FILE} doesn't list it in ${PATCH_GRANT.manifestField}`;
  }
}

class PatchedDependenciesMalformed extends Schema.TaggedError<PatchedDependenciesMalformed>()(
  "PatchedDependenciesMalformed",
  { location: Schema.String, reason: Schema.String },
) {
  public override get message() {
    return `has a ${PATCH_GRANT.manifestField} field that isn't an object of patch paths: ${this.reason}`;
  }
}

class GrantedPathMissing extends Schema.TaggedError<GrantedPathMissing>()("GrantedPathMissing", {
  path: Schema.String,
  location: GRANT_LOCATION,
}) {
  public override get message() {
    return `${this.path} is listed but is not a repository file or directory`;
  }
}

class DirectoryGrantedPermissions extends Schema.TaggedError<DirectoryGrantedPermissions>()(
  "DirectoryGrantedPermissions",
  {
    path: Schema.String,
    location: GRANT_LOCATION,
  },
) {
  public override get message() {
    return `${this.path} is a directory but is granted file permissions or services`;
  }
}

class ServiceGrantOnUnlintedFile extends Schema.TaggedError<ServiceGrantOnUnlintedFile>()(
  "ServiceGrantOnUnlintedFile",
  {
    path: Schema.String,
    location: GRANT_LOCATION,
  },
) {
  public override get message() {
    return `${this.path} is granted declaresServices, but oxlint does not lint it, so it cannot declare a service`;
  }
}
const ROOT_README = "README.md";
const DIRECTORY_GRANT = {
  permission: DIRECTORY,
  needsGrant: (directory: string) =>
    !directory.includes("/") && fileKindOf(directory) === "other" && directory !== DOCS_DIRECTORY,
  covers: (directory: string, grants: Parameters<typeof hasExactGrant>[0]) =>
    hasExactGrant(grants, directory, DIRECTORY),
} as const;

const DOCUMENT_GRANT = {
  permission: FILE_TYPE,
  isRootReadme: (path: string) => path === ROOT_README,
  isMarkdownInDocs: (path: string) => isMarkdown(path) && isWithin(path, DOCS_DIRECTORY),
} as const;

const forbidsPatchOf = (dependency: string) =>
  [CHECK_PACKAGE, TASK_PACKAGE].some(
    (name) => dependency === name || dependency.startsWith(`${name}@`),
  );

const GRANT_VIOLATIONS = [
  UngrantedDocument,
  UngrantedDirectory,
  DirectoryGrantOnFile,
  CheckOrTaskPatched,
  PatchNotGranted,
  UnlistedPatchGranted,
  PatchedDependenciesMalformed,
  GrantedPathMissing,
  IMPORT_RESTRICTIONS.TargetMissing,
  DirectoryGrantedPermissions,
  ServiceGrantOnUnlintedFile,
  RedundantGrant,
] as const;

const directoriesExemptFromShapeRules = (
  directories: Iterable<string>,
  grants: Parameters<typeof hasExactGrant>[0],
) =>
  [...directories].filter(
    (directory) =>
      DIRECTORY_GRANT.needsGrant(directory) && DIRECTORY_GRANT.covers(directory, grants),
  );

const permissionGrantViolations = (
  paths: readonly string[],
  directories: ReadonlySet<string>,
  ownedDirectories: ReadonlySet<string>,
  {
    generated,
    grants,
  }: {
    readonly generated: ReadonlySet<string>;
    readonly grants: readonly {
      readonly path: string;
      readonly permissions: readonly string[];
      readonly declaresServices: readonly string[];
      readonly cannotImport: readonly string[];
    }[];
  },
  isScript: (path: string) => boolean,
) => {
  const repositoryFiles = new Set(paths);
  const directoriesNeedingGrants = [...ownedDirectories].filter((directory) =>
    DIRECTORY_GRANT.needsGrant(directory),
  );
  const violations: (typeof GRANT_VIOLATIONS)[number]["Type"][] = [];
  for (const path of paths) {
    const isUngrantedDocument =
      isMarkdown(path) &&
      !DOCUMENT_GRANT.isRootReadme(path) &&
      !DOCUMENT_GRANT.isMarkdownInDocs(path) &&
      !generated.has(path) &&
      !hasExactGrant(grants, path, FILE_TYPE);
    if (isUngrantedDocument) {
      violations.push(new UngrantedDocument({ location: path }));
    }
  }
  const holdsOnlyGrantedPatches = (directory: string) => {
    const held = paths.filter((path) => isWithin(path, directory));
    return held.length > 0 && held.every((path) => PATCH_GRANT.covers(path, grants));
  };
  for (const directory of directoriesNeedingGrants) {
    const isGrantedDirectory =
      DIRECTORY_GRANT.covers(directory, grants) || holdsOnlyGrantedPatches(directory);
    if (!isGrantedDirectory) {
      violations.push(new UngrantedDirectory({ location: directory }));
    }
  }
  const isRepositoryDirectory = (path: string) => directories.has(path);
  const exists = (path: string) => repositoryFiles.has(path) || isRepositoryDirectory(path);
  for (const grant of grants) {
    if (!exists(grant.path)) {
      violations.push(new GrantedPathMissing({ path: grant.path }));
    }
    const grantsDirectoryToFile =
      repositoryFiles.has(grant.path) && grant.permissions.includes(DIRECTORY);
    if (grantsDirectoryToFile) {
      violations.push(new DirectoryGrantOnFile({ path: grant.path }));
    }
    const isDirectoryGrantedPermissions =
      isRepositoryDirectory(grant.path) &&
      (grant.permissions.some((permission) => permission !== DIRECTORY) ||
        grant.declaresServices.length > 0);
    if (isDirectoryGrantedPermissions) {
      violations.push(new DirectoryGrantedPermissions({ path: grant.path }));
    }
    const grantsServicesToUnlintedFile =
      grant.declaresServices.length > 0 && repositoryFiles.has(grant.path) && !isScript(grant.path);
    if (grantsServicesToUnlintedFile) {
      violations.push(new ServiceGrantOnUnlintedFile({ path: grant.path }));
    }
    const grantsFileTypeToExistingFile =
      repositoryFiles.has(grant.path) && grant.permissions.includes(FILE_TYPE);
    const grantsFileTypeToRootReadme =
      grantsFileTypeToExistingFile && DOCUMENT_GRANT.isRootReadme(grant.path);
    if (grantsFileTypeToRootReadme) {
      violations.push(
        new RedundantGrant({
          path: grant.path,
          permission: FILE_TYPE,
          reason: "the root README.md needs no grant",
        }),
      );
    }
    const grantsFileTypeToMarkdownInDocs =
      grantsFileTypeToExistingFile && DOCUMENT_GRANT.isMarkdownInDocs(grant.path);
    if (grantsFileTypeToMarkdownInDocs) {
      violations.push(
        new RedundantGrant({
          path: grant.path,
          permission: FILE_TYPE,
          reason: `Markdown in ${DOCS_DIRECTORY}/ needs no grant`,
        }),
      );
    }
    violations.push(...IMPORT_RESTRICTIONS.violationsOfTargets(grant, exists));
  }
  return violations;
};

const patchGrantViolations = (
  patchedDependencies: Result.Result<
    readonly { readonly dependency: string; readonly patchPath: string }[],
    { readonly message: string }
  >,
  grants: readonly { readonly path: string; readonly permissions: readonly string[] }[],
) => {
  if (Result.isFailure(patchedDependencies)) {
    return [
      new PatchedDependenciesMalformed({
        location: PACKAGE_MANIFEST_FILE,
        reason: patchedDependencies.failure.message,
      }),
    ];
  }
  const patches = patchedDependencies.success;
  const patchPaths = new Set(patches.map(({ patchPath }) => patchPath));
  const patchGrants = grants.filter((grant) => grant.permissions.includes(PATCH));
  return [
    ...patches.flatMap(({ dependency, patchPath }) => {
      const patchesCheckOrTask = forbidsPatchOf(dependency);
      const isGrantedPatch = PATCH_GRANT.covers(patchPath, patchGrants);
      const patchIsAllowed = !patchesCheckOrTask && isGrantedPatch;
      if (patchIsAllowed) {
        return [];
      }
      const fields = { location: PACKAGE_MANIFEST_FILE, dependency, patchPath };
      return [patchesCheckOrTask ? new CheckOrTaskPatched(fields) : new PatchNotGranted(fields)];
    }),
    ...patchGrants
      .filter((grant) => !patchPaths.has(grant.path))
      .map((grant) => new UnlistedPatchGranted({ path: grant.path })),
  ];
};

export const LAYOUT_GRANT_RULES = {
  directory: DIRECTORY_GRANT,
  document: DOCUMENT_GRANT,
  violations: GRANT_VIOLATIONS,
  directoriesExemptFromShapeRules,
  permissionGrantViolations,
  patchGrantViolations,
  PatchedDependenciesMalformed,
} as const;
