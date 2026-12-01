import type { Plugin } from "@oxlint/plugins";

type Permission =
  | "exitsTheProcess"
  | "fallsBackToFixedValues"
  | "handlesEveryFailure"
  | "hasAnUnlistedFileType"
  | "importsDynamically"
  | "isAnUnlistedDirectory"
  | "isGeneratedByATool"
  | "opensFileHandles"
  | "patchesADependency"
  | "pollsWithADeadline"
  | "readsConfig"
  | "replacesTheConsole"
  | "sendsRawProcessSignals"
  | "spawnsCommands"
  | "trustsUnverifiedTypes"
  | "usesAbbreviations"
  | "usesSqlDatabases"
  | "waitsOnTimers"
  | "writesToTheTerminal";

interface Grant {
  readonly permissions?: readonly Permission[];
  readonly declaresServices?: readonly string[];
  readonly cannotImport?: readonly string[];
}

type GrantWithAField = {
  [Key in keyof Grant]-?: Required<Pick<Grant, Key>> & Grant;
}[keyof Grant];

export declare function lintConfig(
  permissionsByPath: Readonly<Record<string, GrantWithAField>>,
): {
  readonly ignorePatterns: readonly [
    "**/node_modules/**"
  ];
  readonly options: {
    readonly typeAware: true;
    readonly denyWarnings: true;
  };
  readonly plugins: readonly [
    "eslint",
    "typescript",
    "unicorn",
    "oxc",
    "node",
    "import"
  ];
  readonly jsPlugins: readonly [
    {
      readonly name: "sshkeda";
      readonly specifier: string;
    }
  ];
  readonly categories: Record<"correctness" | "perf", "error">;
  readonly rules: {
    [k: string]: "error" | "off" | readonly [
      "error",
      "all"
    ] | readonly [
      "error",
      "prefer-top-level"
    ] | readonly [
      "error",
      "record"
    ] | readonly [
      "error",
      {
        readonly ignoreOverrideMethods: true;
      }
    ] | readonly [
      "error",
      {
        readonly allowSeparateTypeImports: true;
      }
    ] | readonly [
      "error",
      {
        readonly allow: readonly [
          "privateConstructors"
        ];
      }
    ] | readonly [
      "error",
      {
        readonly ignore: readonly [
          0,
          1,
          -1
        ];
        readonly ignoreTypeIndexes: true;
      }
    ] | readonly [
      "error",
      {
        readonly ignoreRestSiblings: true;
      }
    ] | readonly [
      "error",
      {
        readonly allowAsStatement: true;
      }
    ] | readonly [
      "error",
      {
        readonly paths: {
          name: string;
          importNames: ("Now" | "apply" | "exitCode" | "file" | "get" | "getBuiltinModule" | "hrtime" | "module" | "nanoseconds" | "now" | "parse" | "serve" | "sleep" | "sleepSync" | "stringify" | "timeout" | "uptime" | "write")[];
          allowTypeImports: boolean;
        }[];
      }
    ] | readonly [
      "error",
      {
        readonly assertionStyle: "never";
      }
    ] | readonly [
      "error",
      {
        readonly ignoreVoid: false;
        readonly checkThenables: true;
      }
    ] | readonly [
      "error",
      {
        readonly types: {
          readonly object: true;
          readonly "{}": true;
          readonly "Record<string, unknown>": true;
          readonly "Record<string, object>": true;
          readonly "Record<PropertyKey, unknown>": true;
        };
      }
    ] | readonly [
      "error",
      {
        readonly object: "Reflect";
        readonly property: "get";
      },
      {
        readonly object: "Reflect";
        readonly property: "apply";
      },
      {
        readonly object: "JSON";
        readonly property: "parse";
      },
      {
        readonly object: "JSON";
        readonly property: "stringify";
      },
      {
        readonly object: "Date";
        readonly property: "now";
      },
      {
        readonly object: "Bun";
        readonly property: "sleep";
      },
      {
        readonly object: "Bun";
        readonly property: "file";
      },
      {
        readonly object: "Bun";
        readonly property: "write";
      },
      {
        readonly object: "Bun";
        readonly property: "serve";
      },
      {
        readonly object: "process";
        readonly property: "exitCode";
      },
      {
        readonly object: "process";
        readonly property: "getBuiltinModule";
      },
      {
        readonly object: "mock";
        readonly property: "module";
      }
    ];
  };
} & {
  overrides: ({
    files: string[];
    rules: {
      [k: string]: "error" | "off" | readonly [
        "error",
        {
          readonly defaultExportOfAnImport: "allowed";
        }
      ];
    };
  } | {
    files: string[];
    rules: {
      [x: string]: "off" | readonly [
        "error",
        {
          readonly clockServiceSleeps: "allowed";
        }
      ] | readonly [
        "error",
        {
          readonly timedSchedules: "allowedWithDeadline";
        }
      ] | readonly [
        "error",
        {
          readonly bans: "onlyThoseNoGrantLifts";
        }
      ] | readonly [
        "error",
        {
          allow: ("assert" | "clear" | "count" | "countReset" | "debug" | "dir" | "dirxml" | "error" | "group" | "groupCollapsed" | "groupEnd" | "info" | "log" | "table" | "time" | "timeEnd" | "timeLog" | "trace" | "warn")[];
        }
      ] | readonly [
        "error",
        {
          readonly console: "replaced";
        }
      ] | readonly [
        "error",
        {
          readonly services: readonly string[];
        }
      ] | readonly [
        "error",
        {
          readonly fixedFallbacks: "granted";
        }
      ] | readonly [
        "error",
        {
          readonly schemaDeclarations: "allowed";
        }
      ] | readonly [
        "error",
        {
          readonly testHome: "inside";
          readonly permissions: ("handlesEveryFailure" | "pollsWithADeadline" | "replacesTheConsole" | "sendsRawProcessSignals" | "trustsUnverifiedTypes" | "usesAbbreviations" | "waitsOnTimers")[];
        } | {
          readonly testHome?: never;
          readonly permissions: ("handlesEveryFailure" | "pollsWithADeadline" | "replacesTheConsole" | "sendsRawProcessSignals" | "trustsUnverifiedTypes" | "usesAbbreviations" | "waitsOnTimers")[];
        }
      ];
    };
  })[];
};

