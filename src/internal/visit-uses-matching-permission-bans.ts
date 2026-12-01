import type { Context, ESTree, Visitor } from "@oxlint/plugins";

import { importsBan } from "../lib/rule-registry/index.ts";
import {
  bansByKind,
  importBansEquivalentToGlobalMembers,
  isBannedByANodeBuiltinRule,
  moduleBansMatcher,
  modulePatternMatcher,
} from "./match-banned-modules-and-globals.ts";
import {
  dottedPath,
  isGlobalObjectReference,
  memberNameOrConstantKey,
  propertyKeyNameOrConstantKey,
  specifierImportedName,
} from "./resolve-references-for-permission-bans.ts";
import {
  effectModuleReference,
  importedExpression,
  importsOnlyTypes,
  staticKeyName,
} from "./resolve-what-an-expression-imports.ts";
import { createdRequireVisitors } from "./visit-created-require-uses.ts";

const importBansMatcher = (importBans: readonly ReturnType<typeof importsBan>[]) => {
  const entries = importBans.map((ban) => ({
    matchesModule: modulePatternMatcher(ban.modulePattern),
    importNames: ban.importNames,
  }));
  return (specifier: string, name: string) =>
    entries.find((entry) => entry.importNames.includes(name) && entry.matchesModule(specifier));
};

export const mergedVisitors = (visitors: readonly Visitor[]): Visitor => {
  const handlers = new Map<string, ((node: never) => void)[]>();
  for (const visitor of visitors) {
    for (const [key, handler] of Object.entries(visitor)) {
      if (handler !== undefined) {
        handlers.set(key, [...(handlers.get(key) ?? []), handler]);
      }
    }
  }
  return Object.fromEntries(
    Array.from(handlers, ([key, keyHandlers]) => [
      key,
      (node: never) => {
        for (const handler of keyHandlers) {
          handler(node);
        }
      },
    ]),
  );
};

export const compiledBans = (bans: Parameters<typeof bansByKind>[0]) => {
  const bansOfEachKind = bansByKind(bans);
  const createdRequires = bansOfEachKind.createdRequire.map((ban) => ({
    matchesModule: modulePatternMatcher(ban.modulePattern),
    importNames: ban.importNames,
    exceptMemberNames: ban.exceptMemberNames,
  }));
  const importBans = [
    ...bansOfEachKind.imports,
    ...importBansEquivalentToGlobalMembers(bans),
    ...bans.flatMap((ban) =>
      ban.kind === "declared-members"
        ? ban.directImports.map((module) => importsBan(module, ban.memberNames))
        : [],
    ),
  ];
  const globalMembers = bansOfEachKind.globalMembers.flatMap((ban) =>
    ban.memberNames.map((name) => ({ globalObject: ban.globalObject, memberName: name })),
  );
  const effectMemberBans = bansOfEachKind.effectMembers.flatMap((ban) =>
    ban.memberPathPrefixes.map((memberPathPrefix) => ({
      effectModule: memberPathPrefix[0],
      dottedPrefix: dottedPath(memberPathPrefix),
      dottedExceptions: ban.exceptExactMemberPaths.map(dottedPath),
    })),
  );
  const effectModules = [...new Set(effectMemberBans.map((ban) => ban.effectModule))];
  const bansDynamicImports = bansOfEachKind.dynamicImport.length > 0;

  const isBannedEffectUsage = (usage: string | undefined) =>
    usage !== undefined &&
    effectMemberBans.some(
      (ban) =>
        (usage === ban.dottedPrefix || usage.startsWith(`${ban.dottedPrefix}.`)) &&
        !ban.dottedExceptions.includes(usage),
    );

  return {
    bansModules: bansOfEachKind.module.length > 0,
    bansImports: importBans.length > 0,
    isBannedModule: moduleBansMatcher(bansOfEachKind.module),
    bannedImport: importBansMatcher(importBans),
    globalMembers,
    effectModules,
    bansDynamicImports,
    isBannedEffectUsage,
    createdRequires,
  };
};

