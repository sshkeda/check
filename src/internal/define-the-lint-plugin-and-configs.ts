import { defineRule, eslintCompatPlugin } from "@oxlint/plugins";
import { Record } from "effect";

import {
  everyBanOf,
  restrictedOxlintOptions,
  projectCheckPluginRules,
  RULE_REGISTRY,
} from "../lib/rule-registry/index.ts";
import { CONSOLE, IMPORT_META } from "../shared/bans-each-permission-lifts.ts";
import { grantPermissions } from "../shared/record-and-grant-permissions-by-path.ts";
import { noAbbreviations } from "./ban-abbreviated-words-in-declared-names.ts";
import { noLoneBlocks } from "./ban-blocks-that-scope-no-declaration.ts";
import { noDependencyMemberBypass } from "./ban-bypassing-dependency-members.ts";
import { noUncalledMembers } from "./ban-checked-members-outside-calls.ts";
import { noComments } from "./ban-comments.ts";
import { noManualTag, noTagBranching } from "./ban-comparing-or-switching-on-tag.ts";
import { noTestTimeouts } from "./ban-deadlines-inside-tests.ts";
import { noDeclaredValues } from "./ban-declared-values.ts";
import { effectOperationRule } from "./ban-dropped-failures-detached-fibers-sleeps-and-untraced-functions.ts";
import { noFailuresAsResults } from "./ban-failures-collected-as-results.ts";
import { noUnnamedFallbacks } from "./ban-fallbacks-of-named-recoveries.ts";
import { noFixedFallbacks } from "./ban-fixed-values-in-recoveries.ts";
import { noOverloads } from "./ban-function-overloads.ts";
import { noPlainErrorFailures } from "./ban-global-error-in-failure-types.ts";
import { noErrorInstanceof } from "./ban-instanceof-in-effect-recovery-callbacks.ts";
import { noLet, noMutableRef } from "./ban-let-and-effect-mutable-ref.ts";
import { noIndexLogic } from "./ban-logic-in-index-files.ts";
import { noNamespaceAliases } from "./ban-namespaces-used-without-a-member.ts";
import { nodeBuiltinRule } from "./ban-node-builtins-that-effect-replaces.ts";
import { noUncheckedParsing } from "./ban-parsing-outside-data-without-a-schema.ts";
import { noPromiseCombinators } from "./ban-promise-combinators.ts";
import { noRawProcessSignals } from "./ban-raw-process-signals.ts";
import { noReExports } from "./ban-re-exports.ts";
import { noClockReadsAndSleeps } from "./ban-reading-the-clock-and-sleeping-outside-effect.ts";
import { noExistsRecovery } from "./ban-recovering-file-system-exists.ts";
import { noRetiredWords } from "./ban-retired-words-in-names.ts";
import { noInstantRetries } from "./ban-retries-without-a-wait.ts";
import { noGlobScan } from "./ban-scanning-directories-with-bun-glob.ts";
import { globalRule } from "./ban-timer-globals-and-the-global-object.ts";
import { noSchedules } from "./ban-timer-schedules-without-deadlines.ts";
import { noTypeDeclarations } from "./ban-type-and-interface-declarations.ts";
import { noTypePredicates } from "./ban-type-predicates.ts";
import { noUnknownBoundaries } from "./ban-unknown-in-function-signatures.ts";
import { noVagueErrorNames } from "./ban-vague-error-class-names.ts";
import { noVagueFileNames } from "./ban-vague-file-names.ts";
import { permissionBanRule } from "./ban-what-a-file-is-not-granted.ts";
import { noWhile } from "./ban-while-do-while-and-for-loops.ts";
import { noNativePrototypeWrites } from "./ban-writes-to-native-prototypes.ts";
import { noSharedHolders } from "./ban-writing-captured-objects-inside-effect-callbacks.ts";
import {
  consoleMembersNoConsoleReports,
  noNodeConsole,
} from "./confine-node-console-to-its-console-export.ts";
import {
  noServiceDeclarations,
  noUnusedServiceGrants,
} from "./confine-service-declarations-to-granted-files.ts";
import { noStdioService } from "./confine-the-stdio-service-to-terminal-output.ts";
import {
  noAssertions,
  noTestRunners,
} from "./keep-assertions-in-the-test-home-and-ban-test-runners.ts";
import { noTestingHelpers } from "./keep-effect-testing-helpers-in-test-files.ts";
import { bansByKind } from "./match-banned-modules-and-globals.ts";
import { requireTypedLintEvidence } from "./read-typed-lint-evidence.ts";
import { unusedCodeGrantRule } from "./report-code-grants-nothing-uses.ts";
import { noEditsDuringCheck } from "./report-files-edited-during-check.ts";
import { noUnnamedCompoundConditions } from "./require-a-named-const-for-compound-conditions.ts";
import { noLooseLiteralConstants } from "./require-capital-snake-case-and-as-const-on-literal-constants.ts";
import { noMismatchedServiceKeys } from "./require-service-keys-to-end-with-their-class-name.ts";
import { noUnsortedTypeConstituents } from "./sort-type-constituents.ts";

