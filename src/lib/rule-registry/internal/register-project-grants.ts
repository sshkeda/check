import { GENERATED, PATCH } from "./register-permission-grants.ts";

export const hasExactGrant = (
  grants: readonly { readonly path: string; readonly permissions?: readonly string[] }[],
  path: string,
  permission: string,
) =>
  grants.some((grant) => grant.path === path && grant.permissions?.includes(permission) === true);

const MARKDOWN_EXTENSIONS = [".md", ".markdown"] as const;

export const isMarkdown = (path: string) =>
  MARKDOWN_EXTENSIONS.some((extension) => path.toLowerCase().endsWith(extension));

const PATCHED_DEPENDENCIES_FIELD = "patchedDependencies";
const PATCH_FILE_EXTENSION = ".patch";

const BUN_PATCH_FILE_NAME_ESCAPES = new Map([
  ["/", "%2F"],
  ["\\", "%5c"],
  [" ", "%20"],
  ["\n", "%0A"],
  ["\r", "%0D"],
  ["\t", "%09"],
  [":", "%3A"],
  ["?", "%3F"],
  ["*", "%2A"],
  ['"', "%22"],
  ["<", "%3C"],
  [">", "%3E"],
  ["|", "%7C"],
]);
const BUN_PATCH_FILE_NAME_ESCAPED_CHARACTER = /[/\\ \n\r\t:?*"<>|]/gu;
const URL_AUTHORITY = /^(?<scheme>[^:]*:\/\/)(?<authority>[^/?#]*)(?<rest>[\s\S]*)$/u;

const withoutUrlCredentials = (key: string) => {
  const groups = URL_AUTHORITY.exec(key)?.groups;
  if (groups === undefined) {
    return key;
  }
  const { scheme = "", authority = "", rest = "" } = groups;
  const host = authority.slice(authority.lastIndexOf("@") + 1);
  const queryStart = rest.includes("?") ? rest.indexOf("?") : rest.length;
  const query = rest.slice(queryStart);
  const fragment = query.includes("#") ? query.slice(query.indexOf("#")) : "";
  return `${scheme}${host}${rest.slice(0, queryStart)}${fragment}`;
};

const bunPatchFileNameOf = (dependency: string) =>
  `${withoutUrlCredentials(dependency)}${PATCH_FILE_EXTENSION}`.replaceAll(
    BUN_PATCH_FILE_NAME_ESCAPED_CHARACTER,
    (character) => BUN_PATCH_FILE_NAME_ESCAPES.get(character) ?? character,
  );

export const PATCH_GRANT = {
  permission: PATCH,
  manifestField: PATCHED_DEPENDENCIES_FIELD,
  fileNameOf: bunPatchFileNameOf,
  covers: (path: string, grants: Parameters<typeof hasExactGrant>[0]) =>
    path.endsWith(PATCH_FILE_EXTENSION) && hasExactGrant(grants, path, PATCH),
} as const;

export const GENERATED_GRANT = {
  permission: GENERATED,
  pathsOf: (grants: Parameters<typeof hasExactGrant>[0]) =>
    new Set(
      grants
        .filter(({ permissions }) => permissions?.includes(GENERATED) === true)
        .map(({ path }) => path),
    ),
} as const;
