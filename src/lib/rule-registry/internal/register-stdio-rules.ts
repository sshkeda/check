import { moduleSpecifiersOfGlobalObject } from "../../../shared/bans-each-permission-lifts.ts";
import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { unusedGrantMessage } from "./describe-permission-ban-patterns.ts";
import { PROCESS_CONFIG_BAN } from "./register-capability-bans.ts";
import { READS_CONFIG, WRITES_TO_THE_TERMINAL } from "./register-permission-grants.ts";

const EFFECT = "effect";
const STDIO_MODULE = "effect/Stdio";
const STDIO_EXPORT = "Stdio";

const MEMBERS_THAT_WRITE_NOTHING: ReadonlySet<string> = new Set([
  "args",
  "stdin",
  "stdinIsTerminal",
  "stdoutIsTerminal",
  "stderrIsTerminal",
]);

export const STDIO_RULES = {
  effectModule: EFFECT,
  typeId: "~effect/Stdio",
  processConfig: PROCESS_CONFIG_BAN,
  service: describePluginRule("no-stdio-service", {
    meta: {
      type: "problem",
      messages: {
        stdioService:
          "{{usage}} is used for more than reading stdin, args or whether a stream is a terminal",
      },
    },
    imports: [
      { module: EFFECT, path: "Stdio.Stdio" },
      { module: STDIO_MODULE, path: STDIO_EXPORT },
    ],
    nonWritingMembers: MEMBERS_THAT_WRITE_NOTHING,
    grant: { name: WRITES_TO_THE_TERMINAL, setting: () => "off" as const },
  }),
  typedUses: {
    arguments: {
      outputTag: "StdioArgumentsReadWithoutGrant",
      permission: READS_CONFIG,
      members: ["args"],
      message: "Stdio.args reads configuration",
      evidence: {
        rootExport: "Config",
        modules: [
          "effect/Config",
          ...moduleSpecifiersOfGlobalObject(PROCESS_CONFIG_BAN.globalObject),
        ],
      },
    },
    terminal: {
      outputTag: "StdioTerminalWriteWithoutGrant",
      permission: WRITES_TO_THE_TERMINAL,
      members: ["stdout", "stderr"],
      message: (member: string) => `Stdio.${member} writes to the terminal`,
      evidence: {
        rootExport: STDIO_EXPORT,
        modules: [STDIO_MODULE],
      },
    },
  },
  unusedGrant: {
    outputTag: "GrantNothingUses",
    message: unusedGrantMessage,
  },
} as const;
