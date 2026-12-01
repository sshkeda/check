import type { Context, CreateRule, ESTree } from "@oxlint/plugins";
import { Schema } from "effect";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { decodeRuleOptions, ruleOptionsJsonSchema } from "./describe-and-decode-rule-options.ts";
import { identifierWords } from "./split-names-into-words.ts";
import { declaredNameListeners } from "./visit-every-declared-name.ts";

const TWO_WORDS = 2;

const ABBREVIATIONS: ReadonlyMap<string, string> = new Map(RULE_REGISTRY.abbreviations.words);

const plural = (word: string) => (word.endsWith("y") ? `${word.slice(0, -1)}ies` : `${word}s`);

const expand = (word: string, allowed: ReadonlySet<string>) => {
  const lower = word.toLowerCase();
  if (allowed.has(lower)) {
    return null;
  }
  const direct = ABBREVIATIONS.get(lower);
  if (direct !== undefined) {
    return direct;
  }
  const singular = lower.endsWith("s") ? ABBREVIATIONS.get(lower.slice(0, -1)) : undefined;
  return singular === undefined ? null : plural(singular);
};

const spaced = (camel: string) =>
  camel.replaceAll(/[A-Z]/gu, (letter) => ` ${letter.toLowerCase()}`);

export const inEnglish = (fullWords: readonly string[]) =>
  fullWords.length < TWO_WORDS
    ? fullWords.join("")
    : `${fullWords.slice(0, -1).join(", ")} and ${fullWords.at(-1)}`;

const abbreviatedWordsIn = (name: string, allowed: ReadonlySet<string>) => {
  const found = identifierWords(name).flatMap((word) => {
    const full = expand(word.text, allowed);
    return full === null ? [] : [{ ...word, full }];
  });
  if (found.length === 0) {
    return null;
  }
  return {
    fullWords: inEnglish(found.map((word) => spaced(word.full))),
    abbreviations: found.length === 1 ? "an abbreviation" : "abbreviations",
  };
};

const ABBREVIATION_OPTIONS = Schema.Struct({
  allow: Schema.optionalKey(Schema.Array(Schema.String)),
});

const allowList = (options: readonly unknown[]): ReadonlySet<string> =>
  new Set(
    (decodeRuleOptions(ABBREVIATION_OPTIONS, options)?.allow ?? []).map((word) =>
      word.toLowerCase(),
    ),
  );

export const noAbbreviations = {
  meta: {
    ...RULE_REGISTRY.abbreviations.meta,
    schema: ruleOptionsJsonSchema(ABBREVIATION_OPTIONS),
  },
  create(context: Pick<Context, "options" | "report">) {
    const allowed = allowList(context.options);

    const check = (node: ESTree.Node) => {
      const isIdentifierOrPrivateIdentifier =
        node.type === "Identifier" || node.type === "PrivateIdentifier";
      if (!isIdentifierOrPrivateIdentifier) {
        return;
      }
      const found = abbreviatedWordsIn(node.name, allowed);
      if (found === null) {
        return;
      }
      context.report({
        node,
        messageId: "abbreviation",
        data: { name: node.name, ...found },
      });
    };

    return declaredNameListeners(check);
  },
} satisfies CreateRule;
