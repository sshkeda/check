import { Effect, Option, Predicate } from "effect";
import type { Identifier, Node } from "typescript/unstable/ast";
import { isIdentifier, isMappedTypeNode, isTypeAliasDeclaration } from "typescript/unstable/ast/is";
import {
  ElementFlags,
  isErrorType,
  isObjectType,
  isStringMappingType,
  isTemplateLiteralType,
  isTupleType,
  isTypeReference,
  ObjectFlags,
  SignatureKind,
  SymbolFlags,
  TypeFlags,
} from "typescript/unstable/async";
import type { Checker, Type } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  requiredTypeScriptRequest,
  typeMembers,
} from "../../../shared/query-the-typescript-project.ts";
import {
  resolveTypeScriptNode,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";

const { effectTypeId: EFFECT_TYPE_ID, failureVariance: FAILURE_VARIANCE } =
  RULE_REGISTRY.forkFailures;

const OPEN_TYPES =
  TypeFlags.TypeVariable | TypeFlags.Conditional | TypeFlags.Substitution | TypeFlags.Index;

const MAX_TYPES_TO_INSPECT = 64;
const MAX_MAPPED_DECLARATION_NODES = 64;

const isMapped = (type: Type) =>
  isObjectType(type) && (type.objectFlags & ObjectFlags.Mapped) !== 0;

export const failuresOf = (checker: Checker, effect: Type) =>
  Effect.gen(function* () {
    const members = yield* typeMembers(checker, effect);
    const failures = yield* Effect.forEach(members, (member) =>
      Effect.gen(function* () {
        const marker = yield* typeScriptRequest(checker, "read a type id", () =>
          checker.getPropertyOfType(member, EFFECT_TYPE_ID),
        );
        if (marker === undefined) {
          return [];
        }
        const markerType = yield* requiredTypeScriptRequest(
          checker,
          "read the type of a type id",
          () => checker.getTypeOfSymbol(marker),
        );
        const variance = yield* typeScriptRequest(checker, "read a failure variance", () =>
          checker.getPropertyOfType(markerType, FAILURE_VARIANCE),
        );
        if (variance === undefined) {
          return [];
        }
        const varianceType = yield* requiredTypeScriptRequest(
          checker,
          "read the type of a failure variance",
          () => checker.getTypeOfSymbol(variance),
        );
        const signatures = yield* typeScriptRequest(
          checker,
          "read the signature of a variance",
          () => checker.getSignaturesOfType(varianceType, SignatureKind.Call),
        );
        return yield* Effect.forEach(signatures, (signature) =>
          requiredTypeScriptRequest(checker, "read the failure a variance holds", () =>
            checker.getReturnTypeOfSignature(signature),
          ),
        );
      }),
    );
    return failures.flat();
  });

const typeArgumentsOf = (checker: Checker, type: Type) =>
  isTypeReference(type)
    ? typeScriptRequest(checker, "read type arguments", () => checker.getTypeArguments(type))
    : typeScriptRequest(checker, "read alias type arguments", () => type.getAliasTypeArguments());

const capturesTypeParameter = (checker: Checker, type: Type) =>
  Effect.gen(function* () {
    const symbol = yield* typeScriptRequest(checker, "read a mapped type's symbol", () =>
      type.getSymbol(),
    );
    const declaration = symbol?.declarations[0];
    if (declaration === undefined) {
      return true;
    }
    const mapped = yield* resolveTypeScriptNode(
      checker,
      "read a mapped type's declaration",
      declaration,
    );
    const isMappedDeclaration = mapped !== undefined && isMappedTypeNode(mapped);
    if (!isMappedDeclaration) {
      return true;
    }
    const visited = new Set<Node>();
    const names: Identifier[] = [];
    const reachedLimit = (node: Node): true | undefined => {
      if (visited.size >= MAX_MAPPED_DECLARATION_NODES) {
        return true;
      }
      visited.add(node);
      if (isIdentifier(node)) {
        names.push(node);
      }
      return node.forEachChild(reachedLimit);
    };
    if (reachedLimit(mapped) === true) {
      return true;
    }
    const binds = isTypeAliasDeclaration(mapped.parent) ? mapped.parent : mapped;
    const symbols = yield* typeScriptRequest(checker, "resolve names in a mapped type", () =>
      checker.getSymbolAtLocation(names),
    );
    const parameters = new Set(
      symbols.flatMap((reference) => {
        const isParameter =
          reference !== undefined && (reference.flags & SymbolFlags.TypeParameter) !== 0;
        return isParameter ? [reference] : [];
      }),
    );
    const capture = yield* Effect.findFirst(parameters, (parameter) =>
      Effect.gen(function* () {
        const local = parameter.declarations.filter(({ path }) => path === declaration.path);
        const binding = yield* Effect.findFirst(local, (handle) =>
          resolveTypeScriptNode(checker, "read a mapped type parameter's declaration", handle).pipe(
            Effect.map(
              (node) => node !== undefined && node.pos >= binds.pos && node.end <= binds.end,
            ),
          ),
        );
        return Option.isNone(binding);
      }),
    );
    return Option.isSome(capture);
  });

const propertyTypesOf = (checker: Checker, type: Type) =>
  Effect.gen(function* () {
    const properties = yield* typeScriptRequest(checker, "read a failure's properties", () =>
      checker.getPropertiesOfType(type),
    );
    if (properties.length > MAX_TYPES_TO_INSPECT) {
      return;
    }
    const propertyTypes =
      properties.length === 0
        ? []
        : yield* typeScriptRequest(checker, "read a failure's property types", () =>
            checker.getTypeOfSymbol(properties),
          );
    const indices = yield* typeScriptRequest(checker, "read a failure's index signatures", () =>
      checker.getIndexInfosOfType(type),
    );
    return [
      ...propertyTypes.filter((property) => Predicate.isNotUndefined(property)),
      ...indices.flatMap(({ keyType, valueType }) => [keyType, valueType]),
    ];
  });

const typePartsOf = (checker: Checker, type: Type) =>
  Effect.gen(function* () {
    const hasParts = type.isUnionType() || type.isIntersectionType() || isTemplateLiteralType(type);
    if (hasParts) {
      return yield* typeScriptRequest(
        checker,
        "read the parts of a combined or template type",
        () => type.getTypes(),
      );
    }
    if (isStringMappingType(type)) {
      return [
        yield* typeScriptRequest(checker, "read the type a string mapping maps", () =>
          type.getTarget(),
        ),
      ];
    }
    return [];
  });

const isOpen = (checker: Checker, failure: Type) =>
  Effect.gen(function* () {
    const tuple = isTypeReference(failure)
      ? yield* typeScriptRequest(checker, "read the type a reference refers to", () =>
          failure.getTarget(),
        )
      : undefined;
    const isSpreadTuple =
      tuple !== undefined &&
      isTupleType(tuple) &&
      Array.isArray(tuple.elementFlags) &&
      tuple.elementFlags.some((flags) => (flags & ElementFlags.Variadic) !== 0);
    if (isSpreadTuple) {
      return true;
    }

    const inspectStructure = failure.isIntersectionType() || isMapped(failure);
    const visited = new Set<number>();
    const visit = (
      type: Type,
    ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof typeScriptRequest>>> =>
      Effect.gen(function* () {
        if (visited.has(type.id)) {
          return false;
        }
        const cannotProveClosed =
          visited.size >= MAX_TYPES_TO_INSPECT ||
          (type.flags & OPEN_TYPES) !== 0 ||
          isErrorType(type);
        if (cannotProveClosed) {
          return true;
        }
        visited.add(type.id);
        const parts = yield* typePartsOf(checker, type);
        const openPart = yield* Effect.findFirst(parts, visit);
        if (Option.isSome(openPart)) {
          return true;
        }
        const readObjectStructure = inspectStructure && isObjectType(type);
        if (!readObjectStructure) {
          return false;
        }
        const argumentsOfType = yield* typeArgumentsOf(checker, type);
        const openArgument = yield* Effect.findFirst(argumentsOfType, visit);
        if (Option.isSome(openArgument)) {
          return true;
        }
        const capturesParameter = isMapped(type) && (yield* capturesTypeParameter(checker, type));
        if (capturesParameter) {
          return true;
        }
        const checkedTypeArguments = isTypeReference(type) || type.isClassOrInterface();
        if (checkedTypeArguments) {
          return false;
        }
        const properties = yield* propertyTypesOf(checker, type);
        return (
          properties === undefined || Option.isSome(yield* Effect.findFirst(properties, visit))
        );
      });
    return yield* visit(failure);
  });

export const namedFailures = (checker: Checker, failureTypes: readonly Type[]) =>
  Effect.gen(function* () {
    const members = (yield* Effect.forEach(failureTypes, (failure) =>
      typeMembers(checker, failure),
    )).flat();
    const isUnknown = members.some(
      (member) => (member.flags & TypeFlags.AnyOrUnknown) !== 0 || isErrorType(member),
    );
    if (isUnknown) {
      return [];
    }
    const failures = members.filter((member) => (member.flags & TypeFlags.Never) === 0);
    const openness = yield* Effect.forEach(failures, (failure) => isOpen(checker, failure));
    const concreteFailures = failures.filter((_failure, index) => openness[index] !== true);
    const names = yield* Effect.forEach(concreteFailures, (failure) =>
      typeScriptRequest(checker, "name a failure type", () => checker.typeToString(failure)),
    );
    return [...new Set(names)].filter((name) => name !== "never").toSorted();
  });
