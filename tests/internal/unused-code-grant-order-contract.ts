import { Task } from "@sshkeda/task";

import { standaloneRuleOutput } from "../shared/standalone-rule-output.ts";

export const unusedCodeGrantsFollowTheOptionOrder = Task.make({
  name: "Oxlint receives unused code grants in the order supplied to the rule",
  run: standaloneRuleOutput(
    "no-unused-code-grants",
    [
      {
        code: 'import { Clock, Effect, Schedule, Schema } from "effect"; export const VALUE = 1;',
        errors: [
          "this file is granted handlesEveryFailure, but uses nothing handlesEveryFailure allows",
          "this file is granted waitsOnTimers, but uses nothing waitsOnTimers allows",
          "this file is granted usesAbbreviations, but uses nothing usesAbbreviations allows",
        ],
      },
    ],
    [{ permissions: ["handlesEveryFailure", "waitsOnTimers", "usesAbbreviations"] }],
  ),
});
