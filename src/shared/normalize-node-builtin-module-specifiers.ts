import { isBuiltin } from "node:module";

const NODE_PROTOCOL = "node:";
const BUN_PROTOCOL = "bun:";
const BUN_MODULES_UNLIKE_THE_NODE_BUILTIN_OF_THE_SAME_NAME: ReadonlySet<string> = new Set([
  "sqlite",
  "test",
]);

export const isNodeBuiltinThatBunAliases = (name: string) =>
  isBuiltin(name) && !BUN_MODULES_UNLIKE_THE_NODE_BUILTIN_OF_THE_SAME_NAME.has(name);

export const nodeBuiltinNameOf = (source: string) => {
  if (source.startsWith(NODE_PROTOCOL)) {
    return source.slice(NODE_PROTOCOL.length);
  }
  const bunName = source.slice(BUN_PROTOCOL.length);
  const isBunAliasOfANodeBuiltin =
    source.startsWith(BUN_PROTOCOL) && isNodeBuiltinThatBunAliases(bunName);
  return isBunAliasOfANodeBuiltin ? bunName : source;
};
