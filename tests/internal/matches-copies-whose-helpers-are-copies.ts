import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";

const inOut = [
  'import type * as core from "../core/index.ts";',
  'import { clone } from "../core/util.ts";',
  "",
  'function withChecks(side: core.$ZodType, checks: core.$ZodTypeDef["checks"]): core.$ZodType {',
  "  return checks === undefined ? side : clone(side, checks);",
  "}",
  "function outSide(def: core.$ZodPipeDef): core.$ZodType {",
  "  return withChecks(def.out, def.checks);",
  "}",
  "function inSide(def: core.$ZodPipeDef): core.$ZodType {",
  '  return def.in._zod.traits.has("$ZodTransform") ? outSide(def) : def.in;',
  "}",
  "export const input = (def: core.$ZodPipeDef) => inSide(def);",
  "",
].join("\n");

const orders = (market: string, title: string) =>
  [
    'import type { Upbit } from "upbit";',
    "",
    `const MARKET = "${market}";`,
    "function _divider(title: string): void {",
    "  console.log(title);",
    "}",
    "async function _currentPrice(client: Upbit): Promise<number> {",
    "  const tickers = await client.tickers.listByTradingPairs({ markets: MARKET });",
    "  return Number.parseFloat(tickers[0].trade_price);",
    "}",
    "async function checkOrderChance(client: Upbit): Promise<void> {",
    `  _divider("${title}");`,
    "  const chance = await client.orders.retrieveChance({ market: MARKET });",
    `  console.log(\`  Market: \${MARKET}\`, chance);`,
    "}",
    "export const run = (client: Upbit) => [_currentPrice(client), checkOrderChance(client)];",
    "",
  ].join("\n");

const mutual = [
  "const even = (count: number): boolean => (count === 0 ? true : odd(count - 1));",
  "const odd = (count: number): boolean => (count === 0 ? false : even(count - 1));",
  "export const isEven = (count: number) => even(count);",
  "",
].join("\n");

export const matchesCopiesWhoseHelpersAreCopies = Task.make({
  name: "check lists exact function copies whose module constants and helpers are exact copies, follows mutual recursion and module lets with the same initializer, and keeps apart copies that read a different constant, a different import or a different cycle",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["duplicate-functions"],
      files: {
        "src/v4/core/util.ts":
          "export const clone = <Value>(value: Value, checks: unknown) => [value, checks];\n",
        "src/v4/classic/in-out.ts": inOut,
        "src/v4/mini/in-out.ts": inOut,
        "examples/dca.ts": orders("SGD-BTC", "1. Order Conditions"),
        "examples/tp-sl.ts": orders("SGD-BTC", "1. Order Conditions"),
        "examples/dca-kr.ts": orders("KRW-BTC", "1. 주문 가능 정보"),
        "examples/tp-sl-kr.ts": orders("KRW-BTC", "1. 주문 가능 정보"),
        "src/jsx/base.ts":
          "let nameSpaceContext: string | undefined = undefined;\nexport const getNameSpaceContext = () => nameSpaceContext;\n",
        "src/jsx/dom/render.ts":
          "let nameSpaceContext: string | undefined = undefined;\nexport const getNameSpaceContext = () => nameSpaceContext;\n",
        "tests/v3/promise.ts":
          'import * as z from "zod/v3";\nconst promSchema = z.promise(z.number());\nexport const bad = () => promSchema.parse(1);\n',
        "tests/v4/promise.ts":
          'import * as z from "zod/v4";\nconst promSchema = z.promise(z.number());\nexport const bad = () => promSchema.parse(1);\n',
        "src/smtp/mime.ts": `const formatAddress = (address: string): string => {\n  return \`<\${address}>\`;\n};\nexport const formatAddressList = (addresses: readonly string[]): string =>\n  addresses.map(formatAddress).join(", ");\n`,
        "src/providers/mailbreeze.ts":
          'const formatAddress = (address: string): string => address;\nexport const formatAddressList = (addresses: readonly string[]): string =>\n  addresses.map(formatAddress).join(", ");\n',
        "src/cycles/first.ts": mutual,
        "src/cycles/second.ts": mutual,
        "src/cycles/third.ts": mutual.replace("? false :", "? true :"),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "duplicate-functions": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [duplicate-functions] examples/dca-kr.ts:4: DuplicateFunction: _divider has exact copies in examples/dca.ts:4, examples/tp-sl-kr.ts:4, and examples/tp-sl.ts:4",
        "error: [duplicate-functions] examples/dca-kr.ts:7: DuplicateFunction: _currentPrice has an exact copy in examples/tp-sl-kr.ts:7",
        "error: [duplicate-functions] examples/dca-kr.ts:11: DuplicateFunction: checkOrderChance has an exact copy in examples/tp-sl-kr.ts:11",
        "error: [duplicate-functions] examples/dca-kr.ts:16: DuplicateFunction: run has an exact copy in examples/tp-sl-kr.ts:16",
        "error: [duplicate-functions] examples/dca.ts:7: DuplicateFunction: _currentPrice has an exact copy in examples/tp-sl.ts:7",
        "error: [duplicate-functions] examples/dca.ts:11: DuplicateFunction: checkOrderChance has an exact copy in examples/tp-sl.ts:11",
        "error: [duplicate-functions] examples/dca.ts:16: DuplicateFunction: run has an exact copy in examples/tp-sl.ts:16",
        "error: [duplicate-functions] src/cycles/first.ts:1: DuplicateFunction: even has an exact copy in src/cycles/second.ts:1",
        "error: [duplicate-functions] src/cycles/first.ts:2: DuplicateFunction: odd has an exact copy in src/cycles/second.ts:2",
        "error: [duplicate-functions] src/cycles/first.ts:3: DuplicateFunction: isEven has an exact copy in src/cycles/second.ts:3",
        "error: [duplicate-functions] src/jsx/base.ts:2: DuplicateFunction: getNameSpaceContext has an exact copy in src/jsx/dom/render.ts:2",
        "error: [duplicate-functions] src/v4/classic/in-out.ts:4: DuplicateFunction: withChecks has an exact copy in src/v4/mini/in-out.ts:4",
        "error: [duplicate-functions] src/v4/classic/in-out.ts:7: DuplicateFunction: outSide has an exact copy in src/v4/mini/in-out.ts:7",
        "error: [duplicate-functions] src/v4/classic/in-out.ts:10: DuplicateFunction: inSide has an exact copy in src/v4/mini/in-out.ts:10",
        "error: [duplicate-functions] src/v4/classic/in-out.ts:13: DuplicateFunction: input has an exact copy in src/v4/mini/in-out.ts:13",
      ],
    });
  }),
});
