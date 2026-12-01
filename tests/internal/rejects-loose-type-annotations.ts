import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const unknownStaysOutOfSignatures = Task.make({
  name: "no-unknown-boundaries rejects unknown parameters and exported unknown returns, and leaves type aliases to no-type-declarations",
  run: checkRuleOutput("unknownStaysOutOfSignatures", [
    {
      rule: "no-unknown-boundaries",
      valid: [
        "const run = (value: string) => value;",
        'import { Schema } from "effect"; const read = (input: unknown) => Schema.decodeUnknownSync(Payload)(input);',
        'import { Schema } from "effect"; const isPayload = (input: unknown) => Schema.is(Payload)(input);',
        'import { Effect } from "effect"; Effect.tryPromise({ try: load, catch: (cause: unknown) => new LoadFailed({ cause }) });',

        "const read = (): unknown => 1;",
        "type Payload = { readonly value: unknown };",
        "type Payload = unknown;",
        "const values: ReadonlyArray<unknown> = [];",
      ],
      invalid: [
        withExpectedDiagnostics(
          "promise.catch((cause: unknown) => cause);",
          "parameter cause is typed unknown",
        ),
        withExpectedDiagnostics(
          "const run = (value: unknown) => value;",
          "parameter value is typed unknown",
        ),
        withExpectedDiagnostics(
          "function run(value: unknown) {}",
          "parameter value is typed unknown",
        ),
        withExpectedDiagnostics(
          "class Store { constructor(value: unknown) {} }",
          "parameter value is typed unknown",
        ),
        withExpectedDiagnostics(
          'import { Schema } from "effect"; const read = (input: unknown) => [input, Schema.decodeUnknownSync(Payload)(input)];',
          "parameter input is typed unknown",
        ),
        withExpectedDiagnostics(
          "const handle = (cause: unknown) => cause;",
          "parameter cause is typed unknown",
        ),
        withExpectedDiagnostics("export const read = (): unknown => 1;", "read returns unknown"),
        withExpectedDiagnostics("function read(): unknown { return 1; }", "read returns unknown"),
        withExpectedDiagnostics("declare function read(): unknown;", "read returns unknown"),
      ],
    },
  ]),
});

export const exportedMembersKeepUnknownOutOfTheirReturns = Task.make({
  name: "no-unknown-boundaries rejects unknown returns of methods and function members of exported classes and objects, naming the member, while private members and members of unexported classes and objects pass",
  run: checkRuleOutput("exportedMembersKeepUnknownOutOfTheirReturns", [
    {
      rule: "no-unknown-boundaries",
      valid: [
        "class Store { read(): unknown { return 1; } }",
        "export class Store { private read(): unknown { return 1; } }",
        "export class Store { #read(): unknown { return 1; } }",
        "const STORE = { read(): unknown { return 1; } };",
        "export const STORE = { read(): string { return 'a'; } };",
      ],
      invalid: [
        withExpectedDiagnostics(
          "export class Store { read(): unknown { return 1; } }",
          "read returns unknown",
        ),
        withExpectedDiagnostics(
          "export default class { get value(): unknown { return 1; } }",
          "value returns unknown",
        ),
        withExpectedDiagnostics(
          "export class Store { load = (): unknown => 1; }",
          "load returns unknown",
        ),
        withExpectedDiagnostics(
          "export const Store = class { read(): unknown { return 1; } };",
          "read returns unknown",
        ),
        withExpectedDiagnostics(
          "export const STORE = { read(): unknown { return 1; } };",
          "read returns unknown",
        ),
        withExpectedDiagnostics(
          "export const STORE = { load: (): unknown => 1 };",
          "load returns unknown",
        ),
        withExpectedDiagnostics(
          "export default { 'load-all': function (): unknown { return 1; } };",
          "load-all returns unknown",
        ),
      ],
    },
  ]),
});
