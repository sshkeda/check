export {
  bansNoGrantLifts,
  everyBanOf,
  grantReplayFor,
  rulesGranting,
  RULE_REGISTRY,
  CODE_GRANTS,
  fileKindLintOverrides,
} from "./internal/define-the-rule-registry.ts";
export { restrictedOxlintOptions } from "./internal/register-native-oxlint-rules.ts";
export {
  BANS_NO_GRANT_LIFTS,
  CREATED_REQUIRE_USAGE,
  CREATE_REQUIRE_VALUE_USAGE,
  importsBan,
  UNUSED_GRANT_REPORTED,
  unusedGrantMessage,
} from "./internal/describe-permission-ban-patterns.ts";
export type { moduleBan } from "./internal/describe-permission-ban-patterns.ts";
export { SCHEMA_DECLARATION_OPERATIONS } from "./internal/register-recovery-bans.ts";
export { projectCheckPluginRules } from "./internal/describe-check-plugin-rules.ts";
export {
  FIXED_FALLBACKS_GRANTED,
  SCHEMA_DECLARATIONS_ALLOWED,
} from "./internal/register-recovery-and-type-rules.ts";
export { CONSOLE_REPLACED } from "./internal/register-console-rules.ts";
export { CONSOLE_EXPORT, NODE_CONSOLE } from "./internal/register-permission-grants.ts";
export {
  CLOCK_SLEEP_ALLOWED,
  SCHEDULES_ALLOWED_WITH_DEADLINE,
} from "./internal/register-timing-rules.ts";
export { lintRulesForDeclaredServices } from "./internal/register-name-and-wiring-rules.ts";
export { isMarkdown } from "./internal/register-project-grants.ts";
export { normalizedPath } from "./internal/register-grant-validation.ts";
