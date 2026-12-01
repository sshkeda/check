import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

const DUAL_SIGNATURES = `{ (that: number): (self: number) => number; (self: number, that: number): number }`;

export const realDualSignatures = Task.make({
  name: "no-overloads permits the signatures of Effect Function.dual by binding",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/direct.ts": `import { Function } from "effect";
export const sum: ${DUAL_SIGNATURES} = Function.dual(2, (self, that) => self + that);`,
        "src/aliased.ts": `import { dual as makeDual } from "effect/Function";
const fromEffect = makeDual;
export const sum: ${DUAL_SIGNATURES} = fromEffect(2, (self, that) => self + that);`,
        "src/lookalike.ts": `const dual = <Value>(value: Value) => value;
export const sum: ${DUAL_SIGNATURES} = dual((value: never) => value);`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("sshkeda(no-overloads)"))).toEqual([
      "error: [oxlint] src/lookalike.ts:2:21: sshkeda(no-overloads): the call signature is overloaded",
      "error: [oxlint] src/lookalike.ts:2:63: sshkeda(no-overloads): the call signature is overloaded",
    ]);
  }),
});

export const typesAreDerivedInline = Task.make({
  name: "no-type-declarations rejects every type alias, interface, enum, namespace, ambient module and declare global, while inline annotations, derived types and classes stay allowed",
  run: checkRuleOutput("typesAreDerivedInline", [
    {
      rule: "no-type-declarations",
      valid: [
        'import { Schema } from "effect"; const Payload = Schema.Struct({ id: Schema.String }); const read = (payload: typeof Payload.Type) => payload.id;',
        "const make = () => ({ id: 1 }); const keep = (made: ReturnType<typeof make>) => made.id;",
        "const run = (first: string) => first; const again = (value: Parameters<typeof run>[0]) => value;",
        "const LIMITS = { retries: 3 } as const; const limit = (name: keyof typeof LIMITS) => LIMITS[name];",
        "const values: ReadonlyArray<{ readonly id: number }> = [];",
        "class Store { readonly items = new Map<string, number>(); }",
        'import type { Effect } from "effect"; const value = (effect: Effect.Effect<number>) => effect;',
        "abstract class Base { abstract run(): void; stop() {} }",
        'import { Schema } from "effect"; export class Category extends Schema.Class<Category>("Category")({ name: Schema.String, children: Schema.Array(Schema.suspend((): Schema.Codec<Category> => Category)) }) {}',
      ],
      invalid: [
        withExpectedDiagnostics("type Shape = { readonly id: number };", "type Shape is declared"),
        withExpectedDiagnostics('export type Kind = "a" | "b";', "type Kind is declared"),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; const Payload = Schema.Struct({}); export type Payload = typeof Payload.Type;',
          "type Payload is declared",
        ),
        withExpectedDiagnostics(
          "type Box<Content> = { readonly content: Content };",
          "type Box is declared",
        ),
        withExpectedDiagnostics(
          "interface Shape { readonly id: number }",
          "interface Shape is declared",
        ),
        withExpectedDiagnostics(
          "export interface Bag extends Map<string, string> {}",
          "interface Bag is declared",
        ),
        withExpectedDiagnostics(
          'declare module "assets" { interface Asset { readonly url: string } }',
          'declare module "assets" is declared',
          "interface Asset is declared",
        ),
        {
          code: 'declare module "assets";',
          filename: "assets.d.ts",
          errors: ['declare module "assets" is declared'],
        },
        withExpectedDiagnostics(
          "export const COUNT = 1; declare global { var count: number }",
          "declare global is declared",
        ),
        withExpectedDiagnostics(
          "export namespace Shapes { export const SIZE = 1; }",
          "namespace Shapes is declared",
        ),
        withExpectedDiagnostics("enum Kind { A, B }", "enum Kind is declared"),
        withExpectedDiagnostics("export const enum Kind { A = 'a' }", "enum Kind is declared"),
        {
          code: "type Shape = { readonly id: number };",
          filename: "shapes.d.ts",
          errors: ["type Shape is declared"],
        },
      ],
    },
  ]),
});

export const overloadsAreSeparateFunctions = Task.make({
  name: "no-overloads groups bodiless signatures and implementations by name within each container and rejects every signature that shares its name, so one signature before its implementation is rejected too, while a lone ambient signature stays allowed",
  run: checkRuleOutput("overloadsAreSeparateFunctions", [
    {
      rule: "no-overloads",
      valid: [
        "function parse(text: string) { return text; }",
        "const parseText = (text: string) => text; const parseCount = (count: number) => count;",
        "declare function external(value: string): string;",
        "class Reader { read(text: string) { return text; } }",
        "abstract class Reader { abstract read(text: string): string; }",
        "declare class Reader { read(text: string): string; write(text: string): void; static read(): Reader; }",
        {
          code: "export declare class Reader { read(text: string): string; }",
          filename: "reader.d.ts",
        },
        "declare class Box { get value(): number; set value(next: number); }",
        "const read: { (text: string): string } = (text) => text;",
        "const reader: { read(text: string): string; write(text: string): void } = { read: (text) => text, write: () => {} };",
        "function outer() { function inner(text: string) { return text; } return inner; } declare function inner(count: number): number;",
        "class Box { get value() { return 1; } set value(next: number) {} }",
        'declare module "reader" { function read(text: string): string; }',
        "abstract class Reader { abstract read(text: string): string; write(text: string) { return text; } }",
      ],
      invalid: [
        withExpectedDiagnostics(
          "function parse(text: string): string; function parse(input: string) { return input; }",
          "parse is overloaded",
        ),
        withExpectedDiagnostics(
          "export function parse(text: string): string; export function parse(input: string) { return input; }",
          "parse is overloaded",
        ),
        withExpectedDiagnostics(
          "export default function parse(text: string): string; export default function parse(input: string) { return input; }",
          "parse is overloaded",
        ),
        withExpectedDiagnostics(
          "export default function (text: string): string; export default function (input: string) { return input; }",
          "the default export is overloaded",
        ),
        withExpectedDiagnostics(
          "declare function parse(text: string): string; function parse(input: string) { return input; }",
          "parse is overloaded",
        ),
        withExpectedDiagnostics(
          "function outer() { function inner(text: string): string; function inner(input: string) { return input; } return inner; }",
          "inner is overloaded",
        ),
        withExpectedDiagnostics(
          "namespace Shapes { export function area(side: number): number; export function area(side: number) { return side * side; } }",
          "area is overloaded",
        ),
        withExpectedDiagnostics(
          "class Reader { read(text: string): string; read(input: string) { return input; } }",
          "read is overloaded",
        ),
        withExpectedDiagnostics(
          "class Reader { static read(text: string): Reader; static read(input: string) { return new Reader(); } read() {} }",
          "static read is overloaded",
        ),
        withExpectedDiagnostics(
          "class Reader { constructor(text: string); constructor(readonly input: string) {} }",
          "the constructor is overloaded",
        ),
        withExpectedDiagnostics(
          "function parse(text: string): string; function parse(count: number): number; function parse(input: string | number) { return input; }",
          "parse is overloaded",
          "parse is overloaded",
        ),
        withExpectedDiagnostics(
          "declare function parse(text: string): string; declare function parse(count: number): number;",
          "parse is overloaded",
          "parse is overloaded",
        ),
        {
          code: "export declare function parse(text: string): string; export declare function parse(count: number): number;",
          filename: "parse.d.ts",
          errors: ["parse is overloaded", "parse is overloaded"],
        },
        withExpectedDiagnostics(
          "class Reader { read(text: string): string; read(count: number): number; read(input: string | number) { return input; } }",
          "read is overloaded",
          "read is overloaded",
        ),
        withExpectedDiagnostics(
          "declare class Reader { read(text: string): string; read(count: number): number; }",
          "read is overloaded",
          "read is overloaded",
        ),
        withExpectedDiagnostics(
          "const parse: { (text: string): string; (count: number): number } = (input: never) => input;",
          "the call signature is overloaded",
          "the call signature is overloaded",
        ),
        withExpectedDiagnostics(
          "const reader: { read(text: string): string; read(count: number): number } = { read: (input: never) => input };",
          "read is overloaded",
          "read is overloaded",
        ),
        withExpectedDiagnostics(
          "namespace Shapes { declare function area(side: number): number; declare function area(width: number, height: number): number; }",
          "area is overloaded",
          "area is overloaded",
        ),
      ],
    },
  ]),
});
