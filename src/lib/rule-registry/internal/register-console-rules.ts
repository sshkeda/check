import {
  CONSOLE_EXPORT,
  CONSOLE_METHODS,
  NODE_CONSOLE,
  PERMISSION_GRANTS,
} from "./register-permission-grants.ts";

export const CONSOLE_REPLACED = "replaced";
const NODE_CONSOLE_RULE = "no-node-console";

const consoleAllowList = () => ({ allow: [...CONSOLE_METHODS] });
const { replacesTheConsole: CONSOLE_GRANT } = PERMISSION_GRANTS;

export const CONSOLE_RULES = {
  nodeConsole: {
    id: NODE_CONSOLE_RULE,
    configKey: `sshkeda/${NODE_CONSOLE_RULE}`,
    severity: "error",
    messages: {
      outsideTheGrant: `${CONSOLE_EXPORT} from {{module}} is used outside a file allowed ${CONSOLE_GRANT.name}`,
      forbiddenForm: `{{module}} is imported in a way no file may. A file allowed ${CONSOLE_GRANT.name} may import only ${CONSOLE_EXPORT} from ${NODE_CONSOLE}`,
    },
    grant: {
      name: CONSOLE_GRANT.name,
      setting: () => ["error", { console: CONSOLE_REPLACED }] as const,
    },
  },
  globalConsole: {
    id: "eslint/no-console",
    configKey: "eslint/no-console",
    severity: "error",
    grant: {
      name: CONSOLE_GRANT.name,
      setting: () => ["error", consoleAllowList()] as const,
    },
  },
} as const;
