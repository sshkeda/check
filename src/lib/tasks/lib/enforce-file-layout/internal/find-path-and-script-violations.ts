import { parseSync } from "oxc-parser";
import type { ParseResult, Statement } from "oxc-parser";

import { fileKindOf } from "../../../../../shared/classify-package-paths.ts";
import { DOCS_DIRECTORY } from "../../../../../shared/config-file-names.ts";
import {
  directoryOf,
  enclosingDirectoriesOf,
  fileNameOf,
  isEntryFileName,
  isWithin,
  LAYOUT_DIRECTORY_NAMES,
} from "../../../../../shared/match-file-names-and-path-prefixes.ts";
import { isMarkdown, RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  isDeclarationFile,
  isNamedLikeABunTest,
  isRootSupportFile,
  isScript,
  isTopLevelScript,
  isDirectScriptPath,
} from "../../../shared/classify-files-by-role.ts";
import { lineNumbersIn } from "../../../shared/count-the-line-of-an-offset.ts";
import { isLibraryDirectoryOfAModule } from "./find-module-layout-violations.ts";

const { MisplacedAtPackageRoot, SourceOutsideInternalOrShared } = RULE_REGISTRY.layout;
const {
  BunTestFileName,
  MisplacedToolFile,
  TopLevelNonScript,
  TopLevelScriptHoldsOtherStatement,
  TopLevelScriptWithoutDefaultExport,
} = RULE_REGISTRY.layout.pathViolations;
const { toolFileOf, toolFileIsPlaced } = RULE_REGISTRY.layout;

const isKebabCaseSegment = (segment: string) =>
  toolFileOf(segment) !== undefined || RULE_REGISTRY.pathCasing.isKebabCase(segment);

export const pathViolations = (
  path: string,
  isNamedByBunPatch = false,
  checksDirectoryShape = true,
) => {
  const violations: (typeof RULE_REGISTRY.layout.Failure.Type.violations)[number][] = [];
  const segments = path.split("/");
  const fileName = fileNameOf(path);
  const tool = toolFileOf(path);
  const misnamed = segments.find((segment, index) => {
    const isFile = index === segments.length - 1;
    const checksSegment = isFile ? !isNamedByBunPatch : checksDirectoryShape;
    return checksSegment && !isKebabCaseSegment(segment);
  });
  if (misnamed !== undefined) {
    violations.push(new RULE_REGISTRY.pathCasing.Violation({ location: path, segment: misnamed }));
  }
  const isMisplacedTool = tool?.directories !== undefined && !toolFileIsPlaced(path);
  if (isMisplacedTool) {
    violations.push(new MisplacedToolFile({ location: path, directories: tool.directories }));
  }
  if (isNamedLikeABunTest(fileName)) {
    violations.push(new BunTestFileName({ location: path }));
  }
  const isPlacedNonDocumentTool = tool !== undefined && toolFileIsPlaced(path) && !isMarkdown(path);
  const isNonScriptDirectlyInScriptsDirectory =
    isDirectScriptPath(path) &&
    !isScript(fileName.toLowerCase()) &&
    !isMisplacedTool &&
    !isPlacedNonDocumentTool;
  if (isNonScriptDirectlyInScriptsDirectory) {
    violations.push(new TopLevelNonScript({ location: path }));
  }
  return violations;
};

const isDefaultExport = (statement: Statement) =>
  statement.type === "ExportDefaultDeclaration" &&
  statement.declaration.type !== "TSInterfaceDeclaration";

const statementsOtherThanImports = (parsed: ParseResult) =>
  parsed.program.body.filter((statement) => statement.type !== "ImportDeclaration");

const defaultExportScriptViolations = (path: string, text: string, parsed: ParseResult) => {
  const lineAt = lineNumbersIn(text);
  return statementsOtherThanImports(parsed)
    .filter((statement) => !isDefaultExport(statement))
    .map(
      (statement) =>
        new TopLevelScriptHoldsOtherStatement({
          location: `${path}:${lineAt(statement.start)}`,
        }),
    );
};

export const sourceViolations = (path: string, text: string, isListedUnderBin = false) => {
  const violations: (typeof RULE_REGISTRY.layout.Failure.Type.violations)[number][] = [];
  const isMisplacedTool = toolFileOf(path) !== undefined && !toolFileIsPlaced(path);
  if (isMisplacedTool) {
    return violations;
  }

  const isSourceOutsideModuleImplementation =
    fileKindOf(path) !== "other" &&
    !isTopLevelScript(path) &&
    !isLibraryDirectoryOfAModule(directoryOf(path)) &&
    !isEntryFileName(fileNameOf(path)) &&
    !isDeclarationFile(path) &&
    !enclosingDirectoriesOf(path).some((directory) =>
      LAYOUT_DIRECTORY_NAMES.has(fileNameOf(directory)),
    );
  if (isSourceOutsideModuleImplementation) {
    violations.push(new SourceOutsideInternalOrShared({ location: path }));
  }

  const isRootCodeFile = !path.includes("/") && !isRootSupportFile(path);
  if (isRootCodeFile) {
    violations.push(new MisplacedAtPackageRoot({ location: path, place: "root-code-file" }));
  }
  const isTaskScript = isTopLevelScript(path) && !isListedUnderBin;
  if (!isTaskScript) {
    return violations;
  }
  const parsed = parseSync(path, text);
  const hasDefaultExport = parsed.program.body.some((statement) => isDefaultExport(statement));
  violations.push(
    ...(hasDefaultExport
      ? defaultExportScriptViolations(path, text, parsed)
      : [new TopLevelScriptWithoutDefaultExport({ location: path })]),
  );
  return violations;
};

export const packageRootViolations = (paths: readonly string[]) =>
  paths
    .filter((path) => {
      const isMisplacedTool = toolFileOf(path) !== undefined && !toolFileIsPlaced(path);
      return isWithin(path, DOCS_DIRECTORY) && !isMarkdown(path) && !isMisplacedTool;
    })
    .map((path) => new MisplacedAtPackageRoot({ location: path, place: "docs-non-markdown" }));
