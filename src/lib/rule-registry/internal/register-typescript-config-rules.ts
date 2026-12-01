import { Record, Schema } from "effect";

import { listedViolations } from "../../../shared/format-reported-failures.ts";

const ROOT_EMIT_OPTION = "noEmit";
const REFERENCE_EMIT_OPTION = "emitDeclarationOnly";

const PROJECT_REFERENCES = Schema.Struct({
  references: Schema.optionalKey(Schema.Array(Schema.Struct({ path: Schema.String }))),
});

class TypeScriptProjectFileMissing extends Schema.TaggedError<TypeScriptProjectFileMissing>()(
  "TypeScriptProjectFileMissing",
  { projectFile: Schema.String },
) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return `does not exist`;
  }
}

const STRICT_OPTIONS = [
  "strict",
  "noImplicitAny",
  "noImplicitThis",
  "strictBindCallApply",
  "strictBuiltinIteratorReturn",
  "strictFunctionTypes",
  "strictNullChecks",
  "strictPropertyInitialization",
  "useUnknownInCatchVariables",
] as const;

const REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT = {
  noUncheckedIndexedAccess: true,
  exactOptionalPropertyTypes: true,
  allowImportingTsExtensions: true,
  noImplicitReturns: true,
  noUnusedLocals: true,
  noUnusedParameters: true,
  noPropertyAccessFromIndexSignature: true,
  noImplicitOverride: true,
  noFallthroughCasesInSwitch: true,
  allowUnreachableCode: false,
  allowUnusedLabels: false,
  noCheck: false,
} as const;

const BUILD_OUTPUT_OPTIONS = [
  "outDir",
  "declaration",
  "declarationDir",
  REFERENCE_EMIT_OPTION,
] as const;

const OPTIONS_TSC_LEAVES_UNSET: ReadonlySet<string> = new Set([
  "allowUnreachableCode",
  "allowUnusedLabels",
]);

class LooseCompilerOption extends Schema.TaggedError<LooseCompilerOption>()("LooseCompilerOption", {
  projectFile: Schema.String,
  option: Schema.Literals([
    ...STRICT_OPTIONS,
    ...Record.keys(REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT),
    ROOT_EMIT_OPTION,
    REFERENCE_EMIT_OPTION,
  ]),
  resolvedValue: Schema.optionalKey(Schema.Boolean),
}) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return this.resolvedValue === undefined
      ? `${this.option} is unset`
      : `${this.option} resolves to ${this.resolvedValue}`;
  }
}

class BuildOutputCompilerOption extends Schema.TaggedError<BuildOutputCompilerOption>()(
  "BuildOutputCompilerOption",
  { projectFile: Schema.String, option: Schema.Literals(BUILD_OUTPUT_OPTIONS) },
) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return `${this.option} configures build output. Check requires the root TypeScript project to be configured for type checking only.`;
  }
}

class ProjectReferencesUndecodable extends Schema.TaggedError<ProjectReferencesUndecodable>()(
  "ProjectReferencesUndecodable",
  { projectFile: Schema.String, reason: Schema.String },
) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return `references do not decode: ${this.reason}`;
  }
}

class AbsoluteProjectReference extends Schema.TaggedError<AbsoluteProjectReference>()(
  "AbsoluteProjectReference",
  { projectFile: Schema.String, reference: Schema.String },
) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return `references ${this.reference} by an absolute path`;
  }
}

class TypeScriptConfigUnparsable extends Schema.TaggedError<TypeScriptConfigUnparsable>()(
  "TypeScriptConfigUnparsable",
  { projectFile: Schema.String, reason: Schema.String },
) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return `does not parse as JSONC: ${this.reason}`;
  }
}

class TypeScriptConfigViolations extends Schema.TaggedError<TypeScriptConfigViolations>()(
  "TypeScriptConfigViolations",
  {
    violations: Schema.Array(
      Schema.Union([
        TypeScriptProjectFileMissing,
        TypeScriptConfigUnparsable,
        ProjectReferencesUndecodable,
        AbsoluteProjectReference,
        LooseCompilerOption,
        BuildOutputCompilerOption,
      ]),
    ),
  },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const optionViolationsOf = (
  options: Readonly<Record<string, Schema.Json>>,
  configFile: string,
  isReferenced: boolean,
) => {
  const emitOption = isReferenced ? REFERENCE_EMIT_OPTION : ROOT_EMIT_OPTION;
  const looseOptions = [
    ...STRICT_OPTIONS.map((option) => ({
      option,
      required: true,
      resolvedValue: options[option] ?? true,
    })),
    ...Record.toEntries(REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT).map(([option, required]) => ({
      option,
      required,
      resolvedValue:
        (option === "allowImportingTsExtensions" &&
          options["rewriteRelativeImportExtensions"] === true) ||
        (options[option] ?? (OPTIONS_TSC_LEAVES_UNSET.has(option) ? undefined : false)),
    })),
    { option: emitOption, required: true, resolvedValue: options[emitOption] } as const,
  ].flatMap(({ option, required, resolvedValue }) => {
    if (resolvedValue === undefined) {
      return [new LooseCompilerOption({ projectFile: configFile, option })];
    }
    const isLoose = typeof resolvedValue === "boolean" && resolvedValue !== required;
    return isLoose
      ? [new LooseCompilerOption({ projectFile: configFile, option, resolvedValue })]
      : [];
  });
  const buildOutputOptions = (isReferenced ? [] : BUILD_OUTPUT_OPTIONS)
    .filter((option) => options[option] !== undefined && options[option] !== false)
    .map((option) => new BuildOutputCompilerOption({ projectFile: configFile, option }));
  return [...looseOptions, ...buildOutputOptions];
};

export const TYPESCRIPT_CONFIG_RULES = {
  check: "typescript-config",
  strictOptions: STRICT_OPTIONS,
  requiredOptions: REQUIRED_VALUES_OF_OPTIONS_OFF_BY_DEFAULT,
  optionsTheCompilerLeavesUnset: OPTIONS_TSC_LEAVES_UNSET,
  references: PROJECT_REFERENCES,
  optionViolationsOf,
  TypeScriptProjectFileMissing,
  TypeScriptConfigUnparsable,
  ProjectReferencesUndecodable,
  AbsoluteProjectReference,
  LooseCompilerOption,
  BuildOutputCompilerOption,
  TypeScriptConfigViolations,
} as const;
