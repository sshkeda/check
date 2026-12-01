import { Result, Schema, SchemaIssue } from "effect";

import {
  CODE_GRANTS,
  rulesGranting,
  lintRulesForDeclaredServices,
  RULE_REGISTRY,
  fileKindLintOverrides,
} from "../lib/rule-registry/index.ts";
import { fileKindOf } from "./classify-package-paths.ts";
import { MalformedGrant, PermissionGrantsRefused } from "./permission-grant-errors.ts";

const isCodeGrant = Schema.is(Schema.Literals(CODE_GRANTS));
const {
  grant: GRANT,
  entries: GRANTS,
  paths: GRANT_PATHS,
  againstPaths: GRANTS_AGAINST_THEIR_PATHS,
} = RULE_REGISTRY.grantValidation;

const STANDARD_SCHEMA_ISSUES = SchemaIssue.makeFormatterStandardSchemaV1();

const unusedCodeGrantsRule = (path: string, permissions: readonly string[]) => {
  const codeGrants = permissions.filter((permission) => isCodeGrant(permission));
  const { configKey, severity, insideTestsOption } = RULE_REGISTRY.unusedCodeGrants;
  const place = fileKindOf(path) === "test" ? { testHome: insideTestsOption } : {};
  return codeGrants.length > 0
    ? ({ [configKey]: [severity, { permissions: codeGrants, ...place }] } as const)
    : {};
};

const grantOverride = (
  grant: Extract<ReturnType<typeof recordedGrantsOf>, { grants: unknown }>["grants"][number],
) => ({
  files: [`./${grant.path.replaceAll("[", String.raw`\[`).replaceAll("]", String.raw`\]`)}`],
  rules: {
    ...Object.fromEntries(
      grant.permissions.flatMap((permission) =>
        rulesGranting(permission).map((rule) => [rule.configKey, rule.grant.setting()]),
      ),
    ),
    ...unusedCodeGrantsRule(grant.path, grant.permissions),
    ...lintRulesForDeclaredServices(grant.declaresServices),
  },
});

const DECODE_OPTIONS = {
  errors: "all",
  onExcessProperty: "error",
  reportInput: true,
} as const;

const grantLocation = (
  issuePath: ReturnType<typeof STANDARD_SCHEMA_ISSUES>["issues"][number]["path"],
) =>
  (issuePath ?? [])
    .map((segment) => (typeof segment === "object" ? segment.key : segment))
    .map((key, index) => {
      if (index === 0) {
        return `"${String(key)}"`;
      }
      return typeof key === "number" ? `[${key}]` : `.${String(key)}`;
    })
    .join("");

const malformedGrants = (decoded: Result.Result<unknown, Schema.SchemaError>) =>
  Result.isFailure(decoded)
    ? STANDARD_SCHEMA_ISSUES(decoded.failure.issue).issues.map(
        (issue) =>
          new MalformedGrant({
            issuePath: grantLocation(issue.path),
            issueMessage: issue.message,
          }),
      )
    : [];

export const recordedGrantsOf = (permissionsByPath: unknown) => {
  const decoded = Schema.decodeUnknownResult(GRANTS)(permissionsByPath, DECODE_OPTIONS);
  const violations = [
    Schema.decodeUnknownResult(GRANT_PATHS)(permissionsByPath, DECODE_OPTIONS),
    decoded,
    Schema.decodeUnknownResult(GRANTS_AGAINST_THEIR_PATHS)(permissionsByPath, DECODE_OPTIONS),
  ].flatMap((result) => malformedGrants(result));
  const isRefused = Result.isFailure(decoded) || violations.length > 0;
  if (isRefused) {
    return { violations };
  }
  const grants = Object.entries(decoded.success).map(([path, grant]) => ({
    path,
    permissions: grant.permissions ?? [],
    declaresServices: grant.declaresServices ?? [],
    cannotImport: grant.cannotImport ?? [],
  }));
  return { grants };
};

export const grantPermissions = <Config>(
  config: Config,
  permissionsByPath: Readonly<
    Record<
      string,
      {
        readonly [Key in keyof typeof GRANT.Type]-?: Required<Pick<typeof GRANT.Type, Key>> &
          typeof GRANT.Type;
      }[keyof typeof GRANT.Type]
    >
  >,
) => {
  const recorded = recordedGrantsOf(permissionsByPath);
  if ("violations" in recorded) {
    const failure = new PermissionGrantsRefused({ violations: recorded.violations });
    failure.stack = `${failure._tag}: ${failure.message}`;
    throw failure;
  }
  const overrides = [
    ...fileKindLintOverrides,
    ...recorded.grants
      .filter((grant) => grant.permissions.length > 0 || grant.declaresServices.length > 0)
      .map((grant) => grantOverride(grant)),
  ];
  return { ...config, overrides };
};
