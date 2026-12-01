import { Effect, Path, Schema } from "effect";
import type { Identifier, Node, SourceFile } from "typescript/unstable/ast";
import {
  isBindingElement,
  isComputedPropertyName,
  isElementAccessExpression,
  isIdentifier,
  isObjectBindingPattern,
  isPropertyAccessExpression,
} from "typescript/unstable/ast/is";
import { isStringLiteralType, isTypeParameter, isUnionType } from "typescript/unstable/async";
import type { Checker, Type } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import {
  nodePosition,
  parentOf,
  requiredTypeScriptRequest,
  resolvedSymbols,
} from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  packageFileOf,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import {
  literalKeyText,
  permissionsUsedOutsideStdioReadsIn,
  PERMISSION_OF_NAME,
  PERMISSION_OF_ROOT_EXPORT_FILE,
} from "./find-statically-used-stdio-permissions.ts";
import {
  GrantNothingUses,
  isTerminalStdioMember,
  StdioArgumentsReadWithoutGrant,
  StdioTerminalWriteWithoutGrant,
  STDIO_PERMISSION,
  StdioUsesRefused,
} from "./stdio-use-errors.ts";

const PERMISSION_OF_STDIO_MEMBER = new Map<string, typeof STDIO_PERMISSION.Type>(
  Object.values(RULE_REGISTRY.stdio.typedUses).flatMap(({ members, permission }) =>
    members.map((member) => [member, permission] as const),
  ),
);

const isStdioPermission = Schema.is(STDIO_PERMISSION);

const literalRead = (receiver: Node, text: string | undefined) => {
  const namesAGrantedMember = text !== undefined && PERMISSION_OF_STDIO_MEMBER.has(text);
  return namesAGrantedMember ? { receiver, member: text, key: undefined } : undefined;
};

const keyExpressionRead = (receiver: Node, key: Node) => {
  const text = isIdentifier(key) ? undefined : literalKeyText(key);
  if (text !== undefined) {
    return literalRead(receiver, text);
  }
  return { receiver, member: undefined, key };
};

const possibleStdioRead = (node: Node) => {
  if (isPropertyAccessExpression(node)) {
    return literalRead(node.expression, node.name.text);
  }
  if (isElementAccessExpression(node)) {
    return keyExpressionRead(node.expression, node.argumentExpression);
  }
  if (!isBindingElement(node)) {
    return;
  }
  const pattern = parentOf(node);
  const isInObjectPattern = pattern !== undefined && isObjectBindingPattern(pattern);
  if (!isInObjectPattern) {
    return;
  }
  const key = node.propertyName ?? node.name;
  if (key === undefined) {
    return;
  }
  if (isComputedPropertyName(key)) {
    return keyExpressionRead(pattern, key.expression);
  }
  return literalRead(pattern, literalKeyText(key));
};

