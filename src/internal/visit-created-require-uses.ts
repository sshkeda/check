import type { Context, ESTree, Visitor } from "@oxlint/plugins";

import { CREATED_REQUIRE_USAGE, CREATE_REQUIRE_VALUE_USAGE } from "../lib/rule-registry/index.ts";
import { dottedPath, memberNameOrConstantKey } from "./resolve-references-for-permission-bans.ts";
import {
  importedExpression,
  isMemberExpressionObject,
  isReferencePosition,
  isValueOperandOfTypeScriptOrExport,
} from "./resolve-what-an-expression-imports.ts";

const TYPESCRIPT_WRAPPERS: ReadonlySet<string> = new Set([
  "TSAsExpression",
  "TSSatisfiesExpression",
  "TSNonNullExpression",
  "TSTypeAssertion",
]);

const outermostTypeScriptWrapper = (node: ESTree.Node): ESTree.Node => {
  const { parent } = node;
  const isWrapped =
    parent !== null &&
    TYPESCRIPT_WRAPPERS.has(parent.type) &&
    "expression" in parent &&
    parent.expression === node;
  return isWrapped ? outermostTypeScriptWrapper(parent) : node;
};

const isInATypeQuery = (node: ESTree.Node): boolean => {
  const { parent } = node;
  const isLeftOfAQualifiedName = parent?.type === "TSQualifiedName" && parent.left === node;
  return parent?.type === "TSTypeQuery" || (isLeftOfAQualifiedName && isInATypeQuery(parent));
};

export const createdRequireVisitors = (
  context: Pick<Context, "sourceCode">,
  createdRequires: readonly {
    readonly matchesModule: (specifier: string) => boolean;
    readonly importNames: readonly string[];
    readonly exceptMemberNames: readonly string[];
  }[],
  report: (node: ESTree.Node, usage: string) => void,
): Visitor => {
  const { sourceCode } = context;
  const createdRequireBanOf = (node: ESTree.Node) => {
    const imported = importedExpression(node, sourceCode);
    if (imported === undefined) {
      return;
    }
    const name = dottedPath(imported.members);
    return createdRequires.find(
      (ban) => ban.importNames.includes(name) && ban.matchesModule(imported.module),
    );
  };
  const isExceptedMemberOf = (
    node: ESTree.Node,
    ban: NonNullable<ReturnType<typeof createdRequireBanOf>>,
  ) => {
    const outer = outermostTypeScriptWrapper(node);
    const { parent } = outer;
    const isObjectOfAMember = parent?.type === "MemberExpression" && parent.object === outer;
    if (!isObjectOfAMember) {
      return false;
    }
    const name = memberNameOrConstantKey(parent, sourceCode);
    return name !== undefined && ban.exceptMemberNames.includes(name);
  };
  const usesOnlyExceptedMembers = (
    call: ESTree.Node,
    ban: NonNullable<ReturnType<typeof createdRequireBanOf>>,
  ) => {
    if (isExceptedMemberOf(call, ban)) {
      return true;
    }
    const declarator = outermostTypeScriptWrapper(call).parent;
    const isUnexportedConstantBinding =
      declarator?.type === "VariableDeclarator" &&
      declarator.id.type === "Identifier" &&
      declarator.parent.type === "VariableDeclaration" &&
      declarator.parent.kind === "const" &&
      declarator.parent.parent.type !== "ExportNamedDeclaration";
    if (!isUnexportedConstantBinding) {
      return false;
    }
    const declared = sourceCode.getDeclaredVariables(declarator)[0];
    return (declared?.references ?? [])
      .filter((reference) => reference.identifier !== declarator.id)
      .filter((reference) => !isInATypeQuery(reference.identifier))
      .every((reference) => isExceptedMemberOf(reference.identifier, ban));
  };
  const checkReference = (node: ESTree.Node) => {
    const ban = createdRequireBanOf(node);
    if (ban === undefined) {
      return;
    }
    const outer = outermostTypeScriptWrapper(node);
    const call = outer.parent;
    const isCalled = call?.type === "CallExpression" && call.callee === outer;
    if (!isCalled) {
      report(node, CREATE_REQUIRE_VALUE_USAGE);
      return;
    }
    if (!usesOnlyExceptedMembers(call, ban)) {
      report(call, CREATED_REQUIRE_USAGE);
    }
  };
  return createdRequires.length === 0
    ? {}
    : {
        Identifier(node) {
          const isValueReference =
            isReferencePosition(node) ||
            isMemberExpressionObject(node) ||
            isValueOperandOfTypeScriptOrExport(node, node.parent);
          if (isValueReference) {
            checkReference(node);
          }
        },
        MemberExpression(node) {
          checkReference(node);
        },
      };
};
