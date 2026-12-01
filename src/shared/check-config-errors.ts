import { Schema } from "effect";

import { CHECK_PACKAGE } from "./config-file-names.ts";
import { listedViolations } from "./format-reported-failures.ts";
import { MalformedGrant } from "./permission-grant-errors.ts";
import { ModuleRequestUnresolvable } from "./project-input-errors.ts";

export class ConfigFileMissing extends Schema.TaggedError<ConfigFileMissing>()(
  "ConfigFileMissing",
  { file: Schema.String },
) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `does not exist`;
  }
}

export class ConfigFileUnparsable extends Schema.TaggedError<ConfigFileUnparsable>()(
  "ConfigFileUnparsable",
  { file: Schema.String, reason: Schema.String },
) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `does not parse: ${this.reason}`;
  }
}

export class ConfigFileMissingDefaultExport extends Schema.TaggedError<ConfigFileMissingDefaultExport>()(
  "ConfigFileMissingDefaultExport",
  { file: Schema.String, defaultExport: Schema.String },
) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `has no export default ${this.defaultExport}`;
  }
}

export class ConfigFileExportsSomethingElse extends Schema.TaggedError<ConfigFileExportsSomethingElse>()(
  "ConfigFileExportsSomethingElse",
  { location: Schema.String, defaultExport: Schema.String },
) {
  public override get message() {
    return `exports something other than ${this.defaultExport}`;
  }
}

export class ConfigFileHoldsOtherStatement extends Schema.TaggedError<ConfigFileHoldsOtherStatement>()(
  "ConfigFileHoldsOtherStatement",
  { location: Schema.String, configImport: Schema.String, defaultExport: Schema.String },
) {
  public override get message() {
    return `holds a statement other than ${this.configImport} and export default ${this.defaultExport}`;
  }
}

export class ConfigFileHoldsSomethingElse extends Schema.TaggedError<ConfigFileHoldsSomethingElse>()(
  "ConfigFileHoldsSomethingElse",
  { file: Schema.String, configImport: Schema.String, defaultExport: Schema.String },
) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `holds something other than check's config`;
  }
}

export class ConfigFileMissingImport extends Schema.TaggedError<ConfigFileMissingImport>()(
  "ConfigFileMissingImport",
  { file: Schema.String, configImport: Schema.String },
) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `has no ${this.configImport}`;
  }
}

export class ConfigFileImportsFromOutsideCheck extends Schema.TaggedError<ConfigFileImportsFromOutsideCheck>()(
  "ConfigFileImportsFromOutsideCheck",
  {
    location: Schema.String,
    binding: Schema.String,
    request: Schema.String,
    resolvedFile: Schema.String,
  },
) {
  public override get message() {
    return `imports ${this.binding} from ${this.request}, which resolves to ${this.resolvedFile} instead of a file of ${CHECK_PACKAGE}`;
  }
}

export class LintConfigArgumentNotLiteral extends Schema.TaggedError<LintConfigArgumentNotLiteral>()(
  "LintConfigArgumentNotLiteral",
  { location: Schema.String },
) {
  public override get message() {
    return `passes lintConfig() something other than literals`;
  }
}

export class LintConfigKeyRepeated extends Schema.TaggedError<LintConfigKeyRepeated>()(
  "LintConfigKeyRepeated",
  { location: Schema.String, key: Schema.String },
) {
  public override get message() {
    return `names ${this.key} more than once in one object passed to lintConfig()`;
  }
}

const CONFIG_FILE_VIOLATIONS = [
  ConfigFileMissing,
  ConfigFileUnparsable,
  ConfigFileMissingDefaultExport,
  ConfigFileExportsSomethingElse,
  ConfigFileHoldsOtherStatement,
  ConfigFileHoldsSomethingElse,
  ConfigFileMissingImport,
  ConfigFileImportsFromOutsideCheck,
  ModuleRequestUnresolvable,
] as const;

export const CONFIG_FILE_VIOLATION = Schema.Union(CONFIG_FILE_VIOLATIONS);

export const LINT_CONFIG_VIOLATION = Schema.Union([
  MalformedGrant,
  ...CONFIG_FILE_VIOLATIONS,
  LintConfigArgumentNotLiteral,
  LintConfigKeyRepeated,
]);

export class LintConfigRefused extends Schema.TaggedError<LintConfigRefused>()(
  "LintConfigRefused",
  { violations: Schema.Array(LINT_CONFIG_VIOLATION) },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}
