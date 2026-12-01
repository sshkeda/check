import type { Rule } from "@oxlint/plugins";

const checkPluginRuleId = (name: string) => `sshkeda/${name}`;

export const describePluginRule = <const Name extends string, const Details>(
  id: Name,
  details: Details,
) =>
  ({
    id,
    configKey: checkPluginRuleId(id),
    severity: "error",
    ...details,
  }) as const;

export const projectCheckPluginRules = (
  bind: (ruleById: (id: string) => Rule | undefined) => readonly (readonly [
    entry: {
      readonly id: string;
      readonly configKey: string;
      readonly severity: "error";
      readonly enabledByDefault?: false;
    },
    rule: Rule,
  ])[],
) => {
  const rules = new Map<string, Rule>();
  const bindings = bind((id) => rules.get(id));
  for (const [{ id }, rule] of bindings) {
    rules.set(id, rule);
  }
  return {
    rules: Object.fromEntries(rules),
    severities: Object.fromEntries(
      bindings.flatMap(([{ configKey, severity, enabledByDefault }]) =>
        enabledByDefault === false ? [] : [[configKey, severity] as const],
      ),
    ),
  };
};
