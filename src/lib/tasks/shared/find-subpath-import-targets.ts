import { Schema } from "effect";

import { isFileSpecifier } from "../../../shared/match-file-names-and-path-prefixes.ts";
import { RULE_REGISTRY } from "../../rule-registry/index.ts";
import { conditionNamesWith } from "./create-the-module-resolver.ts";

const JSON_OBJECT = RULE_REGISTRY.layout.manifestLayout.jsonObject;

const PATTERN_WILDCARD = "*";
const DEFAULT_CONDITION = "default";
const isJsonObject = Schema.is(JSON_OBJECT);

const conditionalTarget = (
  value: Schema.Json,
  conditionNames: ReadonlySet<string>,
): string | undefined => {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .map((item: Schema.Json) => conditionalTarget(item, conditionNames))
      .find((target) => target !== undefined);
  }
  if (!isJsonObject(value)) {
    return;
  }
  const matched = Object.entries(value).find(
    ([condition]) => condition === DEFAULT_CONDITION || conditionNames.has(condition),
  );
  return matched === undefined ? undefined : conditionalTarget(matched[1], conditionNames);
};

const matchedImport = (imports: typeof JSON_OBJECT.Type, request: string) => {
  const exact = imports[request];
  const isExactKey = exact !== undefined && !request.includes(PATTERN_WILDCARD);
  if (isExactKey) {
    return { value: exact, capture: "" };
  }
  const [longest] = Object.keys(imports)
    .flatMap((key) => {
      const [prefix = "", suffix, ...more] = key.split(PATTERN_WILDCARD);
      const matchesPattern =
        suffix !== undefined &&
        more.length === 0 &&
        request.length >= key.length &&
        request.startsWith(prefix) &&
        request.endsWith(suffix);
      return matchesPattern
        ? [{ key, prefix, capture: request.slice(prefix.length, request.length - suffix.length) }]
        : [];
    })
    .toSorted(
      (first, second) =>
        second.prefix.length - first.prefix.length || second.key.length - first.key.length,
    );
  if (longest === undefined) {
    return;
  }
  const value = imports[longest.key];
  return value === undefined ? undefined : { value, capture: longest.capture };
};

export const packageTargetOfSubpathImport = (
  request: string,
  customConditions: readonly string[],
  imports: Schema.Json | undefined,
) => {
  const matched = isJsonObject(imports) ? matchedImport(imports, request) : undefined;
  if (matched === undefined) {
    return;
  }
  const target = conditionalTarget(matched.value, new Set(conditionNamesWith(customConditions)));
  if (target === undefined) {
    return;
  }
  const packageRequest = target.replaceAll(PATTERN_WILDCARD, matched.capture);
  return isFileSpecifier(packageRequest) ? undefined : packageRequest;
};
