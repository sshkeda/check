import type {
  BindingPattern,
  Node,
  BindingProperty,
  BindingRestElement,
  Directive,
  ExportDefaultDeclarationKind,
  ForStatementInit,
  ModuleExportName,
  ParamPattern,
  Program,
  Statement,
} from "oxc-parser";

export const bindingNamesOf = (
  pattern: BindingPattern | BindingProperty | BindingRestElement | ParamPattern | null,
): readonly string[] => {
  if (pattern === null) {
    return [];
  }
  if (pattern.type === "Identifier") {
    return [pattern.name];
  }
  if (pattern.type === "ObjectPattern") {
    return pattern.properties.flatMap((property) => bindingNamesOf(property));
  }
  if (pattern.type === "ArrayPattern") {
    return pattern.elements.flatMap((element) => bindingNamesOf(element));
  }
  if (pattern.type === "AssignmentPattern") {
    return bindingNamesOf(pattern.left);
  }
  if (pattern.type === "RestElement") {
    return bindingNamesOf(pattern.argument);
  }
  if (pattern.type === "Property") {
    return bindingNamesOf(pattern.value);
  }
  return bindingNamesOf(pattern.parameter);
};

export const lexicalNamesDeclaredBy = (
  statement: Directive | ForStatementInit | Statement | null,
) => {
  const isLexicalDeclaration =
    statement?.type === "VariableDeclaration" && statement.kind !== "var";
  if (isLexicalDeclaration) {
    return statement.declarations.flatMap((declarator) => bindingNamesOf(declarator.id));
  }
  if (statement?.type === "FunctionDeclaration") {
    return statement.id === null ? [] : [statement.id.name];
  }
  if (statement?.type === "ClassDeclaration") {
    return statement.id === null ? [] : [statement.id.name];
  }
  return statement?.type === "TSEnumDeclaration" ? [statement.id.name] : [];
};

export const varNamesIn = (
  statement: Directive | ForStatementInit | Statement | null,
): readonly string[] => {
  if (statement === null) {
    return [];
  }
  if (statement.type === "VariableDeclaration") {
    return statement.kind === "var"
      ? statement.declarations.flatMap((declarator) => bindingNamesOf(declarator.id))
      : [];
  }
  if (statement.type === "BlockStatement") {
    return statement.body.flatMap((inner) => varNamesIn(inner));
  }
  if (statement.type === "IfStatement") {
    return [...varNamesIn(statement.consequent), ...varNamesIn(statement.alternate)];
  }
  if (statement.type === "ForStatement") {
    return [...varNamesIn(statement.init), ...varNamesIn(statement.body)];
  }
  const isForInOrOf = statement.type === "ForInStatement" || statement.type === "ForOfStatement";
  if (isForInOrOf) {
    const left = statement.left.type === "VariableDeclaration" ? varNamesIn(statement.left) : [];
    return [...left, ...varNamesIn(statement.body)];
  }
  const isLoopOrLabel =
    statement.type === "WhileStatement" ||
    statement.type === "DoWhileStatement" ||
    statement.type === "LabeledStatement";
  if (isLoopOrLabel) {
    return varNamesIn(statement.body);
  }
  if (statement.type === "TryStatement") {
    return [
      ...varNamesIn(statement.block),
      ...(statement.handler === null ? [] : varNamesIn(statement.handler.body)),
      ...varNamesIn(statement.finalizer),
    ];
  }
  return statement.type === "SwitchStatement"
    ? statement.cases.flatMap(({ consequent }) => consequent.flatMap((inner) => varNamesIn(inner)))
    : [];
};

export const moduleDeclarationOf = (statement: Program["body"][number]) => {
  if (statement.type === "ExportNamedDeclaration") {
    return statement.declaration;
  }
  if (statement.type === "ExportDefaultDeclaration") {
    const declaration = statement.declaration;
    const hasLocalName =
      declaration.type === "FunctionDeclaration" || declaration.type === "ClassDeclaration";
    return hasLocalName ? declaration : null;
  }
  return statement;
};

const CURRENT_DIRECTORY = ".";
const PARENT_DIRECTORY = "..";
const PACKAGE_REQUEST_PREFIX = "./";

export const isRelativeRequest = (source: string) =>
  source.startsWith(PACKAGE_REQUEST_PREFIX) || source.startsWith(`${PARENT_DIRECTORY}/`);

const withoutParentSteps = (
  segments: readonly string[],
  kept: readonly string[] = [],
): readonly string[] => {
  const [segment, ...rest] = segments;
  if (segment === undefined) {
    return kept;
  }
  const leavesTheLastSegment =
    segment === PARENT_DIRECTORY && kept.length > 0 && kept.at(-1) !== PARENT_DIRECTORY;
  return withoutParentSteps(rest, leavesTheLastSegment ? kept.slice(0, -1) : [...kept, segment]);
};

