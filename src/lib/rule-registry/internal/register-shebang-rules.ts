import { Schema } from "effect";

import { PACKAGE_MANIFEST_FILE } from "../../../shared/config-file-names.ts";
import { listedViolations } from "../../../shared/format-reported-failures.ts";

class ShebangOutsideBin extends Schema.TaggedError<ShebangOutsideBin>()("ShebangOutsideBin", {
  location: Schema.String,
}) {
  public override get message() {
    return `starts with a shebang line, but ${PACKAGE_MANIFEST_FILE} does not list it under bin`;
  }
}

class ShebangsOutsideBin extends Schema.TaggedError<ShebangsOutsideBin>()("ShebangsOutsideBin", {
  violations: Schema.Array(ShebangOutsideBin),
}) {
  public override get message() {
    return listedViolations(this.violations);
  }
}

const SHEBANG = /^﻿?#!/u;

const FIRST_LINE = 1;

export const SHEBANG_RULES = {
  Violation: ShebangOutsideBin,
  Failure: ShebangsOutsideBin,
  startsWithShebang: (text: string) => SHEBANG.test(text),
  locationOf: (file: string) => `${file}:${FIRST_LINE}`,
} as const;