const possibleStdioReadsIn = (sourceFile: SourceFile) => {
  const reads: NonNullable<ReturnType<typeof possibleStdioRead>>[] = [];
  const visit = (node: Node): void => {
    const read = possibleStdioRead(node);
    if (read !== undefined) {
      reads.push(read);
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return reads;
};

const unionMembersOf = (checker: Checker, type: Type) =>
  isUnionType(type)
    ? typeScriptRequest(checker, "read the members of a union", () => type.getTypes())
    : Effect.succeed([type]);

const stdioMembersNamedBy = (checker: Checker, key: Node) =>
  Effect.gen(function* () {
    const type = yield* typeScriptRequest(checker, "read the type of a key", () =>
      checker.getTypeAtLocation(key),
    );
    if (type === undefined) {
      return [];
    }
    const constraint = isTypeParameter(type)
      ? yield* typeScriptRequest(checker, "read the constraint of a key", () =>
          checker.getBaseConstraintOfType(type),
        )
      : type;
    if (constraint === undefined) {
      return [];
    }
    return (yield* unionMembersOf(checker, constraint)).flatMap((member) => {
      const namesAGrantedMember =
        isStringLiteralType(member) && PERMISSION_OF_STDIO_MEMBER.has(member.value);
      return namesAGrantedMember ? [member.value] : [];
    });
  });

const hasStdioTypeId = (checker: Checker, type: Type) =>
  Effect.gen(function* () {
    const apparent = yield* requiredTypeScriptRequest(checker, "read an apparent type", () =>
      checker.getApparentType(type),
    );
    const typeId = yield* typeScriptRequest(checker, "read the Stdio type id", () =>
      checker.getPropertyOfType(apparent, RULE_REGISTRY.stdio.typeId),
    );
    return typeId !== undefined;
  });

const isStdio = (checker: Checker, receiver: Node) =>
  Effect.gen(function* () {
    const type = yield* requiredTypeScriptRequest(
      checker,
      "read the type a Stdio member is read on",
      () => checker.getTypeAtLocation(receiver),
    );
    const present = yield* requiredTypeScriptRequest(checker, "read a non-nullable type", () =>
      checker.getNonNullableType(type),
    );
    const members = yield* unionMembersOf(checker, present);
    const stdioMembers = yield* Effect.filter(members, (member) => hasStdioTypeId(checker, member));
    return stdioMembers.length > 0;
  });

const stdioMembersRead = (
  checker: Checker,
  read: NonNullable<ReturnType<typeof possibleStdioRead>>,
) =>
  Effect.gen(function* () {
    const members =
      read.member === undefined ? yield* stdioMembersNamedBy(checker, read.key) : [read.member];
    if (members.length === 0) {
      return [];
    }
    return (yield* isStdio(checker, read.receiver)) ? members : [];
  });

const permissionOfDeclarations = (
  projectDirectory: string,
  declarations: readonly { readonly path: string }[],
) =>
  declarations
    .map(({ path: declared }) => {
      const file = packageFileOf(projectDirectory, declared);
      return file === undefined ? undefined : PERMISSION_OF_ROOT_EXPORT_FILE.get(file);
    })
    .find((permission) => permission !== undefined);

const effectModulePermissionsOf = (
  checker: Checker,
  projectDirectory: string,
  references: readonly Identifier[],
) =>
  Effect.gen(function* () {
    const resolved = yield* resolvedSymbols(checker, references);
    const permissions = yield* Effect.forEach(
      references,
      (reference, index) =>
        Effect.gen(function* () {
          const boundDeclarations = resolved[index]?.declarations ?? [];
          const bound = permissionOfDeclarations(projectDirectory, boundDeclarations);
          if (bound !== undefined) {
            return bound;
          }
          const type = yield* typeScriptRequest(checker, "read the type of a module value", () =>
            checker.getTypeAtLocation(reference),
          );
          const present =
            type === undefined
              ? undefined
              : yield* typeScriptRequest(checker, "read the type without undefined or null", () =>
                  checker.getNonNullableType(type),
                );
          const typeSymbol =
            present === undefined
              ? undefined
              : yield* typeScriptRequest(checker, "read the symbol of a module value type", () =>
                  present.getSymbol(),
                );
          const typeDeclarations = typeSymbol?.declarations ?? [];
          const isUnresolved = boundDeclarations.length === 0 && typeDeclarations.length === 0;
          return isUnresolved
            ? PERMISSION_OF_NAME.get(reference.text)
            : permissionOfDeclarations(projectDirectory, typeDeclarations);
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return new Set(permissions.filter((permission) => permission !== undefined));
  });

const violationOf = (member: string, location: string) =>
  isTerminalStdioMember(member)
    ? new StdioTerminalWriteWithoutGrant({ location, member })
    : new StdioArgumentsReadWithoutGrant({ location });

export const findUngrantedStdioUses = <OpeningError, OpeningRequirement>(
  projectFile: string,
  openedProjects: Effect.Effect<
    Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
    OpeningError,
    OpeningRequirement
  >,
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const projectDirectory = path.dirname(projectFile);
    const { grants } = yield* project.lintConfigIn(projectDirectory);
    const stdioGrants = grants.flatMap((grant) =>
      grant.permissions
        .filter(isStdioPermission)
        .map((permission) => ({ path: grant.path, permission })),
    );
    const isGranted = (displayName: string, member: string) => {
      const permission = PERMISSION_OF_STDIO_MEMBER.get(member);
      return stdioGrants.some(
        (grant) => grant.path === displayName && grant.permission === permission,
      );
    };
    const usedPermissions = new Map<string, Set<typeof STDIO_PERMISSION.Type>>();
    const recordUse = (
      displayName: string,
      permission: typeof STDIO_PERMISSION.Type | undefined,
    ) => {
      if (permission === undefined) {
        return;
      }
      const used = usedPermissions.get(displayName) ?? new Set<typeof STDIO_PERMISSION.Type>();
      used.add(permission);
      usedPermissions.set(displayName, used);
    };
    const checkedFiles = new Set<string>();
    const violations: StdioUsesRefused["violations"][number][] = [];
    for (const { checker, sourceFiles } of yield* openedProjects) {
      for (const { sourceFile, displayName } of sourceFiles) {
        checkedFiles.add(displayName);
        const isGrantedFile = stdioGrants.some((grant) => grant.path === displayName);
        if (isGrantedFile) {
          const { used, valueReferences } = permissionsUsedOutsideStdioReadsIn(sourceFile);
          for (const permission of used) {
            recordUse(displayName, permission);
          }
          const permissions = yield* effectModulePermissionsOf(
            checker,
            projectDirectory,
            valueReferences,
          );
          for (const permission of permissions) {
            recordUse(displayName, permission);
          }
        }
      }
      const reads = sourceFiles.flatMap(({ sourceFile, displayName }) =>
        possibleStdioReadsIn(sourceFile).map((read) => {
          const location = nodePosition(sourceFile, read.receiver);
          return {
            read,
            displayName,
            location: `${displayName}:${location.line}:${location.column}`,
          };
        }),
      );
      const found = yield* Effect.forEach(
        reads,
        ({ read, displayName, location }) =>
          Effect.map(stdioMembersRead(checker, read), (members) => ({
            displayName,
            location,
            members,
          })),
        { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
      );
      for (const { displayName, location, members } of found) {
        for (const member of members) {
          recordUse(displayName, PERMISSION_OF_STDIO_MEMBER.get(member));
          if (!isGranted(displayName, member)) {
            violations.push(violationOf(member, location));
          }
        }
      }
    }
    const unusedGrants = stdioGrants.filter(
      ({ path: grantedPath, permission }) =>
        checkedFiles.has(grantedPath) && usedPermissions.get(grantedPath)?.has(permission) !== true,
    );
    violations.push(
      ...unusedGrants.map(
        ({ path: grantedPath, permission }) =>
          new GrantNothingUses({ location: grantedPath, permission }),
      ),
    );
    if (violations.length > 0) {
      return yield* new StdioUsesRefused({ violations });
    }
  });
