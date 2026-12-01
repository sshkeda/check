import {
  isNodeBuiltinThatBunAliases,
  nodeBuiltinNameOf,
} from "./normalize-node-builtin-module-specifiers.ts";

export const TASK_PACKAGE = "@sshkeda/task";
export const TASK_NAMESPACE_EXPORT = "Task";
export const TASK_MAKE_MEMBER = "make";

export const IMPORT_META = "import.meta";

export const MODULE_PATTERN_WILDCARD = "*";

const MODULES_OF_GLOBAL_OBJECTS = {
  Bun: "bun",
  process: "node:process",
} as const;

export const moduleOfGlobalObject = (globalObject: string) =>
  Object.entries(MODULES_OF_GLOBAL_OBJECTS).find(([object]) => object === globalObject)?.[1];

export const CONSOLE = "console";
export const equivalentModuleSpecifiers = (specifier: string) => {
  const builtinName = nodeBuiltinNameOf(specifier);
  if (builtinName === specifier) {
    return [specifier];
  }
  return [
    `node:${builtinName}`,
    builtinName,
    ...(isNodeBuiltinThatBunAliases(builtinName) ? [`bun:${builtinName}`] : []),
  ];
};

export const moduleSpecifiersOfGlobalObject = (globalObject: string) => {
  const module = moduleOfGlobalObject(globalObject);
  return module === undefined ? [] : equivalentModuleSpecifiers(module);
};
