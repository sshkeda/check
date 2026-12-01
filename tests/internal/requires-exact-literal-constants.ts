import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const fixedModuleValuesUseConstantCase = Task.make({
  name: "no-loose-literal-constants rejects module constants bound to fixed literals that are not CAPITAL_SNAKE_CASE",
  run: checkRuleOutput("fixedModuleValuesUseConstantCase", [
    {
      rule: "no-loose-literal-constants",
      valid: [
        "const WORKER_STOP_TIMEOUT = 5000;",
        'export const PACKAGE_NAME = "@sshkeda/check";',
        "const RETRIES_2 = 2;",
        'const LIMITS = { retries: 3, names: ["a"] } as const;',
        "const OFFSETS = [-1, 1] as const satisfies ReadonlyArray<number>;",
        'import { Context, Effect, Layer, Schema } from "effect"; const workerPool = Effect.succeed(1); const Payload = Schema.Struct({}); const live = Layer.empty;',
        "const run = () => 1;",
        "const handler = function () {};",
        "class Store {}",
        "const Store = class {};",
        `const label = \`worker \${id}\`;`,
        "const now = Date.now();",
        "const pattern = /a/;",
        "const { timeout } = { timeout: 1 };",
        "let timeout = 1;",
        "function run() { const timeout = 1; return timeout; }",
        "const settings = { retries: count } as const;",
        "const settings = { run() {} } as const;",
        "const settings = { ...defaults } as const;",
      ],
      invalid: [
        withExpectedDiagnostics(
          "const workerStopTimeout = 5000;",
          "const workerStopTimeout is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          'export const packageName = "@sshkeda/check";',
          "const packageName is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          "const verbose = true;",
          "const verbose is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics("const offset = -1;", "const offset is not in CAPITAL_SNAKE_CASE"),
        withExpectedDiagnostics("const big = 10n;", "const big is not in CAPITAL_SNAKE_CASE"),
        withExpectedDiagnostics(
          "const greeting = `hello`;",
          "const greeting is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          'const limits = { retries: 3, names: ["a"] } as const;',
          "const limits is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          "const offsets = [-1, 1] as const satisfies ReadonlyArray<number>;",
          "const offsets is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          'const kind = "worker" as const;',
          "const kind is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics("const Timeout = 1;", "const Timeout is not in CAPITAL_SNAKE_CASE"),
        withExpectedDiagnostics(
          "const nothing = null;",
          "const nothing is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          "const missing = undefined;",
          "const missing is not in CAPITAL_SNAKE_CASE",
        ),
        withExpectedDiagnostics(
          "const worker_stop_timeout = 1;",
          "const worker_stop_timeout is not in CAPITAL_SNAKE_CASE",
        ),
      ],
    },
  ]),
});

export const dataConstantsEndInAsConst = Task.make({
  name: "no-loose-literal-constants requires as const on module constants that hold only fixed array or object data, and leaves computed values, scalars and local constants alone",
  run: checkRuleOutput("dataConstantsEndInAsConst", [
    {
      rule: "no-loose-literal-constants",
      valid: [
        'const NAMES = ["a", "b"] as const;',
        "export const LIMITS = { retries: 3, offsets: [-1, 1] } as const;",
        'const KINDS = ["a", "b"] as const satisfies ReadonlyArray<string>;',
        "const EMPTY = [] as const;",
        "const ITEMS = [compute()];",
        "const SETTINGS = { retries: count };",
        "const SETTINGS = { run() {} };",
        "const SETTINGS = { ...DEFAULTS };",
        "const SETTINGS = { [KEY]: 1 };",
        "const PATTERNS = [/a/];",
        `const LABELS = [\`worker \${id}\`];`,
        "const NAMES = new Set(['a']);",
        "function run() { const names = ['a']; return names; }",
        "let names = ['a'];",
        'const NAMES = ["a"] as const; const run = (take: (names: Array<string>) => void) => take([...NAMES]);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'const NAMES = ["a", "b"];',
          "const NAMES does not end in as const",
        ),
        withExpectedDiagnostics(
          "export const LIMITS = { retries: 3, verbose: true, big: 10n, offsets: [-1, 1] };",
          "const LIMITS does not end in as const",
        ),
        withExpectedDiagnostics(
          "const GREETINGS = [`hello`];",
          "const GREETINGS does not end in as const",
        ),
        withExpectedDiagnostics(
          'const KINDS = ["a", "b"] satisfies ReadonlyArray<string>;',
          "const KINDS does not end in as const",
        ),
        withExpectedDiagnostics("const EMPTY = [];", "const EMPTY does not end in as const"),
        withExpectedDiagnostics("const OPTIONS = {};", "const OPTIONS does not end in as const"),
        withExpectedDiagnostics(
          "const NOTHING = { value: null };",
          "const NOTHING does not end in as const",
        ),
        withExpectedDiagnostics(
          "const GAPS = [undefined, 1];",
          "const GAPS does not end in as const",
        ),
        withExpectedDiagnostics(
          'const NESTED = { inner: { names: ["a"] } };',
          "const NESTED does not end in as const",
        ),
      ],
    },
  ]),
});

export const literalConstantsUseSatisfies = Task.make({
  name: "no-loose-literal-constants reports a type annotation on an object or array literal constant at any scope, except an empty mutable accumulator annotated Array, T[], Record or an object type literal",
  run: checkRuleOutput("literalConstantsUseSatisfies", [
    {
      rule: "no-loose-literal-constants",
      valid: [
        "const LIMITS = { retries: 3 } as const satisfies Readonly<Record<string, number>>;",
        "const items: Array<string> = [];",
        "const items: string[] = [];",
        "const lookup: Record<string, number> = {};",
        "const lookup: { [key: string]: number } = {};",
        "const run = () => { const items: Array<string> = []; return items; };",
        "let limits: Limits = { retries: 3 };",
        "const limit: number = compute();",
      ],
      invalid: [
        withExpectedDiagnostics(
          "const settings = () => { const names: Names = ['a']; return names; };",
          "const names has a type annotation",
        ),
        withExpectedDiagnostics(
          "const SETTINGS: Settings = { retries: count };",
          "const SETTINGS has a type annotation",
        ),
        withExpectedDiagnostics(
          "const EMPTY: ReadonlyArray<string> = [];",
          "const EMPTY has a type annotation and does not end in as const",
        ),
        withExpectedDiagnostics(
          "const EMPTY: readonly string[] = [];",
          "const EMPTY has a type annotation and does not end in as const",
        ),
        withExpectedDiagnostics(
          "const EMPTY: Readonly<Record<string, number>> = {};",
          "const EMPTY has a type annotation and does not end in as const",
        ),
        withExpectedDiagnostics(
          "const EMPTY: Array<string> = [] as const;",
          "const EMPTY has a type annotation",
        ),
        withExpectedDiagnostics(
          "const run = () => { const none: ReadonlyArray<string> = []; return none; };",
          "const none has a type annotation",
        ),
      ],
    },
  ]),
});

export const eachLooseConstantIsReportedOnce = Task.make({
  name: "a constant that breaks several literal rules gets one report naming every fix",
  run: checkRuleOutput("eachLooseConstantIsReportedOnce", [
    {
      rule: "no-loose-literal-constants",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          "const lookup: Readonly<Record<string, number>> = { a: 1 };",
          "const lookup has a type annotation, is not in CAPITAL_SNAKE_CASE and does not end in as const",
        ),
        withExpectedDiagnostics(
          "const names = ['a'];",
          "const names is not in CAPITAL_SNAKE_CASE and does not end in as const",
        ),
        withExpectedDiagnostics(
          "const NAMES: ReadonlyArray<string> = ['a', 'b'];",
          "const NAMES has a type annotation and does not end in as const",
        ),
      ],
    },
  ]),
});
