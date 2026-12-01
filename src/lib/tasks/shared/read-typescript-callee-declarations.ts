import type { Node } from "typescript/unstable/ast";
import {
  isArrowFunction,
  isCallSignatureDeclaration,
  isClassDeclaration,
  isFunctionDeclaration,
  isFunctionExpression,
  isFunctionTypeNode,
  isIdentifier,
  isInterfaceDeclaration,
  isMethodDeclaration,
  isMethodSignatureDeclaration,
  isPropertyAssignment,
  isPropertySignatureDeclaration,
  isTypeLiteralNode,
  isVariableDeclaration,
} from "typescript/unstable/ast/is";

const isFunctionAssignedToName = (node: Node) =>
  (isArrowFunction(node) || isFunctionExpression(node)) &&
  (isVariableDeclaration(node.parent) || isPropertyAssignment(node.parent));

const signatureOwnerOf = (node: Node | undefined): Node | undefined => {
  const isSignatureOrTypeLiteral =
    node !== undefined &&
    (isFunctionTypeNode(node) ||
      isCallSignatureDeclaration(node) ||
      isTypeLiteralNode(node) ||
      isFunctionAssignedToName(node));
  return isSignatureOrTypeLiteral ? signatureOwnerOf(node.parent) : node;
};

const isReturnedBySignature = (node: Node | undefined, member: Node): boolean =>
  node !== undefined &&
  node !== member &&
  (isFunctionTypeNode(node) ||
    isCallSignatureDeclaration(node) ||
    isReturnedBySignature(node.parent, member));

export const declaredCallee = (declared: Node | undefined) => {
  const member = signatureOwnerOf(declared);
  const isCalleeDeclaration =
    member !== undefined &&
    (isMethodDeclaration(member) ||
      isMethodSignatureDeclaration(member) ||
      isPropertySignatureDeclaration(member) ||
      isPropertyAssignment(member) ||
      isFunctionDeclaration(member) ||
      isVariableDeclaration(member));
  const name = isCalleeDeclaration ? member.name : undefined;
  if (member === undefined) {
    return;
  }
  if (name === undefined) {
    return;
  }
  if (!isIdentifier(name)) {
    return;
  }
  const owner = member.parent;
  const isNamedClassOrInterface =
    (isClassDeclaration(owner) || isInterfaceDeclaration(owner)) && owner.name !== undefined;
  return {
    declaration: member,
    name: name.text,
    className: isNamedClassOrInterface ? owner.name.text : undefined,
    returnedBySignature: isReturnedBySignature(declared?.parent, member),
  };
};
