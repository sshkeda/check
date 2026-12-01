import { parseSync, Visitor } from "oxc-parser";
import type {
  ArrowFunctionExpression,
  Class,
  Expression,
  Function as FunctionNode,
  JSXElementName,
  Node,
} from "oxc-parser";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  bindingNamesOf,
  bindingSelectionsOf,
  lexicalNamesDeclaredBy,
  varNamesIn,
  moduleDeclarationOf,
  importedBindingsIn,
  exportedNamesIn,
  definedModuleValues,
  anonymousDefaultExportsIn,
  DEFAULT_EXPORT,
  isRelativeRequest,
  starRequestsIn,
  valueRequestsIn,
} from "./find-function-bindings.ts";

export const MODULE_SCOPE = 0;
export const LOCAL = "local";
export const IMPORTED = "imported";
const IMPLICIT_ARGUMENTS = "arguments";
const OWN_THIS = "this";
const PATTERN_SELECTION = "pattern selection";
const { intrinsicJsxTag: INTRINSIC_TAG } = RULE_REGISTRY.duplicateFunctions;

const withoutParentheses = (expression: Expression): Expression =>
  expression.type === "ParenthesizedExpression"
    ? withoutParentheses(expression.expression)
    : expression;

const isFunctionAssignedTo = (assigned: Expression | null) => {
  const unwrapped = assigned === null ? undefined : withoutParentheses(assigned);
  return unwrapped?.type === "ArrowFunctionExpression" || unwrapped?.type === "FunctionExpression";
};

const componentRootOf = (name: JSXElementName): string | undefined => {
  if (name.type === "JSXMemberExpression") {
    return name.object.type === "JSXIdentifier" ? name.object.name : componentRootOf(name.object);
  }
  if (name.type === "JSXNamespacedName") {
    return undefined;
  }
  return INTRINSIC_TAG.test(name.name) ? undefined : name.name;
};

