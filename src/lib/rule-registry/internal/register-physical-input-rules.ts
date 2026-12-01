import { Schema } from "effect";

import { joinedWithAnd, listedViolations } from "../../../shared/format-reported-failures.ts";
import { SourceFileUnparsable } from "../../../shared/project-input-errors.ts";
import { describePluginRule } from "./describe-check-plugin-rules.ts";

const FIELDS_OUTSIDE_THE_CODE: ReadonlySet<string> = new Set([
  "start",
  "end",
  "range",
  "loc",
  "parent",
]);

const OPTIONS_THAT_SKIP_FILES = Schema.Struct({
  checkJs: Schema.optionalKey(Schema.Boolean),
  skipLibCheck: Schema.optionalKey(Schema.Boolean),
});

class DuplicateFunction extends Schema.TaggedError<DuplicateFunction>()("DuplicateFunction", {
  location: Schema.String,
  functionName: Schema.String,
  copies: Schema.Array(Schema.String),
}) {
  public override get message() {
    const copies = this.copies.length === 1 ? "an exact copy" : "exact copies";
    return `${this.functionName} has ${copies} in ${joinedWithAnd(this.copies)}`;
  }
}

class DuplicateFunctions extends Schema.TaggedError<DuplicateFunctions>()("DuplicateFunctions", {
  violations: Schema.Array(DuplicateFunction),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class SourceFileUnreadable extends Schema.TaggedError<SourceFileUnreadable>()(
  "SourceFileUnreadable",
  {
    file: Schema.String,
    reason: Schema.String,
  },
) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `could not be read: ${this.reason}`;
  }
}

class DisableDirective extends Schema.TaggedError<DisableDirective>()("DisableDirective", {
  file: Schema.String,
  line: Schema.Int,
  directive: Schema.String,
}) {
  public get location() {
    return `${this.file}:${this.line}`;
  }
  public override get message() {
    return `has disable directive ${this.directive}`;
  }
}

class DirectiveScanViolations extends Schema.TaggedError<DirectiveScanViolations>()(
  "DirectiveScanViolations",
  {
    violations: Schema.Array(
      Schema.Union([DisableDirective, SourceFileUnparsable, SourceFileUnreadable]),
    ),
  },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const compilingConfigFiles = (configFiles: readonly string[]) =>
  `${joinedWithAnd(configFiles)} ${configFiles.length === 1 ? "compiles" : "compile"}`;

class LintedFileOutsideTypeScriptProgram extends Schema.TaggedError<LintedFileOutsideTypeScriptProgram>()(
  "LintedFileOutsideTypeScriptProgram",
  { location: Schema.String, projectFile: Schema.String },
) {
  public override get message() {
    return `must be type-checked, but no program of ${this.projectFile} compiles it`;
  }
}

class LintedJavaScriptFileNotTypeChecked extends Schema.TaggedError<LintedJavaScriptFileNotTypeChecked>()(
  "LintedJavaScriptFileNotTypeChecked",
  { location: Schema.String, configFiles: Schema.Array(Schema.String) },
) {
  public override get message() {
    return `must be type-checked, but ${compilingConfigFiles(this.configFiles)} it without checking JavaScript`;
  }
}

class LintedDeclarationFileNotTypeChecked extends Schema.TaggedError<LintedDeclarationFileNotTypeChecked>()(
  "LintedDeclarationFileNotTypeChecked",
  { location: Schema.String, configFiles: Schema.Array(Schema.String) },
) {
  public override get message() {
    return `must be type-checked, but ${compilingConfigFiles(this.configFiles)} it without checking declaration files`;
  }
}

class LintedFilesNotTypeChecked extends Schema.TaggedError<LintedFilesNotTypeChecked>()(
  "LintedFilesNotTypeChecked",
  {
    violations: Schema.Array(
      Schema.Union([
        LintedFileOutsideTypeScriptProgram,
        LintedJavaScriptFileNotTypeChecked,
        LintedDeclarationFileNotTypeChecked,
      ]),
    ),
  },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const isTypeChecked = (
  isDeclarationFile: boolean,
  isJavaScript: boolean,
  options: typeof OPTIONS_THAT_SKIP_FILES.Type,
) =>
  isDeclarationFile ? options.skipLibCheck !== true : !isJavaScript || options.checkJs === true;

const violationFor = (
  file: string,
  shownPathOf: (configFile: string) => string,
  projectFile: string,
  compilingProjects: readonly {
    readonly configFile: string;
    readonly isDeclarationFile: boolean;
  }[],
) => {
  const [firstProject] = compilingProjects;
  if (firstProject === undefined) {
    return new LintedFileOutsideTypeScriptProgram({
      location: file,
      projectFile: shownPathOf(projectFile),
    });
  }
  const configFiles = compilingProjects.map(({ configFile }) => shownPathOf(configFile));
  return firstProject.isDeclarationFile
    ? new LintedDeclarationFileNotTypeChecked({ location: file, configFiles })
    : new LintedJavaScriptFileNotTypeChecked({ location: file, configFiles });
};

export const PHYSICAL_INPUT_RULES = {
  editsDuringCheck: describePluginRule("no-edits-during-check", {
    meta: {
      type: "problem",
      messages: {
        edited:
          "this file changed after TypeScript read it, so Check left out its typed lint findings",
      },
    },
  }),
  duplicateFunctions: {
    check: "duplicate-functions",
    fieldsOutsideTheCode: FIELDS_OUTSIDE_THE_CODE,
    intrinsicJsxTag: /^[a-z]|-/u,
    DuplicateFunction,
    DuplicateFunctions,
  },
  directiveScan: {
    check: "directives",
    leadingSlashes: /^\/+/u,
    DisableDirective,
    SourceFileUnreadable,
    DirectiveScanViolations,
  },
  typeCoverage: {
    check: "linted-files-type-checked",
    options: OPTIONS_THAT_SKIP_FILES,
    isTypeChecked,
    violationFor,
    LintedFileOutsideTypeScriptProgram,
    LintedJavaScriptFileNotTypeChecked,
    LintedDeclarationFileNotTypeChecked,
    LintedFilesNotTypeChecked,
  },
} as const;
