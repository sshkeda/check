import { Schema } from "effect";

import {
  directoryOf,
  fileNameOf,
  INTERNAL_DIRECTORY_NAME,
  LIBRARY_DIRECTORY_NAME,
  SHARED_DIRECTORY_NAME,
} from "../../../shared/match-file-names-and-path-prefixes.ts";

class LibraryDirectory extends Schema.TaggedError<LibraryDirectory>()("LibraryDirectory", {
  location: Schema.String,
}) {
  public override get message() {
    return `is a ${LIBRARY_DIRECTORY_NAME}/ directory that is not directly in a module`;
  }
}

class DirectoryOutsideModuleLayout extends Schema.TaggedError<DirectoryOutsideModuleLayout>()(
  "DirectoryOutsideModuleLayout",
  { location: Schema.String, module: Schema.String },
) {
  public override get message() {
    return `is a directory in the module ${this.module}/ other than ${INTERNAL_DIRECTORY_NAME}/, ${SHARED_DIRECTORY_NAME}/ or ${LIBRARY_DIRECTORY_NAME}/. Move it to ${this.module}/${LIBRARY_DIRECTORY_NAME}/${fileNameOf(this.location)}/`;
  }
}

class ModuleWithoutIndex extends Schema.TaggedError<ModuleWithoutIndex>()("ModuleWithoutIndex", {
  location: Schema.String,
}) {
  public override get message() {
    return `is a directory in ${directoryOf(this.location)}/ without an index.ts or index.tsx`;
  }
}

class ModuleWithLayoutDirectoryName extends Schema.TaggedError<ModuleWithLayoutDirectoryName>()(
  "ModuleWithLayoutDirectoryName",
  { location: Schema.String },
) {
  public override get message() {
    return `is a module in ${directoryOf(this.location)}/ named ${INTERNAL_DIRECTORY_NAME}, ${SHARED_DIRECTORY_NAME} or ${LIBRARY_DIRECTORY_NAME}`;
  }
}

class FileInLibraryDirectory extends Schema.TaggedError<FileInLibraryDirectory>()(
  "FileInLibraryDirectory",
  { location: Schema.String },
) {
  public override get message() {
    return `is a file directly in ${directoryOf(this.location)}/`;
  }
}

class DirectoryInInternalOrShared extends Schema.TaggedError<DirectoryInInternalOrShared>()(
  "DirectoryInInternalOrShared",
  { location: Schema.String, directory: Schema.String },
) {
  public override get message() {
    return `holds the directory ${this.directory}/`;
  }
}

class IndexInInternalOrShared extends Schema.TaggedError<IndexInInternalOrShared>()(
  "IndexInInternalOrShared",
  { location: Schema.String },
) {
  public override get message() {
    return `is an index file directly in ${fileNameOf(directoryOf(this.location))}/`;
  }
}

class RetiredWordInPath extends Schema.TaggedError<RetiredWordInPath>()("RetiredWordInPath", {
  location: Schema.String,
  word: Schema.String,
}) {
  public override get message() {
    return `uses the retired word ${this.word}`;
  }
}

class DirectoryHoldsOnlyADirectory extends Schema.TaggedError<DirectoryHoldsOnlyADirectory>()(
  "DirectoryHoldsOnlyADirectory",
  { location: Schema.String, child: Schema.String },
) {
  public override get message() {
    return `holds only the directory ${this.child}/`;
  }
}

class DuplicateFileName extends Schema.TaggedError<DuplicateFileName>()("DuplicateFileName", {
  location: Schema.String,
  otherPaths: Schema.Array(Schema.String),
  scope: Schema.String,
}) {
  public override get message() {
    return `has the same file name as ${this.otherPaths.join(", ")} in ${this.scope === "" ? "the package root" : `${this.scope}/`}`;
  }
}

export const MODULE_LAYOUT_RULES = {
  directories: {
    LibraryDirectory,
    DirectoryOutsideModuleLayout,
    ModuleWithoutIndex,
    ModuleWithLayoutDirectoryName,
    FileInLibraryDirectory,
    DirectoryHoldsOnlyADirectory,
    DirectoryInInternalOrShared,
    IndexInInternalOrShared,
  },
  names: { RetiredWordInPath, DuplicateFileName },
} as const;

class NotKebabCase extends Schema.TaggedError<NotKebabCase>()("NotKebabCase", {
  location: Schema.String,
  segment: Schema.String,
}) {
  public override get message() {
    return `${this.segment} is not kebab-case`;
  }
}

const KEBAB_CASE_PART = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export const PATH_CASING = {
  Violation: NotKebabCase,
  isKebabCase: (segment: string) =>
    segment
      .replace(/^\./u, "")
      .split(".")
      .every((part) => KEBAB_CASE_PART.test(part)),
} as const;
