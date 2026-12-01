import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";

export const retiredWordIn = (candidates: readonly string[]) =>
  candidates
    .map((candidate) => candidate.toLowerCase())
    .filter((word) => RULE_REGISTRY.retiredWords.words.has(word))
    .map((word) => ({ word }))[0];
