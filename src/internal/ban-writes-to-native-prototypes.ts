import { defineRule } from "@oxlint/plugins";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import {
  GLOBAL_CONTAINERS,
  globalValueOf,
  staticMemberKey,
} from "./resolve-globals-through-constant-aliases.ts";
import { isAssignmentTarget, unwrappedExpression } from "./resolve-what-an-expression-imports.ts";

const {
  OBJECT,
  REFLECT,
  PROTOTYPE,
  PARENT_PROTOTYPE,
  OBJECT_ASSIGN,
  REFLECT_SET,
  PARENT_PROTOTYPES,
  OBJECT_WRITES,
  REFLECT_WRITES,
} = RULE_REGISTRY.nativePrototypeWrites.patterns;

const intrinsic = (
  kind: "constructor" | "container" | "prototype" | "reflect" | "write",
  name: string,
) => ({ kind, name });

const globalIntrinsic = (name: string) => {
  if (PARENT_PROTOTYPES.has(name)) {
    return intrinsic("constructor", name);
  }
  if (name === REFLECT) {
    return intrinsic("reflect", name);
  }
  return GLOBAL_CONTAINERS.has(name) ? intrinsic("container", name) : undefined;
};

const memberOfIntrinsic = (owner: ReturnType<typeof intrinsic> | undefined, key: string) => {
  if (owner === undefined) {
    return;
  }
  if (owner.kind === "container") {
    return globalIntrinsic(key);
  }
  const isPrototypeOfConstructor = owner.kind === "constructor" && key === PROTOTYPE;
  if (isPrototypeOfConstructor) {
    return intrinsic("prototype", owner.name);
  }
  const isObjectWrite =
    owner.kind === "constructor" && owner.name === OBJECT && OBJECT_WRITES.has(key);
  const isReflectWrite = owner.kind === "reflect" && REFLECT_WRITES.has(key);
  const isWrite = isObjectWrite || isReflectWrite;
  if (isWrite) {
    return intrinsic("write", `${owner.name}.${key}`);
  }
  const isParentOfPrototype = owner.kind === "prototype" && key === PARENT_PROTOTYPE;
  const parent = isParentOfPrototype ? PARENT_PROTOTYPES.get(owner.name) : undefined;
  return parent === undefined ? undefined : intrinsic("prototype", parent);
};

const intrinsicOf = (expression: ESTree.Node, sourceCode: SourceCode) =>
  globalValueOf(expression, sourceCode, { global: globalIntrinsic, member: memberOfIntrinsic });

const prototypeWrittenThrough = (target: ESTree.Node, sourceCode: SourceCode) => {
  const node = unwrappedExpression(target);
  if (node.type !== "MemberExpression") {
    return;
  }
  const owner = intrinsicOf(node.object, sourceCode);
  if (owner?.kind === "prototype") {
    return owner.name;
  }
  const isPrototypeOfConstructor =
    owner?.kind === "constructor" && staticMemberKey(node, sourceCode) === PROTOTYPE;
  return isPrototypeOfConstructor ? owner.name : undefined;
};

const isChangedInPlace = (node: ESTree.MemberExpression) => {
  const changed = node.parent.type === "ChainExpression" ? node.parent : node;
  const { parent } = changed;
  const isUpdated = parent.type === "UpdateExpression" && parent.argument === changed;
  const isDeleted =
    parent.type === "UnaryExpression" &&
    parent.operator === "delete" &&
    parent.argument === changed;
  return isUpdated || isDeleted;
};

const targetOfWrite = (write: string, callArguments: readonly ESTree.Node[]) => {
  const firstSpread = callArguments.findIndex((argument) => argument.type === "SpreadElement");
  const hasSpread = firstSpread !== -1;
  const argumentsBeforeSpread = hasSpread ? callArguments.slice(0, firstSpread) : callArguments;
  const [target, , , receiver] = argumentsBeforeSpread;
  if (write === REFLECT_SET) {
    return hasSpread ? receiver : (receiver ?? target);
  }
  const isAssignWithoutSources = write === OBJECT_ASSIGN && callArguments.length === 1;
  return isAssignWithoutSources ? undefined : target;
};

const prototypeWrittenByCall = (node: ESTree.CallExpression, sourceCode: SourceCode) => {
  const callee = intrinsicOf(node.callee, sourceCode);
  const target = callee?.kind === "write" ? targetOfWrite(callee.name, node.arguments) : undefined;
  const written = target === undefined ? undefined : intrinsicOf(target, sourceCode);
  return written?.kind === "prototype" ? written.name : undefined;
};

export const noNativePrototypeWrites = defineRule({
  meta: RULE_REGISTRY.nativePrototypeWrites.meta,
  create(context) {
    return {
      MemberExpression(node) {
        const isWritten = isAssignmentTarget(node) || isChangedInPlace(node);
        const name = isWritten ? prototypeWrittenThrough(node, context.sourceCode) : undefined;
        if (name !== undefined) {
          context.report({ node, messageId: "nativePrototype", data: { name } });
        }
      },
      CallExpression(node) {
        const name = prototypeWrittenByCall(node, context.sourceCode);
        if (name !== undefined) {
          context.report({ node, messageId: "nativePrototype", data: { name } });
        }
      },
    };
  },
});
