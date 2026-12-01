import { Effect, Option } from "effect";
import { ModifierFlags, NodeFlags, SyntaxKind } from "typescript/unstable/ast";
import type { Node, SourceFile } from "typescript/unstable/ast";
import {
  isArrayLiteralExpression,
  isAssignmentOperatorToken,
  isBinaryExpression,
  isCallExpression,
  isDeleteExpression,
  isElementAccessExpression,
  isForInStatement,
  isForOfStatement,
  isGetAccessorDeclaration,
  isIdentifier,
  isInterfaceDeclaration,
  isMethodDeclaration,
  isMethodSignatureDeclaration,
  isNewExpression,
  isNumericLiteral,
  isOuterExpression,
  isParameterDeclaration,
  isPostfixUnaryExpression,
  isPrefixUnaryExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isPropertyDeclaration,
  isSetAccessorDeclaration,
  isSpreadAssignment,
  isSpreadElement,
  isStringLiteralLikeNode,
  isVariableDeclaration,
  skipOuterExpressions,
} from "typescript/unstable/ast/is";
import type { Checker, Type } from "typescript/unstable/async";

import { fileKindOf } from "../../../../../shared/classify-package-paths.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { resolvedSymbols } from "../../../shared/query-the-typescript-project.ts";
import {
  resolveTypeScriptNode,
  CONCURRENT_TYPESCRIPT_REQUESTS,
  isInNodeModules,
  packageFileOf,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";

export const memberUseOf = (node: Node): "delete" | "read" | "readAndWrite" | "write" => {
  const { parent } = node;
  const wrapsTheMember = isOuterExpression(parent) && parent.expression === node;
  if (wrapsTheMember) {
    return memberUseOf(parent);
  }
  const isDestructuredProperty =
    (isPropertyAssignment(node) || isSpreadAssignment(node)) &&
    parent.kind === SyntaxKind.ObjectLiteralExpression;
  const isInsideAnAssignmentPattern =
    ((isSpreadElement(parent) || isSpreadAssignment(parent)) && parent.expression === node) ||
    (isPropertyAssignment(parent) && parent.initializer === node) ||
    isArrayLiteralExpression(parent) ||
    isDestructuredProperty;
  if (isInsideAnAssignmentPattern) {
    return memberUseOf(parent) === "write" ? "write" : "read";
  }
  const isAssignment =
    isBinaryExpression(parent) &&
    parent.left === node &&
    isAssignmentOperatorToken(parent.operatorToken);
  if (isAssignment) {
    return parent.operatorToken.kind === SyntaxKind.EqualsToken ? "write" : "readAndWrite";
  }
  const isLoopTarget =
    (isForInStatement(parent) || isForOfStatement(parent)) && parent.initializer === node;
  if (isLoopTarget) {
    return "write";
  }
  const isUpdate =
    (isPrefixUnaryExpression(parent) || isPostfixUnaryExpression(parent)) &&
    parent.operand === node &&
    (parent.operator === SyntaxKind.PlusPlusToken ||
      parent.operator === SyntaxKind.MinusMinusToken);
  if (isUpdate) {
    return "readAndWrite";
  }
  return isDeleteExpression(parent) ? "delete" : "read";
};

const canDeclarePrivateMember = (node: Node) =>
  isMethodDeclaration(node) ||
  isPropertyDeclaration(node) ||
  isGetAccessorDeclaration(node) ||
  isSetAccessorDeclaration(node) ||
  isParameterDeclaration(node);

const isPrivateMember = (node: Node | undefined) =>
  node !== undefined &&
  canDeclarePrivateMember(node) &&
  (node.modifierFlags & ModifierFlags.Private) !== 0;

const METHOD_DECLARATIONS = new Set<SyntaxKind>([
  SyntaxKind.FunctionDeclaration,
  SyntaxKind.MethodDeclaration,
  SyntaxKind.MethodSignature,
]);

const isOptionalMember = (node: Node | undefined) =>
  node !== undefined &&
  (isMethodSignatureDeclaration(node) || isMethodDeclaration(node)) &&
  node.postfixToken?.kind === SyntaxKind.QuestionToken;

const rootOf = (node: Node): Node => {
  const isChained =
    isPropertyAccessExpression(node) || isElementAccessExpression(node) || isOuterExpression(node);
  return isChained ? rootOf(node.expression) : node;
};

const isDeclaredByTheProject = (directory: string, checker: Checker, receiver: Node) =>
  Effect.gen(function* () {
    const [symbol] = yield* resolvedSymbols(checker, [rootOf(receiver)]);
    const declarations = symbol?.declarations ?? [];
    return (
      declarations.length > 0 && declarations.every(({ path }) => !isInNodeModules(directory, path))
    );
  });

const TYPESCRIPT_LIBRARY_FILE = /(?:^|\/)lib\.[\w.]+\.d\.ts$/u;

const isObjectPrototypeMember = (node: Node | undefined, path: string) =>
  node !== undefined &&
  isInterfaceDeclaration(node.parent) &&
  node.parent.name.text === "Object" &&
  TYPESCRIPT_LIBRARY_FILE.test(path);

const isFreshValue = (node: Node | undefined) => {
  const isConstant =
    node !== undefined &&
    isVariableDeclaration(node) &&
    (node.parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const;
  const initializer = isConstant ? node.initializer : undefined;
  const value = initializer === undefined ? undefined : skipOuterExpressions(initializer);
  return value !== undefined && (isCallExpression(value) || isNewExpression(value));
};

const isMadeByTheProject = (directory: string, checker: Checker, receiver: Node, type: Type) =>
  Effect.gen(function* () {
    if (!isIdentifier(receiver)) {
      return false;
    }
    const typeSymbol = yield* typeScriptRequest(checker, "read a receiver's type symbol", () =>
      type.getSymbol(),
    );
    const typeDeclarations = typeSymbol?.declarations ?? [];
    const hasTheProjectsType =
      typeDeclarations.length > 0 &&
      typeDeclarations.every(({ path }) => !isInNodeModules(directory, path));
    if (hasTheProjectsType) {
      return yield* isDeclaredByTheProject(directory, checker, receiver);
    }
    const [symbol] = yield* resolvedSymbols(checker, [receiver]);
    const declarations = symbol?.declarations ?? [];
    const isProjectBinding =
      declarations.length === 1 &&
      declarations.every(({ path }) => !isInNodeModules(directory, path));
    if (!isProjectBinding) {
      return false;
    }
    const fresh = yield* Effect.forEach(declarations, (handle) =>
      resolveTypeScriptNode(checker, "read how a receiver is made", handle).pipe(
        Effect.map(isFreshValue),
      ),
    );
    return fresh.every(Boolean);
  });

const { terminalStreams } = RULE_REGISTRY.dependencyMembers;

const isTerminalStreamOfTheProcess = (directory: string, checker: Checker, receiver: Node) =>
  Effect.gen(function* () {
    const stream = skipOuterExpressions(receiver);
    if (!isPropertyAccessExpression(stream)) {
      return false;
    }
    const [symbol] = yield* resolvedSymbols(checker, [stream.name]);
    return (
      symbol !== undefined &&
      terminalStreams.names.has(symbol.name) &&
      symbol.declarations.some(({ path }) =>
        terminalStreams.declaration.test(packageFileOf(directory, path) ?? ""),
      )
    );
  });

const RUNTIME_STACK_TRACE_HOOK = /^@types\/node\/(?:[^/]+\/)?globals\.d\.ts$/u;

const memberCandidates = (sourceFile: SourceFile, isProduction: boolean) => {
  const candidates: {
    readonly node: Node;
    readonly receiver: Node;
    readonly name: string | undefined;
    readonly key?: Node;
    readonly readsWithBrackets: boolean;
    readonly replacesMethod: boolean;
  }[] = [];
  const visit = (node: Node): void => {
    const isMemberAccess = isElementAccessExpression(node) || isPropertyAccessExpression(node);
    if (isMemberAccess) {
      const use = memberUseOf(node);
      const replacesMethod = isProduction && (use === "write" || use === "readAndWrite");
      if (isElementAccessExpression(node)) {
        const readsWithBrackets = use === "read" || use === "readAndWrite";
        const checksMember = readsWithBrackets || replacesMethod;
        if (checksMember) {
          const key = node.argumentExpression;
          const isLiteralName = isStringLiteralLikeNode(key) || isNumericLiteral(key);
          candidates.push({
            node,
            receiver: node.expression,
            name: isLiteralName ? key.text : undefined,
            key,
            readsWithBrackets,
            replacesMethod,
          });
        }
      } else {
        const checksMethod = replacesMethod && isIdentifier(node.name);
        if (checksMethod) {
          candidates.push({
            node,
            receiver: node.expression,
            name: node.name.text,
            readsWithBrackets: false,
            replacesMethod,
          });
        }
      }
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return candidates;
};

export const findDependencyMemberUses = (
  directory: string,
  file: string,
  checker: Checker,
  sourceFile: SourceFile,
) =>
  Effect.gen(function* () {
    const role = fileKindOf(file);
    const candidates = memberCandidates(sourceFile, role === "source" || role === "script");
    const evidence = yield* Effect.forEach(
      candidates,
      ({ node, receiver, name, key, readsWithBrackets, replacesMethod }) =>
        Effect.gen(function* () {
          const hasComputedKey = name === undefined && key !== undefined;
          const keyType = hasComputedKey
            ? yield* typeScriptRequest(checker, "resolve a dependency member key", () =>
                checker.getTypeAtLocation(key),
              )
            : undefined;
          const isLiteralKey =
            keyType?.isStringLiteralType() === true || keyType?.isNumberLiteralType() === true;
          const member = name ?? (isLiteralKey ? String(keyType.value) : undefined);
          if (member === undefined) {
            return [];
          }
          const type = yield* typeScriptRequest(checker, "read a member's receiver type", () =>
            checker.getTypeAtLocation(receiver),
          );
          if (type === undefined) {
            return [];
          }
          const symbol = yield* typeScriptRequest(checker, "resolve a member's declaration", () =>
            checker.getPropertyOfType(type, member),
          );
          const declarations =
            symbol?.declarations.filter(({ path }) => isInNodeModules(directory, path)) ?? [];
          const privateDeclaration = readsWithBrackets
            ? yield* Effect.findFirst(declarations, (handle) =>
                resolveTypeScriptNode(checker, "read a dependency member's modifiers", handle).pipe(
                  Effect.map(isPrivateMember),
                ),
              )
            : Option.none();
          const methodDeclarations = replacesMethod
            ? declarations.filter(({ kind, path }) => {
                const isRuntimeHook =
                  member === "prepareStackTrace" &&
                  RUNTIME_STACK_TRACE_HOOK.test(packageFileOf(directory, path) ?? "");
                return METHOD_DECLARATIONS.has(kind) && !isRuntimeHook;
              })
            : [];
          const requiredMethod = yield* Effect.findFirst(methodDeclarations, (handle) =>
            resolveTypeScriptNode(
              checker,
              "read whether a dependency method is optional",
              handle,
            ).pipe(Effect.map((declaration) => !isOptionalMember(declaration))),
          );
          const fillsAnOptionalMethod =
            methodDeclarations.length > 0 &&
            Option.isNone(requiredMethod) &&
            (yield* isDeclaredByTheProject(directory, checker, receiver));
          const objectPrototypeMembers = yield* Effect.forEach(methodDeclarations, (handle) =>
            resolveTypeScriptNode(
              checker,
              "read where a dependency method is declared",
              handle,
            ).pipe(Effect.map((declaration) => isObjectPrototypeMember(declaration, handle.path))),
          );
          const shadowsAnObjectPrototypeMember =
            objectPrototypeMembers.length > 0 && objectPrototypeMembers.every(Boolean);
          const givesAMadeObjectItsOwnMember =
            shadowsAnObjectPrototypeMember &&
            (yield* isMadeByTheProject(directory, checker, receiver, type));
          const replacesDependencyMethod =
            methodDeclarations.length > 0 &&
            !fillsAnOptionalMethod &&
            !givesAMadeObjectItsOwnMember;
          const replacesATerminalStreamMember =
            replacesDependencyMethod &&
            (yield* isTerminalStreamOfTheProcess(directory, checker, receiver));
          const replacement = replacesATerminalStreamMember
            ? "terminalStreamReplacement"
            : "replacement";
          const range = [node.getStart(sourceFile), node.end, member] as const;
          return [
            ...(Option.isSome(privateDeclaration) ? [[...range, "privateRead"] as const] : []),
            ...(replacesDependencyMethod ? [[...range, replacement] as const] : []),
          ];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return evidence.flat();
  });
