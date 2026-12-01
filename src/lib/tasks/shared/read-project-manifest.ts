import { Array as Arrays, Effect, FileSystem, Result, Schema } from "effect";

import { PackageManifestFieldInvalid } from "../../../shared/project-input-errors.ts";
import { normalizedPath, RULE_REGISTRY } from "../../rule-registry/index.ts";
import { isTypeScriptSourceFile } from "./classify-files-by-role.ts";
import { JSON_TEXT } from "./encode-compact-json.ts";
import { MANIFEST_BINARIES } from "./find-installed-package-binaries.ts";
import { decodedPackageManifestObject } from "./read-package-manifest-object.ts";

const ENTRY_FIELDS = ["main", "module", "types", "typings"] as const;

const PACKAGE_ENTRIES = Schema.Struct({
  main: Schema.optionalKey(Schema.String),
  module: Schema.optionalKey(Schema.String),
  types: Schema.optionalKey(Schema.String),
  typings: Schema.optionalKey(Schema.String),
});

const STRING_FIELDS = Schema.Record(Schema.String, Schema.String);
const PROPERTY_NAME = /^[A-Za-z_$][\w$]*$/u;

const fieldWithKey = (field: string, key: string) =>
  PROPERTY_NAME.test(key) ? `${field}.${key}` : `${field}["${key}"]`;

const jsonObjectOf = (value: Schema.Json | undefined) => {
  const isPrimitiveOrArray =
    value === null || typeof value !== "object" || Arrays.isArray<Schema.Json | undefined>(value);
  if (isPrimitiveOrArray) {
    return;
  }
  return value;
};

const targetsUnder = (field: string, value: Schema.Json): { field: string; target: string }[] => {
  if (typeof value === "string") {
    return [{ field, target: value }];
  }
  if (Arrays.isArray<Schema.Json>(value)) {
    return value.flatMap((item, index) => targetsUnder(`${field}[${index}]`, item));
  }
  const object = jsonObjectOf(value);
  return object === undefined
    ? []
    : Object.entries(object).flatMap(([key, nested]) =>
        targetsUnder(fieldWithKey(field, key), nested),
      );
};

const exportFactsOf = (value: Schema.Json | undefined) => {
  const exported = jsonObjectOf(value);
  const keys = Object.keys(exported ?? {});
  const subpathKeys = keys.filter((key) => key.startsWith("."));
  const hasSubpaths = exported !== undefined && subpathKeys.length > 0;
  const rootEntries = value === undefined ? [] : [[".", value] as const];
  const subpaths = hasSubpaths ? Object.entries(exported) : rootEntries;
  return {
    mixesKeys: subpathKeys.length > 0 && subpathKeys.length !== keys.length,
    subpaths: subpaths.map(([subpath, nested]) => {
      const field = subpathKeys.length === 0 ? "exports" : fieldWithKey("exports", subpath);
      const conditions = jsonObjectOf(nested);
      const source = conditions?.["default"];
      const declaration = conditions?.["types"];
      const hasPairedDeclaration =
        typeof source === "string" &&
        isTypeScriptSourceFile(source) &&
        declaration === source.replace(/\.tsx?$/u, ".d.ts");
      return {
        subpath,
        field,
        targets: targetsUnder(field, nested).map(({ field: targetField, target }) => ({
          field: targetField,
          target,
          isPairedDeclaration: hasPairedDeclaration && targetField === `${field}.types`,
        })),
      };
    }),
  } as const;
};

const binaryTargetsOf = (bin: (typeof MANIFEST_BINARIES.Type)["bin"]) =>
  typeof bin === "string"
    ? [{ field: "bin", target: normalizedPath(bin) }]
    : Object.entries(bin ?? {}).map(([name, target]) => ({
        field: fieldWithKey("bin", name),
        target: normalizedPath(target),
      }));

export const projectManifestOf = (file: string, text: string) => {
  const json = Schema.decodeResult(JSON_TEXT)(text);
  const object = decodedPackageManifestObject(file, json);
  const manifest: Schema.JsonObject = Result.isSuccess(object) ? object.success : {};
  const entryFields = Result.flatMap(json, Schema.decodeUnknownResult(PACKAGE_ENTRIES)).pipe(
    Result.mapError(
      (error) => new PackageManifestFieldInvalid({ path: file, reason: error.message }),
    ),
  );
  const entryTargets = ENTRY_FIELDS.flatMap((field) => {
    const target = manifest[field];
    return typeof target === "string" ? [{ field, target }] : [];
  });
  const decodedBin = Schema.decodeResult(MANIFEST_BINARIES)(manifest).pipe(
    Result.mapError(
      (error) =>
        new PackageManifestFieldInvalid({
          path: file,
          reason: `bin must contain a file path or map names to file paths. ${error.message}`,
        }),
    ),
  );
  const binaryTargets = Result.map(decodedBin, ({ bin }) => binaryTargetsOf(bin));
  const binaryFiles = Result.map(
    binaryTargets,
    (targets) => new Set(targets.map(({ target }) => target)),
  );
  const scripts =
    "scripts" in manifest
      ? {
          field: "scripts",
          decoded: Schema.decodeUnknownResult(STRING_FIELDS)(manifest["scripts"]),
        }
      : undefined;
  const patchField = manifest[RULE_REGISTRY.patchGrant.manifestField];
  const patches = Schema.decodeUnknownResult(STRING_FIELDS)(
    patchField === undefined ? {} : patchField,
  ).pipe(
    Result.map((paths) =>
      Object.entries(paths).map(([dependency, patchPath]) => ({
        field: fieldWithKey(RULE_REGISTRY.patchGrant.manifestField, dependency),
        dependency,
        patchPath: normalizedPath(patchPath),
      })),
    ),
  );
  return {
    object,
    entryFields,
    entryTargets,
    exports: exportFactsOf(manifest["exports"]),
    binaryTargets,
    binaryFiles,
    scripts,
    patches,
  } as const;
};

export const readProjectManifest = (file: string) =>
  FileSystem.FileSystem.use((fileSystem) =>
    fileSystem.readFileString(file).pipe(Effect.map((text) => projectManifestOf(file, text))),
  );
