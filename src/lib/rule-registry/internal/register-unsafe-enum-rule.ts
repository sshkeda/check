import { Schema } from "effect";

const RULE_NAME = "no-unsafe-enum-assignment";

class EnumLintFailed extends Schema.TaggedError<EnumLintFailed>()("EnumLintFailed", {
  reason: Schema.String,
}) {
  public override get message() {
    return `${RULE_NAME} failed: ${this.reason}`;
  }
}

export const UNSAFE_ENUM_RULE = {
  name: RULE_NAME,
  outputTag: `typescript(${RULE_NAME})`,
  EnumLintFailed,
} as const;
