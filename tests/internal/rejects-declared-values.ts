import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const declaredValuesAreRefused = Task.make({
  name: "no-declared-values refuses a const, let, var, function, class or class field declared with declare, a class field asserted with !, or anything inside a declare global, module or namespace block, and every value in a declaration file, while implemented values and fields, overload-free functions and type-only declarations are left alone",
  run: checkRuleOutput("declaredValuesAreRefused", [
    {
      rule: "no-declared-values",
      valid: [
        "export const PORT = 80;",
        "export function isPort(value: number) { return value === 80; }",
        "export class Port { private readonly brand: 80 | undefined = undefined; }",
        'declare module "assets";',
        { code: "export {};", filename: "globals.d.ts" },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import type { Predicate } from "effect"; export declare const isPort: Predicate.Refinement<unknown, 80>;',
          "isPort is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "declare let count: number;",
          "count is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "declare var count: number;",
          "count is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export declare function isPort(value: unknown): boolean;",
          "isPort is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export declare class Port {}",
          "Port is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export default 1; declare global { var count: number }",
          "count is declared without an implementation",
        ),
        withExpectedDiagnostics(
          'declare module "ports" { export const PORT: 80; }',
          "PORT is declared without an implementation",
        ),
        withExpectedDiagnostics(
          'declare module "ports" { export function isPort(value: unknown): boolean; }',
          "isPort is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "declare namespace Ports { const PORT: 80; }",
          "PORT is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export class Port { declare public readonly value: 80; }",
          "value is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export class Port { declare private readonly brand: 80; }",
          "brand is declared without an implementation",
        ),
        withExpectedDiagnostics(
          'export class Port { declare readonly ["value"]: 80; }',
          "value is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export declare const isText: (value: number | string) => value is string;",
          "isText is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export class Served<Success> { declare private readonly servedValue: Success; }",
          "servedValue is declared without an implementation",
        ),
        withExpectedDiagnostics(
          "export class Store { public readonly size!: number; }",
          "size is declared without an implementation",
        ),
        {
          code: "export const PORT: 80;",
          filename: "ports.d.ts",
          errors: ["PORT is declared without an implementation"],
        },
        {
          code: "export function isPort(value: unknown): boolean;",
          filename: "ports.d.mts",
          errors: ["isPort is declared without an implementation"],
        },
      ],
    },
  ]),
});
