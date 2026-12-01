import { Effect, Option } from "effect";
import { NodeFlags } from "typescript/unstable/ast";
import type {
  Identifier,
  ImportSpecifier,
  Node,
  SourceFile,
  VariableDeclaration,
} from "typescript/unstable/ast";
import {
  isBindingElement,
  isCaseClause,
  isComputedPropertyName,
  isDefaultClause,
  isElementAccessExpression,
  isForStatement,
  isIdentifier,
  isImportClause,
  isImportDeclaration,
  isImportSpecifier,
  isNamespaceImport,
  isObjectBindingPattern,
  isPropertyAccessExpression,
  isStringLiteralLikeNode,
  isTypeAssertion,
  isVariableDeclaration,
  isVariableDeclarationList,
  isVariableStatement,
} from "typescript/unstable/ast/is";
import { SymbolFlags } from "typescript/unstable/async";
import type { Checker, Symbol as TypeScriptSymbol } from "typescript/unstable/async";

import { equivalentModuleSpecifiers } from "../../../../../shared/bans-each-permission-lifts.ts";
import { everyBanOf, RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { DEFAULT_EXPORT } from "../../../shared/find-module-requests.ts";
import type { TypeScriptApiFailed } from "../../../shared/project-config-and-tool-errors.ts";
import {
  followedImportAliases,
  resolvedSymbols,
} from "../../../shared/query-the-typescript-project.ts";
import { withoutWrappers } from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  packageFileOf,
  resolveTypeScriptNode,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import type { publicModuleOfDeclaration } from "./name-the-public-module-of-a-declaration.ts";

const RULES_BY_MEMBER = Map.groupBy(
  Object.values(RULE_REGISTRY.permissionBans).flatMap((entry) =>
    everyBanOf(entry).flatMap((ban) =>
      ban.kind === "declared-members"
        ? ban.memberNames.map((name) => ({
            name,
            rule: entry.id,
            declaration: ban.declarationFile,
            namesTheImport: ban.namesTheImport,
            namesTheModule: ban.namesTheModule,
            directImports: ban.directImports.flatMap((module) =>
              equivalentModuleSpecifiers(module),
            ),
          }))
        : [],
    ),
  ),
  ({ name }) => name,
);

const importDeclarationOf = (binding: Node) => {
  if (isNamespaceImport(binding)) {
    return binding.parent.parent;
  }
  if (isImportClause(binding)) {
    return binding.parent;
  }
  return isImportSpecifier(binding) ? binding.parent.parent.parent : undefined;
};

const writtenSpecifierOf = (binding: Node) => {
  const declaration = importDeclarationOf(binding);
  const isWritten =
    declaration !== undefined &&
    isImportDeclaration(declaration) &&
    isStringLiteralLikeNode(declaration.moduleSpecifier);
  return isWritten ? declaration.moduleSpecifier.text : undefined;
};

const wholeModuleNameOf = (node: Node) => {
  if (isNamespaceImport(node)) {
    return node.name;
  }
  if (isImportClause(node)) {
    return node.name;
  }
  const importsTheDefault =
    isImportSpecifier(node) && (node.propertyName ?? node.name).text === DEFAULT_EXPORT;
  return importsTheDefault ? node.name : undefined;
};

const wholeModuleImportOf = (node: Node) => {
  const name = wholeModuleNameOf(node);
  if (name === undefined) {
    return;
  }
  const specifier = writtenSpecifierOf(node);
  return specifier === undefined ? undefined : { name, specifier };
};

const namedImportOf = (node: Node) => {
  const isNamedImport =
    isImportSpecifier(node) && (node.propertyName ?? node.name).text !== DEFAULT_EXPORT;
  return isNamedImport ? node : undefined;
};

const withoutTypeScriptWrappers = (node: Node): Node => {
  const unwrapped = withoutWrappers(node);
  return isTypeAssertion(unwrapped) ? withoutTypeScriptWrappers(unwrapped.expression) : unwrapped;
};

const readNameOf = (receiver: Node) => {
  const read = withoutTypeScriptWrappers(receiver);
  if (isIdentifier(read)) {
    return read;
  }
  if (!isObjectBindingPattern(read)) {
    return;
  }
  const declaration = read.parent;
  if (!isVariableDeclaration(declaration)) {
    return;
  }
  const { initializer } = declaration;
  if (initializer === undefined) {
    return;
  }
  const value = withoutTypeScriptWrappers(initializer);
  return isIdentifier(value) ? value : undefined;
};

const propertyOf = (key: Node) => {
  const isNamedProperty = isIdentifier(key) || isStringLiteralLikeNode(key);
  return isNamedProperty ? key.text : undefined;
};

const possibleMemberRead = (node: Node) => {
  if (isPropertyAccessExpression(node)) {
    return { receiver: node.expression, name: propertyOf(node.name), key: undefined };
  }
  if (isElementAccessExpression(node)) {
    const key = node.argumentExpression;
    const name = isStringLiteralLikeNode(key) ? key.text : undefined;
    return { receiver: node.expression, name, key };
  }
  if (!isBindingElement(node)) {
    return;
  }
  const receiver = node.parent;
  if (!isObjectBindingPattern(receiver)) {
    return;
  }
  const key = node.propertyName ?? node.name;
  if (key === undefined) {
    return;
  }
  if (isComputedPropertyName(key)) {
    return { receiver, name: undefined, key: key.expression };
  }
  return { receiver, name: propertyOf(key), key: undefined };
};

const wantedRulesFor = (directory: string, symbol: TypeScriptSymbol | undefined) => {
  if (symbol === undefined) {
    return [];
  }
  const rules = RULES_BY_MEMBER.get(symbol.name);
  if (rules === undefined) {
    return [];
  }
  const packageFiles = symbol.declarations.flatMap(({ path }) => {
    const file = packageFileOf(directory, path);
    return file === undefined ? [] : [{ file, path }];
  });
  return rules.flatMap(({ declaration, ...rule }) => {
    const declared = packageFiles.find(({ file }) => declaration.test(file));
    return declared === undefined ? [] : [{ ...rule, declarationPath: declared.path }];
  });
};

const nameDeclaredBesideImports = (node: Node) => {
  if (!isIdentifier(node)) {
    return;
  }
  const { parent } = node;
  const isImportBinding =
    isNamespaceImport(parent) || isImportClause(parent) || isImportSpecifier(parent);
  const declaresTheName = !isImportBinding && "name" in parent && parent.name === node;
  return declaresTheName ? node.text : undefined;
};

const declaredNameOf = (node: Node) => {
  const declaresTheName = isIdentifier(node) && "name" in node.parent && node.parent.name === node;
  return declaresTheName ? node.text : undefined;
};

const scopeOfConstant = (node: Node) => {
  const list = node.parent;
  const isConstantList =
    isVariableDeclarationList(list) && (list.flags & NodeFlags.BlockScoped) === NodeFlags.Const;
  if (!isConstantList) {
    return;
  }
  const holder = list.parent;
  if (isVariableStatement(holder)) {
    const block = holder.parent;
    const isInACaseClause = isCaseClause(block) || isDefaultClause(block);
    return isInACaseClause ? block.parent : block;
  }
  const initializesALoop = isForStatement(holder) && holder.initializer === list;
  return initializesALoop ? holder : undefined;
};

const followedConstantOf = (node: Node) => {
  const isNamedConstant =
    isVariableDeclaration(node) &&
    isIdentifier(node.name) &&
    node.initializer !== undefined &&
    scopeOfConstant(node) !== undefined;
  if (!isNamedConstant) {
    return;
  }
  const value = withoutTypeScriptWrappers(node.initializer);
  const mayNameABannedMember =
    isIdentifier(value) || (isStringLiteralLikeNode(value) && RULES_BY_MEMBER.has(value.text));
  return mayNameABannedMember ? { name: node.name.text, declaration: node } : undefined;
};

const isInScopeOf = (constant: VariableDeclaration, reference: Node) => {
  const scope = scopeOfConstant(constant);
  return scope !== undefined && reference.pos >= scope.pos && reference.end <= scope.end;
};

const memberCandidates = (sourceFile: SourceFile) => {
  const accesses: {
    readonly node: Node;
    readonly candidate: NonNullable<ReturnType<typeof possibleMemberRead>>;
  }[] = [];
  const imports: ImportSpecifier[] = [];
  const moduleImports: { readonly name: Identifier; readonly specifier: string }[] = [];
  const namedImports: ImportSpecifier[] = [];
  const otherDeclaredNames = new Set<string>();
  const declarationCounts = new Map<string, number>();
  const followedConstants = new Map<string, VariableDeclaration[]>();
  const visit = (node: Node): void => {
    const declaredName = nameDeclaredBesideImports(node);
    if (declaredName !== undefined) {
      otherDeclaredNames.add(declaredName);
    }
    const name = declaredNameOf(node);
    if (name !== undefined) {
      declarationCounts.set(name, (declarationCounts.get(name) ?? 0) + 1);
    }
    const followedConstant = followedConstantOf(node);
    if (followedConstant !== undefined) {
      followedConstants.set(followedConstant.name, [
        ...(followedConstants.get(followedConstant.name) ?? []),
        followedConstant.declaration,
      ]);
    }
    const moduleImport = wholeModuleImportOf(node);
    if (moduleImport !== undefined) {
      moduleImports.push(moduleImport);
    }
    const namedImport = namedImportOf(node);
    if (namedImport !== undefined) {
      namedImports.push(namedImport);
    }
    const candidate = possibleMemberRead(node);
    const mayReadBannedMember =
      candidate !== undefined &&
      (candidate.name === undefined
        ? candidate.key !== undefined
        : RULES_BY_MEMBER.has(candidate.name));
    if (mayReadBannedMember) {
      accesses.push({ node, candidate });
    }
    if (isImportSpecifier(node)) {
      imports.push(node);
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return {
    accesses,
    imports,
    moduleImports,
    namedImports,
    otherDeclaredNames,
    declarationCounts,
    followedConstants,
  };
};

export const findBannedMembers = (
  directory: string,
  checker: Checker,
  sourceFile: SourceFile,
  publicModuleOf: (declarationPath: string) => ReturnType<typeof publicModuleOfDeclaration>,
) =>
  Effect.gen(function* () {
    const {
      accesses,
      imports,
      moduleImports,
      namedImports,
      otherDeclaredNames,
      declarationCounts,
      followedConstants,
    } = memberCandidates(sourceFile);
    const importedNames = imports.map(({ name }) => name);
    const imported =
      importedNames.length === 0 ? [] : yield* resolvedSymbols(checker, importedNames);
    const symbolOfImport = new Map(imports.map((specifier, index) => [specifier, imported[index]]));
    const namespaceImports = namedImports.flatMap((specifier) => {
      const symbol = symbolOfImport.get(specifier);
      const denotesAModule = symbol !== undefined && (symbol.flags & SymbolFlags.ValueModule) !== 0;
      const specifierText = writtenSpecifierOf(specifier);
      const isAWrittenModuleNamespace = denotesAModule && specifierText !== undefined;
      return isAWrittenModuleNamespace ? [{ name: specifier.name, specifier: specifierText }] : [];
    });
    const wholeModuleBindings = [...moduleImports, ...namespaceImports];
    const aliasesOf = Map.groupBy(
      [...followedConstants].flatMap(([name, declarations]) =>
        declarations.flatMap(({ initializer }) => {
          const value =
            initializer === undefined ? undefined : withoutTypeScriptWrappers(initializer);
          const isAnAlias = value !== undefined && isIdentifier(value);
          return isAnAlias ? [{ alias: name, of: value.text }] : [];
        }),
      ),
      ({ of }) => of,
    );
    const namesReachingAModule = new Set(wholeModuleBindings.map(({ name }) => name.text));
    for (const name of namesReachingAModule) {
      for (const { alias } of aliasesOf.get(name) ?? []) {
        namesReachingAModule.add(alias);
      }
    }
    const constantNamed = (reference: Identifier) =>
      Effect.gen(function* () {
        const named = followedConstants.get(reference.text) ?? [];
        const [only] = named;
        if (only === undefined) {
          return;
        }
        const isTheOnlyBinding = named.length === 1 && declarationCounts.get(reference.text) === 1;
        if (isTheOnlyBinding) {
          return isInScopeOf(only, reference) ? only : undefined;
        }
        const [symbol] = yield* resolvedSymbols(checker, [reference]);
        const handle = symbol?.valueDeclaration;
        if (handle === undefined) {
          return;
        }
        const declaration = yield* resolveTypeScriptNode(
          checker,
          "read the constant a computed member key names",
          handle,
        );
        return named.find((constant) => constant === declaration);
      });
    const wholeModuleImportBoundBy = (reference: Identifier) =>
      Effect.gen(function* () {
        const candidates = wholeModuleBindings.filter(({ name }) => name.text === reference.text);
        const [onlyImport] = candidates;
        const isTheOnlyBinding = candidates.length === 1 && !otherDeclaredNames.has(reference.text);
        const isKnownWithoutTypeScript = onlyImport === undefined || isTheOnlyBinding;
        if (isKnownWithoutTypeScript) {
          return onlyImport;
        }
        const [readSymbol, ...candidateSymbols] = yield* typeScriptRequest(
          checker,
          "resolve the whole-module import a member is read through",
          () => checker.getSymbolAtLocation([reference, ...candidates.map(({ name }) => name)]),
        );
        return candidates.find(
          (_candidate, index) =>
            readSymbol !== undefined && candidateSymbols[index]?.id === readSymbol.id,
        );
      });
    const readsAWholeModuleThrough = (
      reference: Identifier,
      followed: ReadonlySet<Node>,
    ): Effect.Effect<boolean, TypeScriptApiFailed> =>
      Effect.gen(function* () {
        if (!namesReachingAModule.has(reference.text)) {
          return false;
        }
        if ((yield* wholeModuleImportBoundBy(reference)) !== undefined) {
          return true;
        }
        const alias = yield* constantNamed(reference);
        const aliased =
          alias?.initializer === undefined
            ? undefined
            : withoutTypeScriptWrappers(alias.initializer);
        const isUnfollowedAlias =
          aliased !== undefined && isIdentifier(aliased) && !followed.has(aliased);
        return isUnfollowedAlias
          ? yield* readsAWholeModuleThrough(aliased, new Set([...followed, aliased]))
          : false;
      });
    const readsAWholeModule = (receiver: Node) => {
      const read = readNameOf(receiver);
      return read === undefined ? Effect.succeed(false) : readsAWholeModuleThrough(read, new Set());
    };
    const constantKeyOf = (
      key: Node,
      followed: ReadonlySet<Node>,
    ): Effect.Effect<string | undefined, TypeScriptApiFailed> =>
      Effect.gen(function* () {
        const value = withoutTypeScriptWrappers(key);
        if (isStringLiteralLikeNode(value)) {
          return value.text;
        }
        if (!isIdentifier(value)) {
          return;
        }
        const constant = yield* constantNamed(value);
        const isUnfollowed =
          constant?.initializer !== undefined && !followed.has(constant.initializer);
        return isUnfollowed
          ? yield* constantKeyOf(constant.initializer, new Set([...followed, constant.initializer]))
          : undefined;
      });
    const writtenModuleOf = (receiver: Node, directImports: readonly string[]) =>
      Effect.gen(function* () {
        const read = readNameOf(receiver);
        if (read === undefined) {
          return Option.none<string>();
        }
        const candidates = moduleImports.filter(({ name }) => name.text === read.text);
        const isReportedByItsImport = candidates.every(({ specifier }) =>
          directImports.includes(specifier),
        );
        if (isReportedByItsImport) {
          return Option.none<string>();
        }
        return Option.fromUndefinedOr((yield* wholeModuleImportBoundBy(read))?.specifier);
      });
    const evidenceAt = <Failure, Services>(
      node: Node,
      rules: ReturnType<typeof wantedRulesFor>,
      written: {
        readonly name: string;
        readonly module: (
          directImports: readonly string[],
        ) => Effect.Effect<Option.Option<string>, Failure, Services>;
      },
    ) =>
      Effect.forEach(
        rules,
        ({ rule, name, namesTheImport, namesTheModule, directImports, declarationPath }) => {
          const namesTheWrittenImport = namesTheImport && written.name === name;
          const writtenModule = namesTheWrittenImport
            ? written.module(directImports)
            : Effect.succeedNone;
          return (
            namesTheModule
              ? writtenModule.pipe(
                  Effect.filterOrElse(Option.isSome, () => publicModuleOf(declarationPath)),
                )
              : writtenModule
          ).pipe(
            Effect.map((module) => {
              const usage = Option.match(module, {
                onNone: () => name,
                onSome: (modulePath) => `${name} from ${modulePath}`,
              });
              return [rule, node.getStart(sourceFile), node.end, usage] as const;
            }),
          );
        },
      );
    const computedKeys = [
      ...new Set(
        accesses.flatMap(({ candidate: { name, key } }) => {
          const usesComputedName = name === undefined && key !== undefined;
          return usesComputedName ? [key] : [];
        }),
      ),
    ];
    const keyTypes =
      computedKeys.length === 0
        ? []
        : yield* typeScriptRequest(checker, "resolve computed member keys", () =>
            checker.getTypeAtLocation(computedKeys),
          );
    const keyTypeOf = new Map(computedKeys.map((key, index) => [key, keyTypes[index]]));
    const possibleAccesses = yield* Effect.forEach(
      accesses,
      ({ node, candidate: { receiver, name, key } }) =>
        Effect.gen(function* () {
          const keyType = key === undefined ? undefined : keyTypeOf.get(key);
          const typedMember =
            name ?? (keyType?.isStringLiteralType() === true ? keyType.value : undefined);
          const readsAConstantKey =
            name === undefined && key !== undefined && (yield* readsAWholeModule(receiver));
          const constantMember = readsAConstantKey
            ? yield* constantKeyOf(key, new Set())
            : undefined;
          const member = constantMember ?? typedMember;
          const couldBeBanned = member !== undefined && RULES_BY_MEMBER.has(member);
          const keyedByAConstant = constantMember !== undefined && isElementAccessExpression(node);
          return couldBeBanned ? [{ node, receiver, member, typedMember, keyedByAConstant }] : [];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    const namedAccesses = possibleAccesses.flat();
    const receivers = [...new Set(namedAccesses.map(({ receiver }) => receiver))];
    const receiverTypes =
      receivers.length === 0
        ? []
        : yield* typeScriptRequest(checker, "read banned member receiver types", () =>
            checker.getTypeAtLocation(receivers),
          );
    const receiverTypeOf = new Map(
      receivers.map((receiver, index) => [receiver, receiverTypes[index]]),
    );
    const accessed = yield* Effect.forEach(
      namedAccesses,
      ({ node, receiver, member, typedMember, keyedByAConstant }) =>
        Effect.gen(function* () {
          const type = receiverTypeOf.get(receiver);
          if (type === undefined) {
            return [];
          }
          const property = yield* typeScriptRequest(
            checker,
            "resolve a banned member's declaration",
            () => checker.getPropertyOfType(type, member),
          );
          const [declared] = yield* followedImportAliases(checker, [property]);
          const rules = wantedRulesFor(directory, declared).flatMap((rule) => {
            if (!keyedByAConstant) {
              return [rule];
            }
            if (rule.namesTheModule) {
              return typedMember === member ? [rule] : [];
            }
            return [{ ...rule, namesTheImport: false }];
          });
          return yield* evidenceAt(node, rules, {
            name: member,
            module: (directImports) => writtenModuleOf(receiver, directImports),
          });
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    const importedEvidence = yield* Effect.forEach(imports, (specifier, index) =>
      evidenceAt(specifier, wantedRulesFor(directory, imported[index]), {
        name: (specifier.propertyName ?? specifier.name).text,
        module: () => Effect.succeed(Option.fromUndefinedOr(writtenSpecifierOf(specifier))),
      }),
    );
    return [...accessed.flat(), ...importedEvidence.flat()];
  });
