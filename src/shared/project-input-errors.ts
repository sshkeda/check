import { Schema } from "effect";

export class SourceFileUnparsable extends Schema.TaggedError<SourceFileUnparsable>()(
  "SourceFileUnparsable",
  { file: Schema.String, line: Schema.optionalKey(Schema.Int), reason: Schema.String },
) {
  public get location() {
    return this.line === undefined ? this.file : `${this.file}:${this.line}`;
  }
  public override get message() {
    return `does not parse: ${this.reason}`;
  }
}

export class PackageManifestFieldInvalid extends Schema.TaggedError<PackageManifestFieldInvalid>()(
  "PackageManifestFieldInvalid",
  { path: Schema.String, reason: Schema.String },
) {
  public get location() {
    return this.path;
  }
  public override get message() {
    return `has a field of an unexpected type: ${this.reason}`;
  }
}

export class ModuleRequestUnresolvable extends Schema.TaggedError<ModuleRequestUnresolvable>()(
  "ModuleRequestUnresolvable",
  { request: Schema.String, importingFile: Schema.String, reason: Schema.String },
) {
  public get location() {
    return this.importingFile;
  }
  public override get message() {
    return `could not resolve ${this.request}: ${this.reason}`;
  }
}