export const namedFunctionsIn = (path: string, text: string) => {
  const { program } = parseSync(path, text, { astType: "ts" });
  const importedBindings = importedBindingsIn(program);
  const moduleDeclarations = program.body.map((statement) => moduleDeclarationOf(statement));
  const moduleDefinitions = new Map([
    ...definedModuleValues(moduleDeclarations),
    ...anonymousDefaultExportsIn(program),
  ]);
  const named: {
    name: string;
    start: number;
    end: number;
    code: Node;
    captures: readonly (readonly (number | string)[])[];
  }[] = [];
  const scopes: { names: ReadonlySet<string>; isInAFunction: boolean; id: number }[] = [];
  const open: {
    name: string;
    code: Node;
    depth: number;
    isAFunction: boolean;
    readsAnEnclosingLocal: boolean;
    captures: Map<string, readonly (number | string)[]>;
    reads: { key: string; capture: readonly (number | string)[]; at: number }[];
  }[] = [];
  const definitions = new Map<
    string,
    { code: Node | readonly unknown[]; captures: readonly (readonly (number | string)[])[] }
  >();
  const patternDeclarators = new Map<Node, ReturnType<typeof bindingSelectionsOf>>();
  const bindingIdentifiers = new Set<Node>();
  const scopeCount = { entered: 0 };
  const typePositions: Node[] = [];
  const propertyNames = new Set<Node>();
  const memberNamesRead = new Map<Node, string>();
  const caseScopes = new Map<Node, readonly string[]>();
  const hoistedVarsOfBody = new Map<Node, readonly string[]>();
  const enterScope = (names: readonly string[], isAFunction = false) => {
    scopes.push({
      names: new Set(names),
      isInAFunction: isAFunction || scopes.at(-1)?.isInAFunction === true,
      id: scopeCount.entered,
    });
    scopeCount.entered += 1;
  };
  const leaveScope = () => {
    scopes.pop();
  };
  const recordCapture = (
    candidate: (typeof open)[number],
    key: string,
    captured: readonly (number | string)[],
    at: number,
  ) => {
    candidate.captures.set(key, captured);
    candidate.reads.push({ key, capture: captured, at });
  };
  const read = (name: string, at: number, member?: string) => {
    if (typePositions.length > 0) {
      return;
    }
    const owner = scopes.findLastIndex(({ names }) => names.has(name));
    const scope = scopes[owner];
    if (scope === undefined) {
      return;
    }
    for (const candidate of open) {
      const isCapturedByCandidate = owner < candidate.depth && name !== candidate.name;
      if (isCapturedByCandidate) {
        if (scope.isInAFunction) {
          candidate.readsAnEnclosingLocal = true;
        } else {
          const imported = owner === MODULE_SCOPE ? importedBindings.get(name) : undefined;
          const [request, importedName] = imported ?? [];
          const readsANamespaceMember = imported?.length === 1 && member !== undefined;
          const readsAMemberOfAPackageImport =
            importedName !== undefined &&
            member !== undefined &&
            request !== undefined &&
            !isRelativeRequest(request);
          const readsAMember = readsANamespaceMember || readsAMemberOfAPackageImport;
          if (readsAMember) {
            recordCapture(
              candidate,
              `${name}.${member}`,
              [IMPORTED, path, ...(imported ?? []), member],
              at,
            );
          } else {
            recordCapture(
              candidate,
              name,
              imported === undefined
                ? [LOCAL, path, scope.id, name]
                : [IMPORTED, path, ...imported],
              at,
            );
          }
        }
      }
    }
  };
  const openFunction = (name: string, code: Node, isAFunction = true) => {
    open.push({
      name,
      code,
      depth: scopes.length,
      isAFunction,
      readsAnEnclosingLocal: false,
      captures: new Map(),
      reads: [],
    });
  };
  const closeFunction = (code: Node) => {
    const candidate = open.at(-1);
    if (candidate?.code !== code) {
      return;
    }
    open.pop();
    const captures = [...candidate.captures.values()];
    const selections = patternDeclarators.get(code);
    const value = moduleDefinitions.get(code);
    const isAPatternDefinition = selections !== undefined && value !== undefined;
    if (isAPatternDefinition) {
      for (const selection of selections) {
        const isReadFor = (at: number) =>
          [value, ...selection.readsIn].some((node) => node.start <= at && at < node.end);
        const readsOfSelection = candidate.reads.filter(({ at }) => isReadFor(at));
        definitions.set(selection.name, {
          code: [PATTERN_SELECTION, selection.steps, value],
          captures: [...new Map(readsOfSelection.map((seen) => [seen.key, seen.capture])).values()],
        });
      }
      return;
    }
    const definedCode = value;
    if (definedCode !== undefined) {
      definitions.set(candidate.name, { code: definedCode, captures });
    }
    const isACopyCandidate = candidate.isAFunction && !candidate.readsAnEnclosingLocal;
    if (isACopyCandidate) {
      named.push({
        name: candidate.name,
        start: code.start,
        end: code.end,
        code,
        captures,
      });
    }
  };
  const enterFunction = (node: ArrowFunctionExpression | FunctionNode) => {
    const { id } = node;
    const isANamedExpression = node.type === "FunctionExpression" && id !== null;
    const ownName = isANamedExpression ? [id.name] : [];
    const implicitBindings =
      node.type === "ArrowFunctionExpression" ? [] : [IMPLICIT_ARGUMENTS, OWN_THIS];
    if (node.body?.type === "BlockStatement") {
      hoistedVarsOfBody.set(
        node.body,
        node.body.body.flatMap((statement) => varNamesIn(statement)),
      );
    }
    enterScope(
      [
        ...ownName,
        ...implicitBindings,
        ...node.params.flatMap((parameter) => bindingNamesOf(parameter)),
      ],
      true,
    );
  };
  const enterClass = (node: Class) => {
    enterScope(node.id === null ? [] : [node.id.name]);
  };
  const enterTypePosition = (node: Node) => {
    typePositions.push(node);
  };
  const leaveTypePosition = () => {
    typePositions.pop();
  };
  const ignoreKey = (node: { computed: boolean; key: Node }) => {
    if (!node.computed) {
      propertyNames.add(node.key);
    }
  };
  enterScope([
    ...importedBindings.keys(),
    ...moduleDeclarations.flatMap((statement) => lexicalNamesDeclaredBy(statement)),
    ...moduleDeclarations.flatMap((statement) => varNamesIn(statement)),
  ]);
  new Visitor({
    FunctionDeclaration(node) {
      const { id: declared, body } = node;
      const isNamedWithBody = declared !== null && body !== null;
      if (isNamedWithBody) {
        openFunction(declared.name, node);
      }
      enterFunction(node);
    },
    "FunctionDeclaration:exit"(node) {
      leaveScope();
      closeFunction(node);
    },
    FunctionExpression: enterFunction,
    "FunctionExpression:exit": leaveScope,
    ArrowFunctionExpression: enterFunction,
    "ArrowFunctionExpression:exit": leaveScope,
    VariableDeclarator(node) {
      const declared = node.id;
      if (declared.type !== "Identifier") {
        if (moduleDefinitions.has(node)) {
          const selections = bindingSelectionsOf(declared);
          patternDeclarators.set(node, selections);
          for (const { identifier } of selections) {
            bindingIdentifiers.add(identifier);
          }
          openFunction(PATTERN_SELECTION, node, false);
        }
        return;
      }
      const isAFunction = isFunctionAssignedTo(node.init);
      const isTracked = isAFunction || moduleDefinitions.has(node);
      if (isTracked) {
        openFunction(declared.name, node, isAFunction);
      }
    },
    "VariableDeclarator:exit": closeFunction,
    ExportDefaultDeclaration(node) {
      if (moduleDefinitions.has(node)) {
        openFunction(DEFAULT_EXPORT, node, false);
      }
    },
    "ExportDefaultDeclaration:exit": closeFunction,
    ClassDeclaration(node) {
      const { id } = node;
      const isAModuleDefinition = moduleDefinitions.has(node) && id !== null;
      if (isAModuleDefinition) {
        openFunction(id.name, node, false);
      }
    },
    "ClassDeclaration:exit": closeFunction,
    ClassExpression: enterClass,
    "ClassExpression:exit": leaveScope,
    BlockStatement(node) {
      enterScope([
        ...node.body.flatMap((statement) => lexicalNamesDeclaredBy(statement)),
        ...(hoistedVarsOfBody.get(node) ?? []),
      ]);
    },
    "BlockStatement:exit": leaveScope,
    StaticBlock(node) {
      enterScope([
        ...node.body.flatMap((statement) => lexicalNamesDeclaredBy(statement)),
        ...node.body.flatMap((statement) => varNamesIn(statement)),
      ]);
    },
    "StaticBlock:exit": leaveScope,
    SwitchStatement(node) {
      const [firstCase] = node.cases;
      if (firstCase !== undefined) {
        caseScopes.set(
          firstCase,
          node.cases.flatMap(({ consequent }) =>
            consequent.flatMap((statement) => lexicalNamesDeclaredBy(statement)),
          ),
        );
      }
    },
    SwitchCase(node) {
      const names = caseScopes.get(node);
      if (names !== undefined) {
        enterScope(names);
      }
    },
    "SwitchStatement:exit"(node) {
      if (node.cases.length > 0) {
        leaveScope();
      }
    },
    ForStatement(node) {
      enterScope(lexicalNamesDeclaredBy(node.init));
    },
    "ForStatement:exit": leaveScope,
    ForInStatement(node) {
      enterScope(node.left.type === "VariableDeclaration" ? lexicalNamesDeclaredBy(node.left) : []);
    },
    "ForInStatement:exit": leaveScope,
    ForOfStatement(node) {
      enterScope(node.left.type === "VariableDeclaration" ? lexicalNamesDeclaredBy(node.left) : []);
    },
    "ForOfStatement:exit": leaveScope,
    CatchClause(node) {
      enterScope(bindingNamesOf(node.param));
    },
    "CatchClause:exit": leaveScope,
    TSEnumBody(node) {
      enterScope(
        node.members.flatMap(({ id }) => {
          if (id.type === "Identifier") {
            return [id.name];
          }
          return id.type === "Literal" ? [id.value] : [];
        }),
      );
    },
    "TSEnumBody:exit": leaveScope,
    TSEnumMember(node) {
      propertyNames.add(node.id);
    },
    MemberExpression(node) {
      if (!node.computed) {
        propertyNames.add(node.property);
      }
      const readsANamedMember =
        !node.computed && node.object.type === "Identifier" && node.property.type === "Identifier";
      if (readsANamedMember) {
        memberNamesRead.set(node.object, node.property.name);
      }
    },
    Property: ignoreKey,
    MethodDefinition: ignoreKey,
    PropertyDefinition: ignoreKey,
    AccessorProperty: ignoreKey,
    TSAbstractAccessorProperty: ignoreKey,
    TSAbstractMethodDefinition: ignoreKey,
    TSAbstractPropertyDefinition: ignoreKey,
    TSPropertySignature: ignoreKey,
    TSMethodSignature: ignoreKey,
    MetaProperty(node) {
      propertyNames.add(node.meta);
      propertyNames.add(node.property);
    },
    LabeledStatement(node) {
      propertyNames.add(node.label);
    },
    BreakStatement(node) {
      if (node.label !== null) {
        propertyNames.add(node.label);
      }
    },
    ContinueStatement(node) {
      if (node.label !== null) {
        propertyNames.add(node.label);
      }
    },
    TSTypeAnnotation: enterTypePosition,
    "TSTypeAnnotation:exit": leaveTypePosition,
    TSTypeAliasDeclaration: enterTypePosition,
    "TSTypeAliasDeclaration:exit": leaveTypePosition,
    TSInterfaceDeclaration: enterTypePosition,
    "TSInterfaceDeclaration:exit": leaveTypePosition,
    TSTypeParameterDeclaration: enterTypePosition,
    "TSTypeParameterDeclaration:exit": leaveTypePosition,
    TSTypeParameterInstantiation: enterTypePosition,
    "TSTypeParameterInstantiation:exit": leaveTypePosition,
    TSTypeReference: enterTypePosition,
    "TSTypeReference:exit": leaveTypePosition,
    TSTypeQuery: enterTypePosition,
    "TSTypeQuery:exit": leaveTypePosition,
    TSClassImplements: enterTypePosition,
    "TSClassImplements:exit": leaveTypePosition,
    TSFunctionType: enterTypePosition,
    "TSFunctionType:exit": leaveTypePosition,
    TSConstructorType: enterTypePosition,
    "TSConstructorType:exit": leaveTypePosition,
    TSMappedType: enterTypePosition,
    "TSMappedType:exit": leaveTypePosition,
    TSIndexSignature: enterTypePosition,
    "TSIndexSignature:exit": leaveTypePosition,
    TSTypePredicate: enterTypePosition,
    "TSTypePredicate:exit": leaveTypePosition,
    TSImportType: enterTypePosition,
    "TSImportType:exit": leaveTypePosition,
    TSCallSignatureDeclaration: enterTypePosition,
    "TSCallSignatureDeclaration:exit": leaveTypePosition,
    TSConstructSignatureDeclaration: enterTypePosition,
    "TSConstructSignatureDeclaration:exit": leaveTypePosition,
    TSArrayType: enterTypePosition,
    "TSArrayType:exit": leaveTypePosition,
    TSConditionalType: enterTypePosition,
    "TSConditionalType:exit": leaveTypePosition,
    TSDeclareFunction: enterTypePosition,
    "TSDeclareFunction:exit": leaveTypePosition,
    TSEmptyBodyFunctionExpression: enterTypePosition,
    "TSEmptyBodyFunctionExpression:exit": leaveTypePosition,
    TSIndexedAccessType: enterTypePosition,
    "TSIndexedAccessType:exit": leaveTypePosition,
    TSInferType: enterTypePosition,
    "TSInferType:exit": leaveTypePosition,
    TSInterfaceHeritage: enterTypePosition,
    "TSInterfaceHeritage:exit": leaveTypePosition,
    TSIntersectionType: enterTypePosition,
    "TSIntersectionType:exit": leaveTypePosition,
    TSLiteralType: enterTypePosition,
    "TSLiteralType:exit": leaveTypePosition,
    TSNamedTupleMember: enterTypePosition,
    "TSNamedTupleMember:exit": leaveTypePosition,
    TSOptionalType: enterTypePosition,
    "TSOptionalType:exit": leaveTypePosition,
    TSParenthesizedType: enterTypePosition,
    "TSParenthesizedType:exit": leaveTypePosition,
    TSRestType: enterTypePosition,
    "TSRestType:exit": leaveTypePosition,
    TSTemplateLiteralType: enterTypePosition,
    "TSTemplateLiteralType:exit": leaveTypePosition,
    TSThisType: enterTypePosition,
    "TSThisType:exit": leaveTypePosition,
    TSTupleType: enterTypePosition,
    "TSTupleType:exit": leaveTypePosition,
    TSTypeLiteral: enterTypePosition,
    "TSTypeLiteral:exit": leaveTypePosition,
    TSTypeOperator: enterTypePosition,
    "TSTypeOperator:exit": leaveTypePosition,
    TSTypeParameter: enterTypePosition,
    "TSTypeParameter:exit": leaveTypePosition,
    TSUnionType: enterTypePosition,
    "TSUnionType:exit": leaveTypePosition,
    JSXOpeningElement(node) {
      const component = componentRootOf(node.name);
      if (component !== undefined) {
        read(component, node.start);
      }
    },
    ThisExpression(node) {
      read(OWN_THIS, node.start);
    },
    Identifier(node) {
      const isRead = !propertyNames.has(node) && !bindingIdentifiers.has(node);
      if (isRead) {
        read(node.name, node.start, memberNamesRead.get(node));
      }
    },
  }).visit(program);
  const exports = new Map(
    [...exportedNamesIn(program)].map(
      ([exported, target]): readonly [string, readonly (number | string)[]] => {
        if ("request" in target) {
          return [exported, [IMPORTED, path, ...target.request]];
        }
        const imported = importedBindings.get(target.local);
        const capture =
          imported === undefined
            ? [LOCAL, path, MODULE_SCOPE, target.local]
            : [IMPORTED, path, ...imported];
        return [exported, capture];
      },
    ),
  );
  return {
    functions: named.toSorted((first, second) => first.start - second.start),
    definitions,
    exports,
    stars: starRequestsIn(program),
    requests: valueRequestsIn(program),
  };
};
