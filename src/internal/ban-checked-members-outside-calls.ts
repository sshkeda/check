import { defineRule } from "@oxlint/plugins";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import {
  effectModuleOperation,
  isGlobalReference,
  isImportBinding,
  isValueOperandOfTypeScriptOrExport,
  memberName,
  rootOf,
} from "./resolve-what-an-expression-imports.ts";

const effectMemberNamed = (node: ESTree.Node, sourceCode: SourceCode) => {
  if (!isImportBinding(rootOf(node), sourceCode)) {
    return;
  }
  return [...RULE_REGISTRY.uncalledMembers.effectMembers]
    .map(([moduleName, isCheckedAtItsCall]) => {
      const operation = effectModuleOperation(node, sourceCode, moduleName);
      const isChecked = operation !== undefined && isCheckedAtItsCall(operation);
      return isChecked ? `${moduleName}.${operation}` : undefined;
    })
    .find((member) => member !== undefined);
};

const globalMemberNamed = (node: ESTree.MemberExpression, sourceCode: SourceCode) => {
  const member = memberName(node);
  const objectName = node.object.type === "Identifier" ? node.object.name : undefined;
  const members =
    objectName === undefined
      ? undefined
      : RULE_REGISTRY.uncalledMembers.globalMembers.get(objectName);
  const isCheckedGlobalMember =
    objectName !== undefined &&
    member !== undefined &&
    members?.has(member) === true &&
    isGlobalReference(node.object, sourceCode, objectName);
  return isCheckedGlobalMember ? `${objectName}.${member}` : undefined;
};

const isCalledWhereNamed = (node: ESTree.Node) => {
  const { parent } = node;
  const isCallOrConstruction =
    parent?.type === "CallExpression" || parent?.type === "NewExpression";
  return isCallOrConstruction && parent.callee === node;
};

const isValueReference = (node: ESTree.Node) => {
  const { parent } = node;
  if (parent === null) {
    return false;
  }
  if (isValueOperandOfTypeScriptOrExport(node, parent)) {
    return true;
  }
  const isMemberProperty =
    parent.type === "MemberExpression" && parent.property === node && !parent.computed;
  const isPropertyKey =
    parent.type === "Property" &&
    parent.key === node &&
    (!parent.shorthand || parent.value !== node);
  return (
    !isMemberProperty &&
    !isPropertyKey &&
    !parent.type.startsWith("Import") &&
    !parent.type.startsWith("Export") &&
    !parent.type.startsWith("TS")
  );
};

export const noUncalledMembers = defineRule({
  meta: RULE_REGISTRY.uncalledMembers.meta,
  create(context) {
    const { sourceCode } = context;
    const report = (node: ESTree.Node, member: string | undefined) => {
      const isUncalledCheckedMember = member !== undefined && !isCalledWhereNamed(node);
      if (isUncalledCheckedMember) {
        context.report({ node, messageId: "uncalled", data: { member } });
      }
    };
    return {
      Identifier(node) {
        if (isValueReference(node)) {
          report(node, effectMemberNamed(node, sourceCode));
        }
      },
      MemberExpression(node) {
        report(node, effectMemberNamed(node, sourceCode) ?? globalMemberNamed(node, sourceCode));
      },
    };
  },
});
