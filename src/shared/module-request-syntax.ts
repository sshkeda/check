import type { Argument, Expression } from "oxc-parser";

export const URL_CONSTRUCTOR = "URL";
export const IMPORT = "import";
const MODULE_URL_PROPERTY = "url";

export const MODULE_REQUEST_KINDS = [
  "static",
  "dynamic",
  "require",
  "type",
  "resolve",
  "url",
  "launch",
  "build",
] as const;

export const URL_REQUESTS = new Set<(typeof MODULE_REQUEST_KINDS)[number]>([
  "resolve",
  "url",
  "launch",
]);

export const literalSpecifierOf = (node: Expression | null | undefined): string | undefined => {
  const literalValue = node?.type === "Literal" ? node.value : undefined;
  if (typeof literalValue === "string") {
    return literalValue;
  }
  const isTemplateWithoutExpressions =
    node?.type === "TemplateLiteral" && node.expressions.length === 0;
  const cooked = isTemplateWithoutExpressions ? node.quasis[0]?.value.cooked : undefined;
  return typeof cooked === "string" ? cooked : undefined;
};

export const importMetaPropertyOf = (node: Argument | Expression | null | undefined) => {
  const readsImportMetaProperty =
    node?.type === "MemberExpression" &&
    node.object.type === "MetaProperty" &&
    node.object.meta.name === IMPORT;
  if (!readsImportMetaProperty) {
    return;
  }
  return node.computed ? literalSpecifierOf(node.property) : node.property.name;
};

export const isImportMetaUrl = (node: Argument | Expression | null | undefined) =>
  importMetaPropertyOf(node) === MODULE_URL_PROPERTY;