const requestFromPackageRoot = (importer: string, source: string) => {
  const joined = withoutParentSteps(
    [...importer.split("/").slice(0, -1), ...source.split("/")].filter(
      (segment) => segment !== "" && segment !== CURRENT_DIRECTORY,
    ),
  );
  const isOutsideThePackage = joined[0] === PARENT_DIRECTORY;
  return isOutsideThePackage ? joined.join("/") : `${PACKAGE_REQUEST_PREFIX}${joined.join("/")}`;
};

export const unresolvedRequestOf = (importer: string, source: string) =>
  isRelativeRequest(source) ? requestFromPackageRoot(importer, source) : source;

const moduleExportNameOf = (name: ModuleExportName) =>
  name.type === "Identifier" ? name.name : name.value;

export const DEFAULT_EXPORT = "default";

export const importedBindingsIn = (program: Program) =>
  new Map(
    program.body.flatMap((statement) => {
      const importsValues =
        statement.type === "ImportDeclaration" && statement.importKind !== "type";
      if (!importsValues) {
        return [];
      }
      const request = statement.source.value;
      return statement.specifiers.flatMap<readonly [string, readonly string[]]>((specifier) => {
        if (specifier.type === "ImportDefaultSpecifier") {
          return [[specifier.local.name, [request, DEFAULT_EXPORT]] as const];
        }
        if (specifier.type === "ImportNamespaceSpecifier") {
          return [[specifier.local.name, [request]] as const];
        }
        if (specifier.importKind === "type") {
          return [];
        }
        return [[specifier.local.name, [request, moduleExportNameOf(specifier.imported)]] as const];
      });
    }),
  );

const requestOfValueModule = (statement: Program["body"][number]) => {
  if (statement.type === "ImportDeclaration") {
    return statement.importKind === "type" ? [] : [statement.source.value];
  }
  const passesValuesOn =
    (statement.type === "ExportNamedDeclaration" || statement.type === "ExportAllDeclaration") &&
    statement.exportKind !== "type";
  const source = passesValuesOn ? statement.source : null;
  return source === null ? [] : [source.value];
};

export const valueRequestsIn = (program: Program) => [
  ...new Set(program.body.flatMap((statement) => requestOfValueModule(statement))),
];

export const starRequestsIn = (program: Program) =>
  program.body.flatMap((statement) => {
    const passesEveryValueOn =
      statement.type === "ExportAllDeclaration" &&
      statement.exported === null &&
      statement.exportKind !== "type";
    return passesEveryValueOn ? [statement.source.value] : [];
  });

const defaultExportedNameOf = (declaration: ExportDefaultDeclarationKind) => {
  const hasLocalName =
    declaration.type === "FunctionDeclaration" || declaration.type === "ClassDeclaration";
  if (hasLocalName) {
    return declaration.id?.name ?? DEFAULT_EXPORT;
  }
  return declaration.type === "Identifier" ? declaration.name : DEFAULT_EXPORT;
};

export const exportedNamesIn = (program: Program) =>
  new Map(
    program.body.flatMap(
      (
        statement,
      ): (readonly [
        string,
        { readonly local: string } | { readonly request: readonly string[] },
      ])[] => {
        if (statement.type === "ExportDefaultDeclaration") {
          return [[DEFAULT_EXPORT, { local: defaultExportedNameOf(statement.declaration) }]];
        }
        if (statement.type === "ExportAllDeclaration") {
          const { exported, exportKind, source } = statement;
          const passesANamespaceOn = exported !== null && exportKind !== "type";
          return passesANamespaceOn
            ? [[moduleExportNameOf(exported), { request: [source.value] }]]
            : [];
        }
        const exportsValues =
          statement.type === "ExportNamedDeclaration" && statement.exportKind !== "type";
        if (!exportsValues) {
          return [];
        }
        if (statement.declaration !== null) {
          return [
            ...lexicalNamesDeclaredBy(statement.declaration),
            ...varNamesIn(statement.declaration),
          ].map((name) => [name, { local: name }]);
        }
        const source = statement.source?.value;
        return statement.specifiers.flatMap(
          (
            specifier,
          ): (readonly [
            string,
            { readonly local: string } | { readonly request: readonly string[] },
          ])[] => {
            if (specifier.exportKind === "type") {
              return [];
            }
            const local = moduleExportNameOf(specifier.local);
            const target = source === undefined ? { local } : { request: [source, local] };
            return [[moduleExportNameOf(specifier.exported), target]];
          },
        );
      },
    ),
  );

