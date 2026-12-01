import { Schema } from "effect";

import { listedViolations } from "../../../../../shared/format-reported-failures.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";

const { arguments: argumentsRule, terminal } = RULE_REGISTRY.stdio.typedUses;

const terminalMember = Schema.Literals(terminal.members);
export const isTerminalStdioMember = Schema.is(terminalMember);

export const STDIO_PERMISSION = Schema.Literals(
  Object.values(RULE_REGISTRY.stdio.typedUses).map(({ permission }) => permission),
);

export class StdioArgumentsReadWithoutGrant extends Schema.TaggedError<StdioArgumentsReadWithoutGrant>()(
  argumentsRule.outputTag,
  { location: Schema.String },
) {
  public override get message() {
    return argumentsRule.message;
  }
}

export class StdioTerminalWriteWithoutGrant extends Schema.TaggedError<StdioTerminalWriteWithoutGrant>()(
  terminal.outputTag,
  { location: Schema.String, member: terminalMember },
) {
  public override get message() {
    return terminal.message(this.member);
  }
}

export class GrantNothingUses extends Schema.TaggedError<GrantNothingUses>()(
  RULE_REGISTRY.stdio.unusedGrant.outputTag,
  {
    location: Schema.String,
    permission: STDIO_PERMISSION,
  },
) {
  public override get message() {
    return RULE_REGISTRY.stdio.unusedGrant.message(this.permission);
  }
}

export class StdioUsesRefused extends Schema.TaggedError<StdioUsesRefused>()("StdioUsesRefused", {
  violations: Schema.Array(
    Schema.Union([
      StdioArgumentsReadWithoutGrant,
      StdioTerminalWriteWithoutGrant,
      GrantNothingUses,
    ]),
  ),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}
