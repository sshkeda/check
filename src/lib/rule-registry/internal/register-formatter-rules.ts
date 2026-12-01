import { Schema } from "effect";

import { CONFIG_FILE_VIOLATION } from "../../../shared/check-config-errors.ts";
import { FORMAT_CONFIG_FILE } from "../../../shared/config-file-names.ts";
import { listedViolations } from "../../../shared/format-reported-failures.ts";
import { MANIFEST_LAYOUT_RULES } from "./register-manifest-layout-rules.ts";

const { PackageManifestUnparsable, PackageManifestNotObject } = MANIFEST_LAYOUT_RULES.violations;

const PRETTIER_IGNORE_FILE = ".prettierignore";

const COMPETING_FORMATTER_CONFIG_NAMES = [
  ".oxfmtrc*",
  "oxfmt.config.*",
  ".prettierrc*",
  "prettier.config.*",
  PRETTIER_IGNORE_FILE,
];

const BUN_FORMAT = "bun fmt";

const DIFFERENCES_FOUND = 1;

const LISTED_FILE_SEPARATOR = "\n";

const BUN_FORMAT_ARGUMENTS = [
  "fmt",
  `--config=${FORMAT_CONFIG_FILE}`,
  "--disable-nested-config",
  "--list-different",
] as const;

const CONTROL_CHARACTER = /\p{Cc}/u;

class CompetingFormatterConfig extends Schema.TaggedError<CompetingFormatterConfig>()(
  "CompetingFormatterConfig",
  { location: Schema.String },
) {
  public override get message() {
    return `competes with ${FORMAT_CONFIG_FILE}`;
  }
}

class FormatConfigRefused extends Schema.TaggedError<FormatConfigRefused>()("FormatConfigRefused", {
  violations: Schema.Array(CONFIG_FILE_VIOLATION),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class FormatInputsRefused extends Schema.TaggedError<FormatInputsRefused>()("FormatInputsRefused", {
  violations: Schema.Array(
    Schema.Union([CompetingFormatterConfig, PackageManifestUnparsable, PackageManifestNotObject]),
  ),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

class UnformattedFile extends Schema.TaggedError<UnformattedFile>()("UnformattedFile", {
  file: Schema.String,
}) {
  public get location() {
    return this.file;
  }
  public override get message() {
    return `is not formatted`;
  }
}

export const FORMATTING_RULES = {
  formatInputs: {
    check: "format-inputs",
    competingConfigNames: COMPETING_FORMATTER_CONFIG_NAMES,
    prettierIgnoreFile: PRETTIER_IGNORE_FILE,
    CompetingFormatterConfig,
    FormatInputsRefused,
  },
  formatResults: {
    check: "bun-fmt",
    tool: BUN_FORMAT,
    arguments: BUN_FORMAT_ARGUMENTS,
    differencesFound: DIFFERENCES_FOUND,
    listedFileSeparator: LISTED_FILE_SEPARATOR,
    controlCharacter: CONTROL_CHARACTER,
    FormatConfigRefused,
    UnformattedFile,
  },
} as const;