const isAnonymousDefault = (declaration: ExportDefaultDeclarationKind) => {
  const isDeclaration =
    declaration.type === "FunctionDeclaration" || declaration.type === "ClassDeclaration";
  if (isDeclaration) {
    return declaration.id === null;
  }
  return declaration.type !== "Identifier" && declaration.type !== "TSInterfaceDeclaration";
};

export const anonymousDefaultExportsIn = (program: Program) =>
  program.body.flatMap((statement): (readonly [Node, Node])[] => {
    const isAnonymous =
      statement.type === "ExportDefaultDeclaration" && isAnonymousDefault(statement.declaration);
    return isAnonymous ? [[statement, statement.declaration]] : [];
  });

export const definedModuleValues = (
  moduleDeclarations: readonly ReturnType<typeof moduleDeclarationOf>[],
) => {
  const declaredNames = moduleDeclarations.flatMap((statement) => [
    ...lexicalNamesDeclaredBy(statement),
    ...varNamesIn(statement),
  ]);
  const isDeclaredOnce = (name: string) =>
    declaredNames.indexOf(name) === declaredNames.lastIndexOf(name);
  return new Map<Node, Node>(
    moduleDeclarations.flatMap((statement): (readonly [Node, Node])[] => {
      if (statement?.type === "FunctionDeclaration") {
        const isDefined =
          statement.id !== null && statement.body !== null && isDeclaredOnce(statement.id.name);
        return isDefined ? [[statement, statement]] : [];
      }
      if (statement?.type === "ClassDeclaration") {
        const isDefined = statement.id !== null && isDeclaredOnce(statement.id.name);
        return isDefined ? [[statement, statement]] : [];
      }
      const isConstOrLet =
        statement?.type === "VariableDeclaration" &&
        (statement.kind === "const" || statement.kind === "let");
      if (!isConstOrLet) {
        return [];
      }
      return statement.declarations.flatMap((declarator): (readonly [Node, Node])[] => {
        const { id, init: value } = declarator;
        if (value === null) {
          return [];
        }
        const isDefined = bindingNamesOf(id).every((name) => isDeclaredOnce(name));
        return isDefined ? [[declarator, value]] : [];
      });
    }),
  );
};

const KEY_STEP = "key";
const COMPUTED_KEY_STEP = "computed key";
const DEFAULT_STEP = "default";
const INDEX_STEP = "index";
const REST_OF_OBJECT_STEP = "rest without";
const REST_OF_ARRAY_STEP = "rest from";

const propertyKeyOf = ({ computed, key }: BindingProperty) => {
  if (computed) {
    return [COMPUTED_KEY_STEP, key] as const;
  }
  if (key.type === "Identifier") {
    return [KEY_STEP, key.name] as const;
  }
  if (key.type === "Literal") {
    return [KEY_STEP, String(key.value)] as const;
  }
  return [KEY_STEP, key] as const;
};

export const bindingSelectionsOf = (
  pattern: BindingPattern | BindingRestElement,
  steps: readonly (readonly unknown[])[] = [],
  readsIn: readonly Node[] = [],
): readonly {
  readonly identifier: Node;
  readonly name: string;
  readonly steps: readonly (readonly unknown[])[];
  readonly readsIn: readonly Node[];
}[] => {
  if (pattern.type === "Identifier") {
    return [{ identifier: pattern, name: pattern.name, steps, readsIn }];
  }
  if (pattern.type === "AssignmentPattern") {
    return bindingSelectionsOf(
      pattern.left,
      [...steps, [DEFAULT_STEP, pattern.right]],
      [...readsIn, pattern.right],
    );
  }
  if (pattern.type === "RestElement") {
    return bindingSelectionsOf(pattern.argument, steps, readsIn);
  }
  if (pattern.type === "ArrayPattern") {
    return pattern.elements.flatMap((element, index) => {
      if (element === null) {
        return [];
      }
      return element.type === "RestElement"
        ? bindingSelectionsOf(element, [...steps, [REST_OF_ARRAY_STEP, index]], readsIn)
        : bindingSelectionsOf(element, [...steps, [INDEX_STEP, index]], readsIn);
    });
  }
  const named = pattern.properties.flatMap((property) =>
    property.type === "RestElement" ? [] : [property],
  );
  const computedKeys = named.flatMap(({ computed, key }) => (computed ? [key] : []));
  return pattern.properties.flatMap((property) => {
    if (property.type === "RestElement") {
      const siblings = named.map((sibling) => propertyKeyOf(sibling));
      return bindingSelectionsOf(
        property,
        [...steps, [REST_OF_OBJECT_STEP, siblings]],
        [...readsIn, ...computedKeys],
      );
    }
    return bindingSelectionsOf(
      property.value,
      [...steps, propertyKeyOf(property)],
      property.computed ? [...readsIn, property.key] : readsIn,
    );
  });
};