export const { RESTRICTED_IMPORT_PATHS, RESTRICTED_PROPERTIES, RESTRICTED_TYPES } =
  restrictedOxlintOptions();

const GLOBALS_WHOSE_MEMBERS_PERMISSIONS_BAN = Object.values(RULE_REGISTRY.permissionBans)
  .flatMap((entry) => bansByKind(everyBanOf(entry)).globalMembers)
  .map(({ globalObject }) => globalObject)
  .filter((globalObject) => globalObject !== IMPORT_META);

const { rules, severities } = projectCheckPluginRules((ruleById) => [
  [RULE_REGISTRY.editsDuringCheck, noEditsDuringCheck],
  [RULE_REGISTRY.typeConstituents, noUnsortedTypeConstituents],
  [RULE_REGISTRY.errorInstanceof, noErrorInstanceof],
  [RULE_REGISTRY.abbreviations, noAbbreviations],
  [RULE_REGISTRY.retiredWords, noRetiredWords],
  [RULE_REGISTRY.vagueFileNames, noVagueFileNames],
  [RULE_REGISTRY.indexLogic, noIndexLogic],
  [RULE_REGISTRY.vagueErrorNames, noVagueErrorNames],
  [RULE_REGISTRY.plainErrorFailures, noPlainErrorFailures],
  [RULE_REGISTRY.comments, noComments],
  [RULE_REGISTRY.manualTag, noManualTag],
  [RULE_REGISTRY.tagBranching, noTagBranching],
  [RULE_REGISTRY.mismatchedServiceKeys, noMismatchedServiceKeys],
  [RULE_REGISTRY.clock, noClockReadsAndSleeps],
  [RULE_REGISTRY.uncheckedParsing, noUncheckedParsing],
  [RULE_REGISTRY.schedules, noSchedules],
  [RULE_REGISTRY.instantRetries, noInstantRetries],
  [RULE_REGISTRY.serviceRules.declarations, noServiceDeclarations],
  [RULE_REGISTRY.serviceRules.unusedGrants, noUnusedServiceGrants],
  [
    RULE_REGISTRY.unusedCodeGrants,
    unusedCodeGrantRule((id) =>
      id === RULE_REGISTRY.globalConsole.id ? consoleMembersNoConsoleReports : ruleById(id),
    ),
  ],
  [RULE_REGISTRY.globScan, noGlobScan],
  [RULE_REGISTRY.unknownBoundaries, noUnknownBoundaries],
  [RULE_REGISTRY.nativePrototypeWrites, noNativePrototypeWrites],
  [RULE_REGISTRY.dependencyMembers, noDependencyMemberBypass],
  [RULE_REGISTRY.rawProcessSignals, noRawProcessSignals],
  [RULE_REGISTRY.promiseCombinators, noPromiseCombinators],
  [RULE_REGISTRY.literalConstants, noLooseLiteralConstants],
  [RULE_REGISTRY.typeDeclarations, noTypeDeclarations],
  [RULE_REGISTRY.declaredValues, noDeclaredValues],
  [RULE_REGISTRY.typePredicates, noTypePredicates],
  [RULE_REGISTRY.stdio.service, noStdioService],
  [RULE_REGISTRY.nodeConsole, noNodeConsole],
  [RULE_REGISTRY.failuresAsResults, noFailuresAsResults],
  [RULE_REGISTRY.overloads, noOverloads],
  [RULE_REGISTRY.reExports, noReExports],
  [RULE_REGISTRY.testingHelpers, noTestingHelpers],
  [RULE_REGISTRY.assertions, noAssertions],
  [RULE_REGISTRY.testRunners, noTestRunners],
  [RULE_REGISTRY.compoundConditions, noUnnamedCompoundConditions],
  [RULE_REGISTRY.letBindings, noLet],
  [RULE_REGISTRY.mutableRef, noMutableRef],
  [RULE_REGISTRY.loops, noWhile],
  [RULE_REGISTRY.loneBlocks, noLoneBlocks],
  [RULE_REGISTRY.sharedHolders, noSharedHolders],
  [RULE_REGISTRY.uncalledMembers, noUncalledMembers],
  [RULE_REGISTRY.unnamedFallbacks, noUnnamedFallbacks],
  [RULE_REGISTRY.existsRecovery, noExistsRecovery],
  [RULE_REGISTRY.fixedFallbacks, noFixedFallbacks],
  [
    RULE_REGISTRY.namespaceAliases,
    noNamespaceAliases(
      new Set([
        ...RESTRICTED_PROPERTIES.map(({ object }) => object),
        ...GLOBALS_WHOSE_MEMBERS_PERMISSIONS_BAN,
        ...RULE_REGISTRY.uncalledMembers.globalMembers.keys(),
        CONSOLE,
      ]),
    ),
  ],
  ...Object.values(RULE_REGISTRY.effectOperations).map(
    (entry) => [entry, effectOperationRule(entry)] as const,
  ),
  ...RULE_REGISTRY.nodeBuiltins.map((entry) => [entry, nodeBuiltinRule(entry)] as const),
  ...RULE_REGISTRY.globals.map((entry) => [entry, globalRule(entry)] as const),
  ...Record.toEntries(RULE_REGISTRY.permissionBans).map(
    ([permission, entry]) => [entry, permissionBanRule(permission)] as const,
  ),
  [RULE_REGISTRY.testTimeouts, noTestTimeouts],
]);

const noStandaloneRun = defineRule({
  createOnce() {
    requireTypedLintEvidence();
    return {};
  },
});

export default eslintCompatPlugin({
  meta: { name: "sshkeda" },
  rules: { "no-standalone-run": noStandaloneRun, ...rules },
});

const baseConfig = {
  ignorePatterns: ["**/node_modules/**"],
  options: { typeAware: true, denyWarnings: true },
  plugins: RULE_REGISTRY.oxlint.plugins,
  jsPlugins: [{ name: "sshkeda", specifier: import.meta.filename }],
  categories: RULE_REGISTRY.oxlint.categories,
  rules: Object.fromEntries([
    ...Object.entries(severities),
    ...Object.entries(RULE_REGISTRY.oxlint.nativeRules),
  ]),
} as const;

export const lintConfig = (permissionsByPath: Parameters<typeof grantPermissions>[1]) =>
  grantPermissions(baseConfig, permissionsByPath);

export const FORMAT_CONFIG = {
  sortImports: true,
  useTabs: false,
  tabWidth: 2,
  printWidth: 100,
  endOfLine: "lf",
  insertFinalNewline: true,
  singleQuote: false,
} as const;
