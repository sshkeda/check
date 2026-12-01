import { Result, Schema } from "effect";

import { RULE_REGISTRY } from "../../rule-registry/index.ts";
import { JSON_TEXT } from "./encode-compact-json.ts";

const { PackageManifestNotObject, PackageManifestUnparsable } =
  RULE_REGISTRY.layout.manifestLayout.violations;

const JSON_OBJECT = RULE_REGISTRY.layout.manifestLayout.jsonObject;

export const decodedPackageManifestObject = (
  path: string,
  json: Result.Result<unknown, Schema.SchemaError>,
): Result.Result<
  typeof JSON_OBJECT.Type,
  typeof PackageManifestNotObject.Type | typeof PackageManifestUnparsable.Type
> => {
  if (Result.isFailure(json)) {
    return Result.fail(
      new PackageManifestUnparsable({ location: path, reason: json.failure.message }),
    );
  }
  const object = Schema.decodeUnknownResult(JSON_OBJECT)(json.success);
  if (Result.isFailure(object)) {
    return Result.fail(
      new PackageManifestNotObject({ location: path, reason: object.failure.message }),
    );
  }
  return Result.succeed(object.success);
};

export const packageManifestObject = (path: string, text: string) =>
  decodedPackageManifestObject(path, Schema.decodeResult(JSON_TEXT)(text));
