import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { installedTestingHelpers } from "../../scripts/internal/read-effect-testing-helpers.ts";
import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";

export const effectDeclaresTestingHelpers = Task.make({
  name: "the installed Effect packages declare testing helper modules",
  run: Effect.gen(function* () {
    const installed = yield* installedTestingHelpers;
    const { modules, members } = RULE_REGISTRY.testingHelpers;
    expect([...modules]).toEqual(installed.modules);
    expect(Object.fromEntries([...members].map(([module, names]) => [module, [...names]]))).toEqual(
      installed.exports,
    );
  }),
});
