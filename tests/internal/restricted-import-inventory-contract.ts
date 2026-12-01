import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { RESTRICTED_IMPORT_PATHS } from "../../src/index.ts";
import { bansByKind } from "../../src/internal/match-banned-modules-and-globals.ts";
import { CODE_GRANTS, everyBanOf, RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import {
  equivalentModuleSpecifiers,
  MODULE_PATTERN_WILDCARD,
} from "../../src/shared/bans-each-permission-lifts.ts";
import {
  ALL_PERMISSIONS,
  BANNED_MODULES,
  NODE_BUILTINS,
  RESTRICTED_MEMBERS,
} from "../shared/restricted-import-samples.ts";

export const restrictedImportSamplesCoverTheConfiguredInventory = Task.make({
  name: "the CLI fixture covers the configured restricted modules, import names and grants",
  run: Effect.sync(() => {
    const builtins = RULE_REGISTRY.nodeBuiltins.flatMap(({ modules }) =>
      modules.flatMap((module) => [`node:${module}`, module, `bun:${module}`]),
    );
    const capabilityBans = Object.values(RULE_REGISTRY.permissionBans)
      .filter((entry) => "grant" in entry)
      .filter(({ grant }) => !CODE_GRANTS.some((permission) => permission === grant.name));
    const modules = [
      ...builtins,
      RULE_REGISTRY.assertions.bunModule,
      ...RULE_REGISTRY.testRunners.modules,
      `${RULE_REGISTRY.testRunners.vitestSubpath}x`,
      ...capabilityBans.flatMap((entry) =>
        bansByKind(everyBanOf(entry)).module.flatMap(({ modulePatterns }) =>
          modulePatterns.flatMap((pattern) =>
            equivalentModuleSpecifiers(pattern.replaceAll(MODULE_PATTERN_WILDCARD, "x")),
          ),
        ),
      ),
      ...RULE_REGISTRY.assertions.modules,
      ...RULE_REGISTRY.testingHelpers.modules,
    ];
    expect(builtins).toEqual([...NODE_BUILTINS]);
    expect(modules).toEqual([...BANNED_MODULES]);
    expect(capabilityBans.map(({ grant }) => grant.name)).toEqual([...ALL_PERMISSIONS]);
    expect(RESTRICTED_IMPORT_PATHS).toEqual(
      RESTRICTED_MEMBERS.map(([name, ...importNames]) => ({
        name,
        importNames,
        allowTypeImports: true,
      })),
    );
  }),
});
