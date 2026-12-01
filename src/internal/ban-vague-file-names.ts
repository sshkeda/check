import { defineRule } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { fileNameOf, isEntryFileName } from "../shared/match-file-names-and-path-prefixes.ts";

const { VAGUE_FILE_NAMES, ENTRY_NAME } = RULE_REGISTRY.vagueFileNames.patterns;

export const noVagueFileNames = defineRule({
  meta: RULE_REGISTRY.vagueFileNames.meta,
  create(context) {
    return {
      Program(node) {
        const fileName = fileNameOf(context.filename);
        const [name = "", ...suffixes] = fileName.split(".");
        if (VAGUE_FILE_NAMES.has(name)) {
          context.report({ node, messageId: "vague", data: { fileName, name } });
          return;
        }
        const suffix = suffixes.find((part) => VAGUE_FILE_NAMES.has(part));
        if (suffix !== undefined) {
          context.report({ node, messageId: "vagueSuffix", data: { fileName, suffix } });
          return;
        }
        const isIndexOutsideAnEntryFile = name === ENTRY_NAME && !isEntryFileName(fileName);
        if (isIndexOutsideAnEntryFile) {
          context.report({ node, messageId: "index", data: { fileName } });
        }
      },
    };
  },
});
