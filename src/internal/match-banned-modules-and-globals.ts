import { importsBan, RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import type { everyBanOf, moduleBan } from "../lib/rule-registry/index.ts";
import {
  equivalentModuleSpecifiers,
  MODULE_PATTERN_WILDCARD,
  moduleOfGlobalObject,
} from "../shared/bans-each-permission-lifts.ts";
import { nodeBuiltinNameOf } from "../shared/normalize-node-builtin-module-specifiers.ts";

export const bansByKind = (bans: readonly ReturnType<typeof everyBanOf>[number][]) => ({
  module: bans.flatMap((ban) => (ban.kind === "module" ? [ban] : [])),
  imports: bans.flatMap((ban) => (ban.kind === "imports" ? [ban] : [])),
  globalMembers: bans.flatMap((ban) => (ban.kind === "global-members" ? [ban] : [])),
  effectMembers: bans.flatMap((ban) => (ban.kind === "effect-members" ? [ban] : [])),
  dynamicImport: bans.flatMap((ban) => (ban.kind === "dynamic-import" ? [ban] : [])),
  createdRequire: bans.flatMap((ban) => (ban.kind === "created-require" ? [ban] : [])),
});

const escapedForRegularExpression = (text: string) =>
  text.replaceAll(/[.+?^${}()|[\]\\/]/gu, String.raw`\$&`);

export const modulePatternMatcher = (modulePattern: string) => {
  const expressions = equivalentModuleSpecifiers(modulePattern).map(
    (pattern) =>
      new RegExp(
        `^${pattern
          .split(MODULE_PATTERN_WILDCARD)
          .map((part) => escapedForRegularExpression(part))
          .join(".*")}$`,
        "u",
      ),
  );
  return (specifier: string) => expressions.some((expression) => expression.test(specifier));
};

export const importBansEquivalentToGlobalMembers = (
  bans: readonly ReturnType<typeof everyBanOf>[number][],
) =>
  bansByKind(bans).globalMembers.flatMap((ban) => {
    const module = moduleOfGlobalObject(ban.globalObject);
    return module === undefined ? [] : [importsBan(module, ban.memberNames)];
  });

export const moduleBansMatcher = (moduleBans: readonly ReturnType<typeof moduleBan>[]) => {
  const entries = moduleBans.flatMap((ban) =>
    ban.modulePatterns.map((modulePattern) => ({
      matchesModule: modulePatternMatcher(modulePattern),
      exceptImportNames: ban.exceptImportNames,
    })),
  );
  return (specifier: string, importNames: readonly (string | undefined)[]) =>
    entries.some(
      (entry) =>
        entry.matchesModule(specifier) &&
        !(
          importNames.length > 0 &&
          importNames.every((name) => name !== undefined && entry.exceptImportNames.includes(name))
        ),
    );
};

const MODULES_NODE_BUILTIN_RULES_BAN: ReadonlySet<string> = new Set(
  RULE_REGISTRY.nodeBuiltins.flatMap(({ modules }) => modules),
);

export const isBannedByANodeBuiltinRule = (specifier: string) =>
  MODULES_NODE_BUILTIN_RULES_BAN.has(nodeBuiltinNameOf(specifier));
