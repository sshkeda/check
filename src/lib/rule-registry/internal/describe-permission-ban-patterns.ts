import type { IMPORT_META } from "../../../shared/bans-each-permission-lifts.ts";

export const moduleBan = (
  modulePatterns: readonly string[],
  exceptImportNames: readonly string[] = [],
) => ({ kind: "module", modulePatterns, exceptImportNames }) as const;

export const importsBan = (modulePattern: string, importNames: readonly string[]) =>
  ({ kind: "imports", modulePattern, importNames }) as const;

export const globalMembersBan = (
  globalObject: typeof IMPORT_META | "Bun" | "process",
  memberNames: readonly string[],
) => ({ kind: "global-members", globalObject, memberNames }) as const;

export const effectMembersBan = (
  memberPathPrefixes: readonly (readonly [string, ...string[]])[],
  exceptExactMemberPaths: typeof memberPathPrefixes = [],
) => ({ kind: "effect-members", memberPathPrefixes, exceptExactMemberPaths }) as const;

export const declaredMembersBan = (
  memberNames: readonly string[],
  declarationFile: RegExp,
  {
    directImports = [],
    namesTheImport = false,
    namesTheModule = false,
  }: {
    readonly directImports?: readonly string[];
    readonly namesTheImport?: boolean;
    readonly namesTheModule?: boolean;
  } = {},
) =>
  ({
    kind: "declared-members",
    memberNames,
    declarationFile,
    directImports,
    namesTheImport,
    namesTheModule,
  }) as const;

export const DYNAMIC_IMPORT_BAN = { kind: "dynamic-import" } as const;

export const createdRequireBan = (
  modulePattern: string,
  importNames: readonly string[],
  exceptMemberNames: readonly string[],
) => ({ kind: "created-require", modulePattern, importNames, exceptMemberNames }) as const;

export const CREATED_REQUIRE_USAGE = "a require createRequire returns";
export const CREATE_REQUIRE_VALUE_USAGE = "createRequire used other than by a call";

export const BANS_NO_GRANT_LIFTS = "onlyThoseNoGrantLifts";

export const UNUSED_GRANT_REPORTED = "reported";

export const unusedGrantMessage = (permission: string) =>
  `this file is granted ${permission}, but uses nothing ${permission} allows`;
