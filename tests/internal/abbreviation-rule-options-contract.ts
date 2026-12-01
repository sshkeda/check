import { Task } from "@sshkeda/task";

import { standaloneRuleOutput } from "../shared/standalone-rule-output.ts";

export const respectsConfiguredAllowedWords = Task.make({
  name: "no-abbreviations takes an allow list for a repo's own terms",
  run: standaloneRuleOutput(
    "no-abbreviations",
    [
      { code: "const rect = box();" },
      {
        code: "const rect = box(); const pt = 1;",
        errors: ["`pt` contains an abbreviation of point"],
      },
    ],
    [{ allow: ["rect"] }],
  ),
});