export const banVisitors = (
  context: Pick<Context, "sourceCode">,
  {
    isBannedModule,
    bannedImport,
    bansModules,
    bansImports,
    globalMembers,
    effectModules,
    bansDynamicImports,
    isBannedEffectUsage,
    createdRequires,
  }: ReturnType<typeof compiledBans>,
  report: (node: ESTree.Node, usage: string) => void,
  declaredMembers?: ReadonlyMap<string, string>,
): Visitor => {
  const hasDeclaredMembers = (declaredMembers?.size ?? 0) > 0;
  const hasEffectMembers = effectModules.length > 0;
  const checksMemberNames = globalMembers.length > 0 || bansImports;
  const checksStaticImports = bansModules || bansImports || hasDeclaredMembers;
  const checksDynamicImports = bansModules || bansDynamicImports;
  const checksMembers = hasEffectMembers || checksMemberNames || hasDeclaredMembers;
  const checksPatterns = checksMemberNames || hasDeclaredMembers;
  const checksCreatedRequires = createdRequires.length > 0;
  const reportDeclaredMember = (node: ESTree.Node) => {
    const usage = declaredMembers?.get(node.range.join(":"));
    if (usage !== undefined) {
      report(node, usage);
    }
  };
  const reportImport = (node: ESTree.Node, specifier: string, name: string) => {
    const ban = bannedImport(specifier, name);
    if (ban === undefined) {
      return false;
    }
    report(node, `${name} from ${specifier}`);
    return true;
  };

  const globalMemberUsage = (object: ESTree.Node, property: string) =>
    globalMembers.find(
      (member) =>
        member.memberName === property &&
        isGlobalObjectReference(object, context.sourceCode, member.globalObject),
    );

  const effectReference = (node: ESTree.Node) => {
    const usage = effectModules
      .map((effectModule) => effectModuleReference(node, context.sourceCode, effectModule))
      .find((candidate) => isBannedEffectUsage(candidate));
    if (usage !== undefined) {
      report(node, usage);
    }
    return usage !== undefined;
  };

  const checkSource = (
    source: ESTree.StringLiteral,
    names: readonly { readonly node: ESTree.Node; readonly name: string | undefined }[],
  ) => {
    if (
      isBannedModule(
        source.value,
        names.map(({ name }) => name),
      )
    ) {
      report(source, source.value);
      return;
    }
    for (const { node, name } of names) {
      const reportedImport = name !== undefined && reportImport(node, source.value, name);
      if (!reportedImport) {
        reportDeclaredMember(node);
      }
    }
  };

  const importAndMemberVisitors = {
    ImportDeclaration: (node) => {
      const valueSpecifiers = node.specifiers.filter(
        (specifier) => specifier.type !== "ImportSpecifier" || specifier.importKind !== "type",
      );
      if (importsOnlyTypes(node, context.sourceCode)) {
        return;
      }
      checkSource(
        node.source,
        valueSpecifiers.map((specifier) => ({
          node: specifier,
          name: specifierImportedName(specifier),
        })),
      );
    },
    ImportExpression: (node) => {
      const source = staticKeyName(node.source);
      const loadsBannedModule = source !== undefined && isBannedModule(source, []);
      if (loadsBannedModule) {
        report(node.source, source);
      }
      const isLeftToTheModuleBan = source !== undefined && isBannedByANodeBuiltinRule(source);
      const reportsDynamicImport = bansDynamicImports && !isLeftToTheModuleBan;
      if (reportsDynamicImport) {
        report(node, "dynamic import()");
      }
    },
    Identifier: (node) => {
      effectReference(node);
    },
    MemberExpression: (node) => {
      if (effectReference(node)) {
        return;
      }
      if (!checksMemberNames) {
        reportDeclaredMember(node);
        return;
      }
      const property = memberNameOrConstantKey(node, context.sourceCode);
      if (property === undefined) {
        reportDeclaredMember(node);
        return;
      }
      const member = globalMemberUsage(node.object, property);
      if (member !== undefined) {
        report(node, `${member.globalObject}.${member.memberName}`);
        return;
      }
      const imported = bansImports ? importedExpression(node, context.sourceCode) : undefined;
      const reportedImport =
        imported !== undefined && reportImport(node, imported.module, dottedPath(imported.members));
      if (!reportedImport) {
        reportDeclaredMember(node);
      }
    },
    ObjectPattern: (node) => {
      if (!checksMemberNames) {
        for (const property of node.properties) {
          reportDeclaredMember(property);
        }
        return;
      }
      const declarator = node.parent;
      const isDestructuredInDeclaration =
        declarator.type === "VariableDeclarator" && declarator.id === node;
      const declaredFrom = isDestructuredInDeclaration ? declarator.init : null;
      const checksImportedMembers = bansImports && declaredFrom !== null;
      const imported = checksImportedMembers
        ? importedExpression(declaredFrom, context.sourceCode)
        : undefined;
      for (const property of node.properties) {
        const key = propertyKeyNameOrConstantKey(property, context.sourceCode);
        if (key === undefined) {
          reportDeclaredMember(property);
          continue;
        }
        const member = declaredFrom === null ? undefined : globalMemberUsage(declaredFrom, key);
        if (member !== undefined) {
          report(property, `${member.globalObject}.${member.memberName}`);
          continue;
        }
        const reportedImport =
          imported !== undefined &&
          reportImport(property, imported.module, dottedPath([...imported.members, key]));
        if (!reportedImport) {
          reportDeclaredMember(property);
        }
      }
    },
  } satisfies Visitor;
  return mergedVisitors([
    checksCreatedRequires ? createdRequireVisitors(context, createdRequires, report) : {},
    {
      ...(checksStaticImports
        ? { ImportDeclaration: importAndMemberVisitors.ImportDeclaration }
        : {}),
      ...(checksDynamicImports
        ? { ImportExpression: importAndMemberVisitors.ImportExpression }
        : {}),
      ...(hasEffectMembers ? { Identifier: importAndMemberVisitors.Identifier } : {}),
      ...(checksMembers ? { MemberExpression: importAndMemberVisitors.MemberExpression } : {}),
      ...(checksPatterns ? { ObjectPattern: importAndMemberVisitors.ObjectPattern } : {}),
    },
  ]);
};
