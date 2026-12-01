import { Schema } from "effect";

import { FILE_KIND_DIRECTORIES } from "../../../shared/classify-package-paths.ts";
import { BUN_LOCK_FILE, DOCS_DIRECTORY } from "../../../shared/config-file-names.ts";
import { listedViolations } from "../../../shared/format-reported-failures.ts";
import { fileNameOf } from "../../../shared/match-file-names-and-path-prefixes.ts";
import { LAYOUT_GRANT_RULES } from "./register-layout-grant-rules.ts";
import { MANIFEST_LAYOUT_RULES } from "./register-manifest-layout-rules.ts";
import { MODULE_LAYOUT_RULES, PATH_CASING } from "./register-module-layout-rules.ts";

class MisplacedToolFile extends Schema.TaggedError<MisplacedToolFile>()("MisplacedToolFile", {
  location: Schema.String,
  directories: Schema.Array(Schema.String),
}) {
  public override get message() {
    const locations = this.directories.map((directory) =>
      directory === "" ? "the package root" : `${directory}/`,
    );
    return `is a tool file that belongs in ${locations.join(" or ")}`;
  }
}

class BunTestFileName extends Schema.TaggedError<BunTestFileName>()("BunTestFileName", {
  location: Schema.String,
}) {
  public override get message() {
    return "is named like a bun test";
  }
}

class TopLevelNonScript extends Schema.TaggedError<TopLevelNonScript>()("TopLevelNonScript", {
  location: Schema.String,
}) {
  public override get message() {
    return `sits directly in ${FILE_KIND_DIRECTORIES.script}/ and is not a TypeScript or JavaScript file`;
  }
}

class TopLevelScriptWithoutDefaultExport extends Schema.TaggedError<TopLevelScriptWithoutDefaultExport>()(
  "TopLevelScriptWithoutDefaultExport",
  { location: Schema.String },
) {
  public override get message() {
    return `sits directly in ${FILE_KIND_DIRECTORIES.script}/ and has no default export`;
  }
}

class TopLevelScriptHoldsOtherStatement extends Schema.TaggedError<TopLevelScriptHoldsOtherStatement>()(
  "TopLevelScriptHoldsOtherStatement",
  { location: Schema.String },
) {
  public override get message() {
    return "holds a statement other than an import and export default task";
  }
}

class SourceOutsideInternalOrShared extends Schema.TaggedError<SourceOutsideInternalOrShared>()(
  "SourceOutsideInternalOrShared",
  { location: Schema.String },
) {
  public override get message() {
    return "is a non-index source file outside internal/ or shared/";
  }
}

const MISPLACEMENT_PLACES = ["root-code-file", "docs-non-markdown"] as const;

const MISPLACEMENTS = {
  "root-code-file": "is code at the package root",
  "docs-non-markdown": `is not markdown but sits in ${DOCS_DIRECTORY}/`,
} satisfies Record<(typeof MISPLACEMENT_PLACES)[number], string>;

class MisplacedAtPackageRoot extends Schema.TaggedError<MisplacedAtPackageRoot>()(
  "MisplacedAtPackageRoot",
  { location: Schema.String, place: Schema.Literals(MISPLACEMENT_PLACES) },
) {
  public override get message() {
    return MISPLACEMENTS[this.place];
  }
}

const TOOL_FILES = [
  {
    names: ["README.md", "package.json", ".gitignore", "tsconfig.json", "tsconfig.build.json"],
    directories: undefined,
    allowsFileType: true,
  },
  {
    names: [
      "LICENSE",
      BUN_LOCK_FILE,
      "bunfig.toml",
      "oxlint.config.ts",
      "oxfmt.config.ts",
      "vite.config.ts",
    ],
    directories: [""],
    allowsFileType: true,
  },
  {
    names: ["Dockerfile"],
    directories: [""],
    allowsFileType: false,
  },
] as const;

const toolFileOf = (path: string) =>
  TOOL_FILES.find(({ names }) => names.some((name) => name === fileNameOf(path)));

const toolFileIsPlaced = (path: string) => {
  const tool = toolFileOf(path);
  const directory = path.split("/").slice(0, -1).join("/");
  return (
    tool !== undefined &&
    (tool.directories === undefined || tool.directories.some((allowed) => allowed === directory))
  );
};

const PATH_VIOLATIONS = {
  MisplacedToolFile,
  BunTestFileName,
  TopLevelNonScript,
  TopLevelScriptWithoutDefaultExport,
  TopLevelScriptHoldsOtherStatement,
} as const;

class FileLayoutViolations extends Schema.TaggedError<FileLayoutViolations>()(
  "FileLayoutViolations",
  {
    violations: Schema.Array(
      Schema.Union([
        PATH_CASING.Violation,
        ...Object.values(PATH_VIOLATIONS),
        ...Object.values(MODULE_LAYOUT_RULES.directories),
        SourceOutsideInternalOrShared,
        ...Object.values(MODULE_LAYOUT_RULES.names),
        ...Object.values(MANIFEST_LAYOUT_RULES.violations),
        ...LAYOUT_GRANT_RULES.violations,
        MisplacedAtPackageRoot,
      ]),
    ),
  },
) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

export const LAYOUT_RULES = {
  task: "layout",
  Failure: FileLayoutViolations,
  manifestLayout: MANIFEST_LAYOUT_RULES,
  pathViolations: PATH_VIOLATIONS,
  SourceOutsideInternalOrShared,
  MisplacedAtPackageRoot,
  toolFileOf,
  toolFileIsPlaced,
} as const;
