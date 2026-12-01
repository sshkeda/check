import { Effect, Schema } from "effect";

import { fileKindOf, FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { LINT_CONFIG_FILE } from "../../../shared/config-file-names.ts";
import { isWithin } from "../../../shared/match-file-names-and-path-prefixes.ts";
import { RedundantGrant } from "../../../shared/permission-grant-errors.ts";

class CannotImportCrossed extends Schema.TaggedError<CannotImportCrossed>()("CannotImportCrossed", {
  location: Schema.String,
  importedPath: Schema.String,
  grantPath: Schema.String,
  target: Schema.String,
}) {
  public override get message() {
    return `imports ${this.importedPath}, and ${this.grantPath} cannot import ${this.target}`;
  }
}

class CannotImportTargetMissing extends Schema.TaggedError<CannotImportTargetMissing>()(
  "CannotImportTargetMissing",
  {
    path: Schema.String,
    target: Schema.String,
    location: Schema.Literal(LINT_CONFIG_FILE).pipe(
      Schema.optionalKey,
      Schema.withConstructorDefault(Effect.succeed(LINT_CONFIG_FILE)),
    ),
  },
) {
  public override get message() {
    return `${this.target} is in cannotImport of ${this.path} but is not a repository file or directory`;
  }
}

const SOURCE_NEVER_IMPORTS_SCRIPTS = {
  importerKind: "source",
  targetKind: "script",
  grantPath: FILE_KIND_DIRECTORIES.source,
  target: FILE_KIND_DIRECTORIES.script,
  isBuiltIn: true,
} as const;

const repeatsSourceNeverImportsScripts = (grantPath: string, target: string) =>
  fileKindOf(grantPath) === SOURCE_NEVER_IMPORTS_SCRIPTS.importerKind &&
  fileKindOf(target) === SOURCE_NEVER_IMPORTS_SCRIPTS.targetKind;

const cannotImportPermission = (target: string) => `cannotImport: ["${target}"]`;

const violationsOfTargets = (
  grant: { readonly path: string; readonly cannotImport: readonly string[] },
  exists: (candidate: string) => boolean,
) => {
  const violations: (CannotImportTargetMissing | RedundantGrant)[] = [];
  for (const target of grant.cannotImport.filter((candidate) => !exists(candidate))) {
    violations.push(new CannotImportTargetMissing({ path: grant.path, target }));
  }
  for (const target of grant.cannotImport.filter((candidate) =>
    repeatsSourceNeverImportsScripts(grant.path, candidate),
  )) {
    violations.push(
      new RedundantGrant({
        path: grant.path,
        permission: cannotImportPermission(target),
        reason: `files in ${SOURCE_NEVER_IMPORTS_SCRIPTS.grantPath}/ cannot import ${SOURCE_NEVER_IMPORTS_SCRIPTS.target}/`,
      }),
    );
  }
  return violations;
};

const boundariesFor = (
  grants: readonly { readonly path: string; readonly cannotImport: readonly string[] }[],
) =>
  grants
    .map((grant) => ({
      path: grant.path,
      cannotImport: grant.cannotImport.filter(
        (target) => !repeatsSourceNeverImportsScripts(grant.path, target),
      ),
    }))
    .filter(({ cannotImport }) => cannotImport.length > 0);

const bansForImporter = (
  boundaries: ReturnType<typeof boundariesFor>,
  importer: string,
  kind: ReturnType<typeof fileKindOf>,
) => [
  ...(kind === SOURCE_NEVER_IMPORTS_SCRIPTS.importerKind ? [SOURCE_NEVER_IMPORTS_SCRIPTS] : []),
  ...boundaries
    .filter(({ path }) => isWithin(importer, path))
    .flatMap(({ path, cannotImport }) =>
      cannotImport
        .filter((target) => !isWithin(importer, target))
        .map((target) => ({ target, grantPath: path, isBuiltIn: false }) as const),
    ),
];

const crossedBans = (
  bans: ReturnType<typeof bansForImporter>,
  importedPath: string,
  kind: ReturnType<typeof fileKindOf>,
) =>
  bans.filter((ban) =>
    ban.isBuiltIn ? ban.targetKind === kind : isWithin(importedPath, ban.target),
  );

const containingTargetIssues = (path: string, targets: readonly string[]) =>
  targets
    .filter((target) => isWithin(path, target))
    .map((target) => ({ path: [path, "cannotImport"], issue: `"${target}" contains "${path}"` }));

export const IMPORT_RESTRICTIONS = {
  Crossed: CannotImportCrossed,
  TargetMissing: CannotImportTargetMissing,
  violationsOfTargets,
  boundariesFor,
  bansForImporter,
  crossedBans,
  containingTargetIssues,
} as const;
