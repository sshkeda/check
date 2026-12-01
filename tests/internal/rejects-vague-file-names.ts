import { Task } from "@sshkeda/task";

import { checkRuleOutput } from "../shared/check-rule-output.ts";

export const rejectsVagueFileNames = Task.make({
  name: "no-vague-file-names rejects utils, helpers, common, misc, types, logic and impl as names or dotted suffixes, and index files that are not index.ts or index.tsx entries",
  run: checkRuleOutput("rejectsVagueFileNames", [
    {
      rule: "no-vague-file-names",
      valid: [
        { code: "export const VALUE = 1;", filename: "src/lib/encode-json.ts" },
        { code: "export const VALUE = 1;", filename: "src/lib/error-types.ts" },
        { code: "export const VALUE = 1;", filename: "src/lib/common-ancestor.ts" },
        { code: "export const VALUE = 1;", filename: "src/index.ts" },
        { code: "export const VALUE = 1;", filename: "src/lib/rules/index.ts" },
        { code: "export const VALUE = 1;", filename: "src/components/index.tsx" },
        { code: "export const VALUE = 1;", filename: "scripts/ci.ts" },
        { code: "export const VALUE = 1;", filename: "src/lib/logic-gates.ts" },
        { code: "export const VALUE = 1;", filename: "src/lib/implement-retries.ts" },
        { code: "export const VALUE = 1;", filename: "src/lib/error-types.d.ts" },
      ],
      invalid: [
        {
          code: "export const VALUE = 1;",
          filename: "src/lib/utils.ts",
          errors: ["file name utils.ts is utils, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/lib/helpers.ts",
          errors: ["file name helpers.ts is helpers, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/common.ts",
          errors: ["file name common.ts is common, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "scripts/shared/misc.ts",
          errors: ["file name misc.ts is misc, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/lib/types.ts",
          errors: ["file name types.ts is types, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/lib/types.d.ts",
          errors: ["file name types.d.ts is types, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/logic.ts",
          errors: ["file name logic.ts is logic, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/impl.tsx",
          errors: ["file name impl.tsx is impl, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/pricing.logic.ts",
          errors: ["file name pricing.logic.ts ends in .logic, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/store.impl.ts",
          errors: ["file name store.impl.ts ends in .impl, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/store.impl.tsx",
          errors: ["file name store.impl.tsx ends in .impl, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/greeting.helpers.ts",
          errors: [
            "file name greeting.helpers.ts ends in .helpers, which does not say what it does",
          ],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/order.types.ts",
          errors: ["file name order.types.ts ends in .types, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/order.utils.tsx",
          errors: ["file name order.utils.tsx ends in .utils, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/order.common.ts",
          errors: ["file name order.common.ts ends in .common, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/orders/order.misc.ts",
          errors: ["file name order.misc.ts ends in .misc, which does not say what it does"],
        },
        {
          code: "export const VALUE = 1;",
          filename: "src/lib/index.js",
          errors: ["file name index.js is index but is not an entry"],
        },
      ],
    },
  ]),
});
