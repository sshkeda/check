import { Schema } from "effect";

export class TypeScriptApiFailed extends Schema.TaggedError<TypeScriptApiFailed>()(
  "TypeScriptApiFailed",
  { operation: Schema.String, reason: Schema.String },
) {
  public override get message() {
    return `the TypeScript API failed to ${this.operation}: ${this.reason}`;
  }
}

export class TypeScriptBinaryUnavailable extends Schema.TaggedError<TypeScriptBinaryUnavailable>()(
  "TypeScriptBinaryUnavailable",
  { platformPackage: Schema.String, expectedVersion: Schema.String, found: Schema.String },
) {
  public override get message() {
    return `Check's typescript dependency runs ${this.platformPackage} ${this.expectedVersion}, but ${this.found}, so Check starts no TypeScript binary`;
  }
}

export class TypeScriptApiProcessStopped extends Schema.TaggedError<TypeScriptApiProcessStopped>()(
  "TypeScriptApiProcessStopped",
  { reason: Schema.String },
) {
  public override get message() {
    return this.reason;
  }
}

export class TypeScriptReturnedNothing extends Schema.TaggedError<TypeScriptReturnedNothing>()(
  "TypeScriptReturnedNothing",
  { operation: Schema.String },
) {
  public override get message() {
    return `the TypeScript API returned nothing when asked to ${this.operation}`;
  }
}

export class CheckCrashed extends Schema.TaggedError<CheckCrashed>()("CheckCrashed", {
  check: Schema.String,
  reason: Schema.String,
}) {
  public override get message() {
    return `${this.check} crashed: ${this.reason}`;
  }
}

export class ProgramFilesOutsideProject extends Schema.TaggedError<ProgramFilesOutsideProject>()(
  "ProgramFilesOutsideProject",
  { projectFile: Schema.String, listedFile: Schema.String },
) {
  public get location() {
    return this.projectFile;
  }
  public override get message() {
    return `compiles no file inside its directory, only files such as ${this.listedFile}`;
  }
}

export class PackageManifestUnreadable extends Schema.TaggedError<PackageManifestUnreadable>()(
  "PackageManifestUnreadable",
  {
    location: Schema.String,
    reason: Schema.String,
  },
) {
  public override get message() {
    return `cannot be read as a package.json whose name, if any, is a string: ${this.reason}`;
  }
}

export class PackageNotInstalled extends Schema.TaggedError<PackageNotInstalled>()(
  "PackageNotInstalled",
  { packageName: Schema.String, packageDirectory: Schema.String, reason: Schema.String },
) {
  public override get message() {
    return `${this.packageName} does not resolve from ${this.packageDirectory}: ${this.reason}`;
  }
}

export class InstalledPackageHasNoBinary extends Schema.TaggedError<InstalledPackageHasNoBinary>()(
  "InstalledPackageHasNoBinary",
  { packageName: Schema.String, binaryName: Schema.String },
) {
  public override get message() {
    return `${this.packageName} declares no ${this.binaryName} binary in its package.json bin field`;
  }
}

export class ToolExited extends Schema.TaggedError<ToolExited>()("ToolExited", {
  program: Schema.String,
  command: Schema.String,
  code: Schema.Int,
  standardOutput: Schema.String,
  standardError: Schema.String,
}) {
  public override get message() {
    return [`${this.program} exited with code ${this.code}`, this.standardError]
      .filter((line) => line !== "")
      .join("\n");
  }
}

export class ToolNotStarted extends Schema.TaggedError<ToolNotStarted>()("ToolNotStarted", {
  command: Schema.String,
  reason: Schema.String,
}) {
  public override get message() {
    return `${this.command} did not start: ${this.reason}`;
  }
}

export class ToolNotStopped extends Schema.TaggedError<ToolNotStopped>()("ToolNotStopped", {
  command: Schema.String,
  reason: Schema.String,
}) {
  public override get message() {
    return `${this.command} could not be stopped: ${this.reason}`;
  }
}

export class ToolStoppedBySignal extends Schema.TaggedError<ToolStoppedBySignal>()(
  "ToolStoppedBySignal",
  {
    program: Schema.String,
    command: Schema.String,
    signal: Schema.String,
    standardOutput: Schema.String,
    standardError: Schema.String,
  },
) {
  public override get message() {
    const explanation =
      this.standardError === "" ? this.standardOutput.trimEnd() : this.standardError;
    return [`${this.program} was stopped by signal ${this.signal}`, explanation]
      .filter((line) => line !== "")
      .join("\n");
  }
}

export class ToolReportedViolations extends Schema.TaggedError<ToolReportedViolations>()(
  "ToolReportedViolations",
  { program: Schema.String, command: Schema.String, code: Schema.Int, count: Schema.Int },
) {
  public override get message() {
    return `${this.program} reported ${this.count} ${this.count === 1 ? "violation" : "violations"} and exited with code ${this.code}`;
  }
}

export class ToolReportUndecodable extends Schema.TaggedError<ToolReportUndecodable>()(
  "ToolReportUndecodable",
  { program: Schema.String, reason: Schema.String, report: Schema.String },
) {
  public override get message() {
    return [
      `${this.program} printed a report that does not decode: ${this.reason}`,
      this.report.replace(/\n+$/u, ""),
    ]
      .filter((line) => line !== "")
      .join("\n");
  }
}
