import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

const REDUNDANT =
  "block declares no let, const, using, class or function, so its braces scope nothing";

const SHADOWING_BLOCK = `declare const other: unknown;
class Other {}
export const check = (failure: unknown) => {
  {
    const failure = other;
    return failure instanceof Other;
  }
};
`;

const PLAIN_BLOCK = `export const plain = () => {
  {
    compute();
  }
};
`;

export const loneBlocksAreReported = Task.make({
  name: "no-lone-blocks reports a block in a statement list that declares nothing block-scoped, and leaves blocks with let, const, using, class or function declarations, a whole switch case and statement bodies alone",
  run: checkRuleOutput("loneBlocksAreReported", [
    {
      rule: "no-lone-blocks",
      valid: [
        SHADOWING_BLOCK,
        "export const run = () => { compute(); { let total = 1; total += 1; use(total); } };",
        "export const run = () => { compute(); { const total = 1; use(total); } };",
        "export const run = () => { compute(); { using handle = open(); use(handle); } };",
        "export const run = () => { compute(); { class Inner {} use(Inner); } };",
        "export const run = () => { compute(); { function inner() { return 1; } use(inner); } };",
        "export const run = (value: number) => { switch (value) { case 1: { compute(); break; } default: } };",
        "export const run = (flag: boolean) => { if (flag) { compute(); } for (const item of items) { use(item); } while (flag) { break; } try { compute(); } catch { compute(); } };",
      ],
      invalid: [
        withExpectedDiagnostics(PLAIN_BLOCK, REDUNDANT),
        withExpectedDiagnostics(`${SHADOWING_BLOCK}${PLAIN_BLOCK}`, REDUNDANT),
        withExpectedDiagnostics("{ compute(); }", REDUNDANT),
        withExpectedDiagnostics(
          "export const run = (value: number) => { switch (value) { case 1: compute(); { compute(); } break; default: } };",
          REDUNDANT,
        ),
        withExpectedDiagnostics("export class Holder { static { { compute(); } } }", REDUNDANT),
        withExpectedDiagnostics(
          "export const run = () => { compute(); { var total = 1; use(total); } };",
          REDUNDANT,
        ),
        withExpectedDiagnostics(
          "export const run = () => { compute(); { { const total = 1; use(total); } } };",
          REDUNDANT,
        ),
      ],
    },
  ]),
});
