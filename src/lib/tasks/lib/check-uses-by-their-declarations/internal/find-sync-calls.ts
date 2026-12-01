import type { Effect } from "effect";
import type { SourceFile } from "typescript/unstable/ast";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { nodePosition } from "../../../shared/query-the-typescript-project.ts";
import type { packageCalleesIn } from "../../../shared/query-the-typescript-project.ts";

const { isDeclaredSync, SyncCall } = RULE_REGISTRY.declaredUses;

export const findSyncCalls = (
  sourceFile: SourceFile,
  displayName: string,
  callees: Effect.Success<ReturnType<typeof packageCalleesIn>>,
) =>
  callees.flatMap(({ call, file, name, className }) =>
    isDeclaredSync(name, file)
      ? [
          new SyncCall({
            location: `${displayName}:${nodePosition(sourceFile, call).line}`,
            api: className === undefined ? name : `${className}.${name}`,
          }),
        ]
      : [],
  );
