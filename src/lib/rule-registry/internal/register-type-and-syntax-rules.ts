import { describePluginRule } from "./describe-check-plugin-rules.ts";

const DECLARATION_FILE = /\.d(?:\.[^./]+)?\.[cm]?ts$/u;

const CLASS_MEMBERS: ReadonlySet<string> = new Set(["MethodDefinition", "PropertyDefinition"]);

const GROUPS = [
  ["TSArrayType", "TSIndexedAccessType", "TSInferType", "TSTypeReference", "TSQualifiedName"],
  [
    "TSAnyKeyword",
    "TSBigIntKeyword",
    "TSBooleanKeyword",
    "TSNeverKeyword",
    "TSNumberKeyword",
    "TSObjectKeyword",
    "TSStringKeyword",
    "TSSymbolKeyword",
    "TSThisType",
    "TSUnknownKeyword",
    "TSIntrinsicKeyword",
  ],
  ["TSTypeOperator", "TSTypeQuery"],
  ["TSLiteralType", "TSTemplateLiteralType"],
  ["TSConstructorType", "TSFunctionType"],
  ["TSImportType"],
  ["TSConditionalType"],
  ["TSMappedType", "TSTypeLiteral"],
  ["TSTupleType"],
  ["TSIntersectionType"],
  ["TSUnionType"],
  ["TSNullKeyword", "TSUndefinedKeyword", "TSVoidKeyword"],
] as const;

const NO_TYPE_ORDER_OPTIONS: never[] = [];

const CONSTANT_CASE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/u;

const MUTABLE_COLLECTION_TYPES = new Set(["Array", "Record"]);

const JOINING_OPERATORS: ReadonlySet<string> = new Set(["&&", "||"]);

const FUNCTION_TYPES: ReadonlySet<string> = new Set([
  "ArrowFunctionExpression",
  "FunctionDeclaration",
  "FunctionExpression",
]);

const EFFECT_MODULES_THAT_RUN_CALLBACKS = [
  "Effect",
  "Stream",
  "Layer",
  "Schedule",
  "Sink",
  "Channel",
] as const;

const STATEMENT_LIST_PARENTS: ReadonlySet<string> = new Set([
  "BlockStatement",
  "Program",
  "StaticBlock",
  "SwitchCase",
]);

const BLOCK_SCOPED_DECLARATIONS: ReadonlySet<string> = new Set([
  "ClassDeclaration",
  "FunctionDeclaration",
]);

const FUNCTION_SCOPED_VARIABLE_KIND = "var";

const TRANSPARENT_WRAPPERS: ReadonlySet<string> = new Set([
  "ChainExpression",
  "TSAsExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSInstantiationExpression",
  "TSTypeAssertion",
]);

export const SYNTAX_RULES = {
  declaredValues: describePluginRule("no-declared-values", {
    meta: {
      type: "problem",
      messages: {
        declaredValue: "{{name}} is declared without an implementation",
      },
    },
    patterns: { DECLARATION_FILE },
  }),
  typeDeclarations: describePluginRule("no-type-declarations", {
    meta: {
      type: "suggestion",
      messages: {
        typeAlias: "type {{name}} is declared",
        interface: "interface {{name}} is declared",
        enum: "enum {{name}} is declared",
        namespace: "{{keyword}} {{name}} is declared",
        ambient: "declare {{name}} is declared",
      },
    },
  }),
  overloads: describePluginRule("no-overloads", {
    dualBinding: { module: "Function", member: "dual" },
    meta: {
      type: "suggestion",
      messages: {
        overload: "{{name}} is overloaded",
      },
    },
  }),
  unknownBoundaries: describePluginRule("no-unknown-boundaries", {
    meta: {
      type: "problem",
      messages: {
        parameter: "parameter {{name}} is typed unknown",
        returnType: "{{name}} returns unknown",
      },
    },
    patterns: { CLASS_MEMBERS },
    contextualUnknown: { module: "Effect", operation: "tryPromise", property: "catch" },
    schemaDecoderPrefix: "decodeUnknown",
    schemaPredicate: "is",
  }),
  typeConstituents: describePluginRule("no-unsorted-type-constituents", {
    meta: {
      type: "suggestion",
      schema: NO_TYPE_ORDER_OPTIONS,
      messages: {
        notSorted: "{{type}} type constituents must be sorted",
        notSortedNamed: "{{type}} type {{name}} constituents must be sorted",
      },
    },
    patterns: { GROUPS },
  }),
  literalConstants: describePluginRule("no-loose-literal-constants", {
    meta: {
      type: "suggestion",
      messages: {
        constant: "const {{name}} {{violations}}",
      },
    },
    patterns: { CONSTANT_CASE, MUTABLE_COLLECTION_TYPES },
  }),
  compoundConditions: describePluginRule("no-unnamed-compound-conditions", {
    meta: {
      type: "suggestion",
      messages: {
        unnamed: "{{test}} condition joins checks with {{operator}} without a name",
      },
    },
    patterns: { JOINING_OPERATORS },
  }),
  letBindings: describePluginRule("no-let", {
    meta: {
      type: "suggestion",
      messages: {
        reassignable: "let declares {{names}}, which can be reassigned",
      },
    },
  }),
  mutableRef: describePluginRule("no-mutable-ref", {
    meta: {
      type: "suggestion",
      messages: {
        boxedVariable: "{{usage}} keeps a reassignable value in a synchronous box",
      },
    },
    module: "MutableRef",
  }),
  loneBlocks: describePluginRule("no-lone-blocks", {
    meta: {
      type: "suggestion",
      messages: {
        redundant:
          "block declares no let, const, using, class or function, so its braces scope nothing",
      },
    },
    patterns: { STATEMENT_LIST_PARENTS, BLOCK_SCOPED_DECLARATIONS, FUNCTION_SCOPED_VARIABLE_KIND },
  }),
  loops: describePluginRule("no-while", {
    meta: {
      type: "suggestion",
      messages: {
        conditionLoop: "{{loop}} loops on a condition or counter that outside state must change",
      },
    },
  }),
  sharedHolders: describePluginRule("no-shared-holders", {
    meta: {
      type: "problem",
      messages: {
        captured:
          "{{name}} is written inside a function passed to {{operation}}, which can run it concurrently or later",
      },
    },
    patterns: {
      FUNCTION_TYPES,
      EFFECT_MODULES_THAT_RUN_CALLBACKS,
      TRANSPARENT_WRAPPERS,
    },
  }),
} as const;