export declare const FORMAT_CONFIG: {
  readonly sortImports: true;
  readonly useTabs: false;
  readonly tabWidth: 2;
  readonly printWidth: 100;
  readonly endOfLine: "lf";
  readonly insertFinalNewline: true;
  readonly singleQuote: false;
};

export declare const RESTRICTED_IMPORT_PATHS: {
  name: string;
  importNames: ("Now" | "apply" | "exitCode" | "file" | "get" | "getBuiltinModule" | "hrtime" | "module" | "nanoseconds" | "now" | "parse" | "serve" | "sleep" | "sleepSync" | "stringify" | "timeout" | "uptime" | "write")[];
  allowTypeImports: boolean;
}[];

export declare const RESTRICTED_PROPERTIES: readonly [
  {
    readonly object: "Reflect";
    readonly property: "get";
  },
  {
    readonly object: "Reflect";
    readonly property: "apply";
  },
  {
    readonly object: "JSON";
    readonly property: "parse";
  },
  {
    readonly object: "JSON";
    readonly property: "stringify";
  },
  {
    readonly object: "Date";
    readonly property: "now";
  },
  {
    readonly object: "Bun";
    readonly property: "sleep";
  },
  {
    readonly object: "Bun";
    readonly property: "file";
  },
  {
    readonly object: "Bun";
    readonly property: "write";
  },
  {
    readonly object: "Bun";
    readonly property: "serve";
  },
  {
    readonly object: "process";
    readonly property: "exitCode";
  },
  {
    readonly object: "process";
    readonly property: "getBuiltinModule";
  },
  {
    readonly object: "mock";
    readonly property: "module";
  },
  {
    readonly object: "process";
    readonly property: "hrtime";
  },
  {
    readonly object: "process";
    readonly property: "uptime";
  },
  {
    readonly object: "Bun";
    readonly property: "nanoseconds";
  },
  {
    readonly object: "AbortSignal";
    readonly property: "timeout";
  },
  {
    readonly object: "Bun";
    readonly property: "sleepSync";
  },
  {
    readonly object: "Temporal";
    readonly property: "Now";
  }
];

export declare const RESTRICTED_TYPES: {
  readonly object: true;
  readonly "{}": true;
  readonly "Record<string, unknown>": true;
  readonly "Record<string, object>": true;
  readonly "Record<PropertyKey, unknown>": true;
};

declare const plugin: Plugin;
export default plugin;
