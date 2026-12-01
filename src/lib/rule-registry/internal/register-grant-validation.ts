import { Array as Arrays, Schema } from "effect";

import { FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { IMPORT_RESTRICTIONS } from "./register-import-restrictions.ts";
import {
  DIRECTORY,
  FILE_TYPE,
  GENERATED,
  PERMISSION_GRANTS,
} from "./register-permission-grants.ts";
import { isMarkdown } from "./register-project-grants.ts";

const GLOB_CHARACTERS = /[*?[\]{}]/u;
const ROUTE_PARAMETER_SEGMENT = /^\[\[?(?:\.\.\.)?[A-Za-z0-9_-]+\]\]?$/u;

const isGlobPath = (path: string) =>
  path
    .split("/")
    .some((segment) => !ROUTE_PARAMETER_SEGMENT.test(segment) && GLOB_CHARACTERS.test(segment));

const ABORT_ON_FAILURE = true;

const pathRule = (isAllowed: (path: string) => boolean, violation: (path: string) => string) =>
  Schema.makeFilter(
    (path: string) => isAllowed(path) || violation(path),
    undefined,
    ABORT_ON_FAILURE,
  );

export const normalizedPath = (path: string) =>
  path
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".")
    .join("/");

const GRANT_PATH = Schema.String.check(
  pathRule(
    (path) => path !== "",
    () => "is not a path",
  ),
  pathRule(
    (path) => !path.includes("\\"),
    () => "uses backslashes",
  ),
  pathRule(
    (path) => !isGlobPath(path),
    () => "is a glob",
  ),
  pathRule(
    (path) => !path.startsWith("!"),
    () => "is a negated pattern",
  ),
  pathRule(
    (path) => !path.startsWith("/"),
    () => "is an absolute path",
  ),
  pathRule(
    (path) => !path.split("/").includes(".."),
    () => "has a .. segment",
  ),
  pathRule(
    (path) => normalizedPath(path) === path,
    () => "is not a normalized path",
  ),
);

const RETIRED_PERMISSIONS = new Map([
  ["errors", "error classes may be declared in any file"],
  ["script", `files directly in ${FILE_KIND_DIRECTORIES.script}/ run tasks`],
]);

const RENAMED_PERMISSIONS = new Map([["locksFiles", PERMISSION_GRANTS.opensFileHandles.name]]);

const nonEmptyList = <Entry extends Schema.Top>(entry: Entry) =>
  Schema.Array(entry).check(Schema.isNonEmpty({ message: "is empty" }));

export const grantSchemasFor = <const Names extends readonly string[]>(permissionNames: Names) => {
  const PERMISSION = Schema.String.annotate({ message: "is not a permission name" })
    .check(
      Schema.makeFilter((name: string) => {
        const retirement = RETIRED_PERMISSIONS.get(name);
        return retirement === undefined || `${name} is retired: ${retirement}`;
      }),
      Schema.makeFilter((name: string) => {
        const newName = RENAMED_PERMISSIONS.get(name);
        return newName === undefined || `${name} was renamed to ${newName}`;
      }),
    )
    .pipe(Schema.decodeTo(Schema.Literals(permissionNames)));

  const PERMISSIONS = nonEmptyList(PERMISSION);

  const GRANT_FIELDS = {
    permissions: Schema.optionalKey(PERMISSIONS),
    declaresServices: Schema.optionalKey(nonEmptyList(Schema.NonEmptyString)),
    cannotImport: Schema.optionalKey(nonEmptyList(GRANT_PATH)),
  };

  const GRANT = Schema.Struct(GRANT_FIELDS)
    .annotate({
      messageUnexpectedKey: `is not one of the grant keys ${Object.keys(GRANT_FIELDS).join(", ")}`,
    })
    .check(Schema.makeFilter((grant) => Object.keys(grant).length > 0 || "grants nothing"));

  const isGrant = Schema.is(GRANT);
  const UNDECODED_GRANT = Schema.Record(Schema.String, Schema.Unknown);
  const isUndecodedGrant = Schema.is(UNDECODED_GRANT);
  const isList = Schema.is(Schema.Array(Schema.Unknown));
  const isString = Schema.is(Schema.String);

  const repeatedItems = (path: string, grant: typeof UNDECODED_GRANT.Type) =>
    Object.keys(GRANT_FIELDS).flatMap((key) => {
      const list = grant[key];
      const names = isList(list) ? list.filter((item) => isString(item)) : [];
      const repeated = names.filter((name, index) => names.indexOf(name) !== index);
      return Arrays.dedupe(repeated).map((name) => ({
        path: [path, key],
        issue: `lists "${name}" twice`,
      }));
    });

  const grantMismatches = (
    path: string,
    grant: typeof GRANT.Type,
  ): readonly Schema.FilterIssue[] => {
    const permissions = grant.permissions ?? [];
    const grantsOnlyFileType =
      permissions.length > 0 &&
      permissions.every((permission) => permission === FILE_TYPE) &&
      Object.keys(grant).length === 1;
    const grantsGenerated = permissions.includes(GENERATED);
    const grantsGeneratedWithOtherPermissions =
      grantsGenerated && (permissions.length !== 1 || Object.keys(grant).length !== 1);
    const grantsDirectory = permissions.includes(DIRECTORY);
    const grantsMarkdownMoreThanFileType =
      isMarkdown(path) && !grantsOnlyFileType && !grantsDirectory && !grantsGenerated;
    return [
      ...(grantsGeneratedWithOtherPermissions
        ? [
            {
              path: [path],
              issue:
                "generated outputs cannot also have permissions, declared services or import restrictions",
            },
          ]
        : []),
      ...IMPORT_RESTRICTIONS.containingTargetIssues(path, grant.cannotImport ?? []),
      ...(grantsMarkdownMoreThanFileType
        ? [
            {
              path: [path],
              issue: `is Markdown, so it may only be granted ${FILE_TYPE}`,
            },
          ]
        : []),
    ];
  };

  const GRANT_PATHS = Schema.Record(
    Schema.String.pipe(Schema.decodeTo(GRANT_PATH)),
    Schema.Unknown,
  );

  const GRANTS = Schema.Record(Schema.String, GRANT);

  const GRANTS_AGAINST_THEIR_PATHS = Schema.Record(Schema.String, Schema.Unknown).check(
    Schema.makeFilter((grants) => {
      const entries = Object.entries(grants);
      return [
        ...entries.flatMap(([path, grant]) =>
          isUndecodedGrant(grant) ? repeatedItems(path, grant) : [],
        ),
        ...entries.flatMap(([path, grant]) => (isGrant(grant) ? grantMismatches(path, grant) : [])),
      ];
    }),
  );

  return {
    grant: GRANT,
    entries: GRANTS,
    paths: GRANT_PATHS,
    againstPaths: GRANTS_AGAINST_THEIR_PATHS,
  };
};
