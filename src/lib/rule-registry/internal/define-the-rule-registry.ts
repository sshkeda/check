import type { fileKindOf } from "../../../shared/classify-package-paths.ts";
import { FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { API_RULES } from "./register-api-rules.ts";
import { BUN_TYPE_CHECK_RULES } from "./register-bun-type-check-rules.ts";
import { CAPABILITY_BANS, SYNC_FILE_ACCESS_BAN } from "./register-capability-bans.ts";
import { CONSOLE_RULES } from "./register-console-rules.ts";
import { DECLARED_USE_AND_FAILURE_RULES } from "./register-declared-use-and-failure-rules.ts";
import { EFFECT_DIAGNOSTIC_RULES } from "./register-effect-diagnostic-rules.ts";
import { EFFECT_OPERATION_RULES } from "./register-effect-operation-rules.ts";
import { EXPORT_PLACEMENT_RULES } from "./register-export-placement-rules.ts";
import { EXPORT_ROOT_RULES } from "./register-export-roots.ts";
import { FAILURE_AND_SAFETY_RULES } from "./register-failure-and-safety-rules.ts";
import { FILE_TYPE_RULES } from "./register-file-type-rules.ts";
import { FORMATTING_RULES } from "./register-formatter-rules.ts";
import { grantSchemasFor } from "./register-grant-validation.ts";
import { IMPORT_BOUNDARY_RULES } from "./register-import-boundary-rules.ts";
import { INDEX_RE_EXPORT_RULES } from "./register-index-re-export-rules.ts";
import { LAYER_AND_INFERENCE_RULES } from "./register-layer-and-inference-rules.ts";
import { LAYOUT_GRANT_RULES } from "./register-layout-grant-rules.ts";
import { MODULE_LAYOUT_RULES, PATH_CASING } from "./register-module-layout-rules.ts";
import { NAME_AND_WIRING_RULES, SERVICE_REGISTRATION } from "./register-name-and-wiring-rules.ts";
import { NATIVE_OXLINT_RULES } from "./register-native-oxlint-rules.ts";
import { GLOBAL_RULES, NODE_BUILTIN_RULES } from "./register-node-replacements-and-globals.ts";
import { OXLINT_CATEGORIES, OXLINT_PLUGINS } from "./register-oxlint-categories.ts";
import { PACKAGE_ENTRY_RULES } from "./register-package-entry-rules.ts";
import { LAYOUT_RULES } from "./register-package-layout-rules.ts";
import { PERMISSION_GRANTS } from "./register-permission-grants.ts";
import { PHYSICAL_INPUT_RULES } from "./register-physical-input-rules.ts";
import { GENERATED_GRANT, PATCH_GRANT } from "./register-project-grants.ts";
import { RECOVERY_AND_TYPE_RULES, UNUSED_CODE_GRANTS } from "./register-recovery-and-type-rules.ts";
import { RECOVERY_BANS } from "./register-recovery-bans.ts";
import { SHEBANG_RULES } from "./register-shebang-rules.ts";
import { STDIO_RULES } from "./register-stdio-rules.ts";
import { TEST_AND_COMMENT_RULES } from "./register-test-and-comment-rules.ts";
import { TIMING_RULES } from "./register-timing-rules.ts";
import { SYNTAX_RULES } from "./register-type-and-syntax-rules.ts";
import { TYPESCRIPT_CONFIG_RULES } from "./register-typescript-config-rules.ts";
import { UNSAFE_ENUM_RULE } from "./register-unsafe-enum-rule.ts";

const PERMISSION_BANS = {
  ...CAPABILITY_BANS,
  ...RECOVERY_BANS,
  syncFileAccess: SYNC_FILE_ACCESS_BAN,
};

export const bansNoGrantLifts = (entry: (typeof PERMISSION_BANS)[keyof typeof PERMISSION_BANS]) =>
  "bannedEvenWhenGranted" in entry ? entry.bannedEvenWhenGranted.bans : [];

export const everyBanOf = (entry: Parameters<typeof bansNoGrantLifts>[0]) => [
  ...entry.bans,
  ...bansNoGrantLifts(entry),
];

const permissionGrants = Object.values(PERMISSION_GRANTS);
const permissionNames = permissionGrants.map(({ name }) => name);

export const CODE_GRANTS = permissionGrants
  .filter((grant) => "codeReplayOrder" in grant)
  .toSorted((left, right) => left.codeReplayOrder - right.codeReplayOrder)
  .map(({ name }) => name);

const registeredRules = {
  ...CONSOLE_RULES,
  ...DECLARED_USE_AND_FAILURE_RULES,
  ...LAYER_AND_INFERENCE_RULES,
  ...PHYSICAL_INPUT_RULES,
  ...FORMATTING_RULES,
  typescriptConfig: TYPESCRIPT_CONFIG_RULES,
  bunTypeCheck: BUN_TYPE_CHECK_RULES,
  enumAssignments: UNSAFE_ENUM_RULE,
  effectDiagnostics: EFFECT_DIAGNOSTIC_RULES,
  ...RECOVERY_AND_TYPE_RULES,
  permissionBans: PERMISSION_BANS,
  ...TIMING_RULES,
  ...FAILURE_AND_SAFETY_RULES,
  ...TEST_AND_COMMENT_RULES,
  unusedCodeGrants: UNUSED_CODE_GRANTS,
  ...API_RULES,
  ...NAME_AND_WIRING_RULES,
  ...SYNTAX_RULES,
  ...SERVICE_REGISTRATION,
  nodeBuiltins: NODE_BUILTIN_RULES,
  globals: GLOBAL_RULES,
  effectOperations: EFFECT_OPERATION_RULES,
  stdio: STDIO_RULES,
  fileTypes: FILE_TYPE_RULES,
  layout: LAYOUT_RULES,
  indexReExports: INDEX_RE_EXPORT_RULES,
  importBoundaries: IMPORT_BOUNDARY_RULES,
  exportPlacement: EXPORT_PLACEMENT_RULES,
  exportRoots: EXPORT_ROOT_RULES,
  packageEntries: PACKAGE_ENTRY_RULES,
  shebangs: SHEBANG_RULES,
  layoutGrants: LAYOUT_GRANT_RULES,
  moduleLayout: MODULE_LAYOUT_RULES,
  pathCasing: PATH_CASING,
  generatedGrant: GENERATED_GRANT,
  patchGrant: PATCH_GRANT,
  oxlint: {
    categories: OXLINT_CATEGORIES,
    plugins: OXLINT_PLUGINS,
    nativeRules: NATIVE_OXLINT_RULES,
  },
} as const;

const entries = [
  ...Object.values(registeredRules.permissionBans),
  ...Object.values(registeredRules.effectOperations),
  ...Object.values(registeredRules),
  registeredRules.stdio.service,
  ...registeredRules.nodeBuiltins,
];

const grantableRules = entries.filter((entry) => "grant" in entry);

export const RULE_REGISTRY = {
  ...registeredRules,
  permissionNames,
  grantValidation: grantSchemasFor(permissionNames),
} as const;

export const rulesGranting = (permission: string) =>
  grantableRules.filter((entry) => entry.grant.name === permission);

export const grantReplayFor = (permission: string, kind: ReturnType<typeof fileKindOf>) =>
  rulesGranting(permission).map((entry) => {
    const { id, grant } = entry;
    const hasOverride = "fileKindOverride" in entry && entry.fileKindOverride.kind === kind;
    const runsWithoutGrant = hasOverride
      ? entry.fileKindOverride.setting !== "off"
      : !("enabledByDefault" in entry);
    return { id, withGrant: grant.setting(), runsWithoutGrant };
  });

const fileKindRules = entries
  .filter((entry) => "fileKindOverride" in entry)
  .toSorted((left, right) => left.fileKindOverride.order - right.fileKindOverride.order);

export const fileKindLintOverrides = [
  { kind: "script", glob: `./${FILE_KIND_DIRECTORIES.script}/*` },
  { kind: "test", glob: `./${FILE_KIND_DIRECTORIES.test}/**` },
].map(({ kind, glob }) => ({
  files: [glob],
  rules: Object.fromEntries(
    fileKindRules
      .filter(({ fileKindOverride }) => fileKindOverride.kind === kind)
      .map(({ configKey, fileKindOverride }) => [configKey, fileKindOverride.setting]),
  ),
}));
