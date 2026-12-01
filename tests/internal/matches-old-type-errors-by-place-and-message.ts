import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import {
  candidatesBrokenBy,
  countViolations,
} from "../../src/lib/tasks/lib/detect-inferrable-annotations/internal/find-inferrable-annotations.ts";
import { ALCHEMY_MESSAGES_PRINTED_IN_TWO_ORDERS } from "../shared/alchemy-message-pairs.ts";
import { checkOutput } from "../shared/check-output.ts";

const ANNOTATED = `const total: number = [1].length;
export const doubled = [1].map((value): number => value * 2);
declare const choice: "a" | "b";
declare const takesNumber: (value: number) => void;
takesNumber(choice);
`;

const STRIPPED = `const total = [1].length;
export const doubled = [1].map((value) => value * 2);
declare const choice: "a" | "b";
declare const takesNumber: (value: number) => void;
takesNumber(choice);
`;

const UNTOUCHED = `declare const takesNumber: (value: number) => void;
declare const choice: "a" | "b";
takesNumber(choice);
takesNumber(missing);
takesNumber(missing);
takesNumber(missing);
`;

const A_B_ARGUMENT = `Argument of type '"a" | "b"' is not assignable to parameter of type 'number'.`;
const B_A_ARGUMENT = `Argument of type '"b" | "a"' is not assignable to parameter of type 'number'.`;
const A_C_ARGUMENT = `Argument of type '"a" | "c"' is not assignable to parameter of type 'number'.`;
const MISSING_NAME = "Cannot find name 'missing'.";
const OLD_FAILURE = `Type '{ oldFailure: 1; }' is missing the following properties from type 'Date': toDateString, toTimeString, toLocaleDateString, toLocaleTimeString, and 38 more.`;
const NEW_FAILURE = `Type '{ newFailure: 1; }' is missing the following properties from type 'Date': toDateString, toTimeString, toLocaleDateString, toLocaleTimeString, and 38 more.`;
const DRIFT_EVENT = `Argument of type '{ type: "apply.resource.status"; fqn: string; status: "fail"; message: string | undefined; }' is not assignable to parameter of type`;
const DRIFT_BASELINE = `${DRIFT_EVENT} '{ readonly type: "apply.resource.note"; readonly message: string; readonly kind?: "output" | "status"; } | { readonly type: "apply.resource.status"; readonly status: "created" | "fail"; readonly message?: string; } | { readonly type: "plan.phase"; readonly phase: "computing-plan" | "plan-ready"; }'.`;
const DRIFT_STRIPPED = `${DRIFT_EVENT} '{ readonly type: "plan.phase"; readonly phase: "computing-plan" | "plan-ready"; } | { readonly type: "apply.resource.note"; readonly message: string; readonly kind?: "output" | "status"; } | { readonly type: "apply.resource.status"; readonly status: "created" | "fail"; readonly message?: string; }'.`;
const NESTED_BASELINE = `Type 'Promise<{ kind: "a" | "b"; items: readonly (Date | string)[]; }>' is not assignable to type 'Map<"x" | "y", { value: number | null; }>'.`;
const NESTED_STRIPPED = `Type 'Promise<{ kind: "b" | "a"; items: readonly (string | Date)[]; }>' is not assignable to type 'Map<"y" | "x", { value: null | number; }>'.`;
const FIRST_AT_ONE_PLACE = `Type '"a" | "b"' is not assignable to type 'number'.`;
const SECOND_AT_ONE_PLACE = `Type 'string | boolean' is not assignable to type 'number'.`;
const SECOND_REORDERED = `Type 'boolean | string' is not assignable to type 'number'.`;
const SECOND_CHANGED = `Type 'string | bigint' is not assignable to type 'number'.`;
const DRIFT_AT = 40;
const NESTED_AT = 80;
const CHANGED_AT = 120;
const SHARED_AT = 160;
const NOT_ASSIGNABLE = 2345;
const NOT_FOUND = 2304;
const WRONG_TYPE = 2322;
const MISSING_PROPERTIES = 2740;

const endOf = (text: string, part: string) => text.indexOf(part) + part.length;

const total = {
  name: "total",
  edit: {
    start: endOf(ANNOTATED, "const total"),
    end: endOf(ANNOTATED, ": number"),
    replacement: "",
  },
};
const doubled = {
  name: "doubled",
  edit: {
    start: endOf(ANNOTATED, "((value"),
    end: endOf(ANNOTATED, "): number"),
    replacement: ")",
  },
};
const ELSEWHERE = { name: "elsewhere", edit: { start: 6, end: 14, replacement: "" } } as const;
const candidatesOfFile = new Map([
  ["annotated.ts", [total, doubled]],
  ["elsewhere.ts", [ELSEWHERE]],
]);
const removable = [total, doubled, ELSEWHERE];

const FIRST_MISSING = UNTOUCHED.indexOf("missing");
const SECOND_MISSING = UNTOUCHED.indexOf("missing", FIRST_MISSING + 1);
const THIRD_MISSING = UNTOUCHED.indexOf("missing", SECOND_MISSING + 1);

const typeError = (code: number, position: number, text: string) => ({ code, pos: position, text });

const baseline = countViolations([
  {
    fileName: "annotated.ts",
    violations: [
      typeError(NOT_ASSIGNABLE, ANNOTATED.indexOf("choice)"), A_B_ARGUMENT),
      typeError(MISSING_PROPERTIES, ANNOTATED.indexOf("value * 2"), OLD_FAILURE),
    ],
  },
  {
    fileName: "drift.ts",
    violations: [
      typeError(NOT_ASSIGNABLE, DRIFT_AT, DRIFT_BASELINE),
      typeError(WRONG_TYPE, NESTED_AT, NESTED_BASELINE),
      typeError(NOT_ASSIGNABLE, CHANGED_AT, A_B_ARGUMENT),
      typeError(WRONG_TYPE, SHARED_AT, FIRST_AT_ONE_PLACE),
      typeError(WRONG_TYPE, SHARED_AT, SECOND_AT_ONE_PLACE),
    ],
  },
  {
    fileName: "untouched.ts",
    violations: [
      typeError(NOT_ASSIGNABLE, UNTOUCHED.indexOf("choice)"), A_B_ARGUMENT),
      typeError(NOT_FOUND, FIRST_MISSING, MISSING_NAME),
      typeError(NOT_FOUND, SECOND_MISSING, MISSING_NAME),
    ],
  },
]);

const oldUntouchedError = typeError(NOT_ASSIGNABLE, UNTOUCHED.indexOf("choice)"), B_A_ARGUMENT);
const oldShiftedError = typeError(NOT_ASSIGNABLE, STRIPPED.indexOf("choice)"), B_A_ARGUMENT);
const oldUntouchedErrorAsPrinted = typeError(
  NOT_ASSIGNABLE,
  UNTOUCHED.indexOf("choice)"),
  A_B_ARGUMENT,
);
const oldShiftedErrorAsPrinted = typeError(
  NOT_ASSIGNABLE,
  STRIPPED.indexOf("choice)"),
  A_B_ARGUMENT,
);

const neededWith = (violationsOfFiles: Parameters<typeof candidatesBrokenBy>[1]) =>
  [...candidatesBrokenBy(baseline, violationsOfFiles, candidatesOfFile, removable)].map(
    ({ name }) => name,
  );

export const matchesOldTypeErrorsByPlaceAndMessage = Task.make({
  name: "inferrable-annotations matches a type error of the stripped program to the original by file, code, position and exact message, so one that sits after a stripped annotation stays old, and one at a new position, with another message at the same position or with its unions printed in another order keeps annotations",
  run: Effect.sync(() => {
    expect(
      ANNOTATED.slice(0, total.edit.start) +
        ANNOTATED.slice(total.edit.end, doubled.edit.start) +
        doubled.edit.replacement +
        ANNOTATED.slice(doubled.edit.end),
    ).toEqual(STRIPPED);
    expect({
      reorderedUnion: neededWith([{ fileName: "untouched.ts", violations: [oldUntouchedError] }]),
      newPositionWithoutCandidates: neededWith([
        {
          fileName: "untouched.ts",
          violations: [
            typeError(NOT_FOUND, FIRST_MISSING, MISSING_NAME),
            typeError(NOT_FOUND, SECOND_MISSING, MISSING_NAME),
            typeError(WRONG_TYPE, UNTOUCHED.indexOf("takesNumber"), "Type is wrong."),
          ],
        },
      ]),
      shiftedAfterStrippedAnnotations: neededWith([
        { fileName: "annotated.ts", violations: [oldShiftedError] },
      ]),
      newErrorWithCandidates: neededWith([
        {
          fileName: "annotated.ts",
          violations: [
            oldShiftedError,
            typeError(WRONG_TYPE, STRIPPED.indexOf("value * 2"), "Type is wrong."),
          ],
        },
      ]),
      sameCodeAtAnotherPosition: neededWith([
        {
          fileName: "untouched.ts",
          violations: [
            typeError(NOT_FOUND, SECOND_MISSING, MISSING_NAME),
            typeError(NOT_FOUND, THIRD_MISSING, MISSING_NAME),
          ],
        },
      ]),
      otherMessageAtTheSamePlace: neededWith([
        {
          fileName: "annotated.ts",
          violations: [
            oldShiftedError,
            typeError(MISSING_PROPERTIES, STRIPPED.indexOf("value * 2"), NEW_FAILURE),
          ],
        },
      ]),
      sameMessageAfterTheStrippedAnnotations: neededWith([
        {
          fileName: "annotated.ts",
          violations: [
            oldShiftedError,
            typeError(MISSING_PROPERTIES, STRIPPED.indexOf("value * 2"), OLD_FAILURE),
          ],
        },
      ]),
      alchemyUnionInAnotherOrder: neededWith([
        { fileName: "drift.ts", violations: [typeError(NOT_ASSIGNABLE, DRIFT_AT, DRIFT_STRIPPED)] },
      ]),
      nestedUnionsInAnotherOrder: neededWith([
        { fileName: "drift.ts", violations: [typeError(WRONG_TYPE, NESTED_AT, NESTED_STRIPPED)] },
      ]),
      changedUnionMember: neededWith([
        { fileName: "drift.ts", violations: [typeError(NOT_ASSIGNABLE, CHANGED_AT, A_C_ARGUMENT)] },
      ]),
      twoOldErrorsAtOnePlace: neededWith([
        {
          fileName: "drift.ts",
          violations: [
            typeError(WRONG_TYPE, SHARED_AT, SECOND_REORDERED),
            typeError(WRONG_TYPE, SHARED_AT, FIRST_AT_ONE_PLACE),
          ],
        },
      ]),
      oneOfTwoErrorsAtOnePlaceChanged: neededWith([
        {
          fileName: "drift.ts",
          violations: [
            typeError(WRONG_TYPE, SHARED_AT, FIRST_AT_ONE_PLACE),
            typeError(WRONG_TYPE, SHARED_AT, SECOND_CHANGED),
          ],
        },
      ]),
      sameTextInAnUntouchedFile: neededWith([
        { fileName: "untouched.ts", violations: [oldUntouchedErrorAsPrinted] },
      ]),
      sameTextAfterTheStrippedAnnotations: neededWith([
        { fileName: "annotated.ts", violations: [oldShiftedErrorAsPrinted] },
      ]),
      sameMessagesAfterTheStrippedAnnotations: neededWith([
        {
          fileName: "annotated.ts",
          violations: [
            oldShiftedErrorAsPrinted,
            typeError(MISSING_PROPERTIES, STRIPPED.indexOf("value * 2"), OLD_FAILURE),
          ],
        },
      ]),
      alchemyUnionInTheSameOrder: neededWith([
        { fileName: "drift.ts", violations: [typeError(NOT_ASSIGNABLE, DRIFT_AT, DRIFT_BASELINE)] },
      ]),
      nestedUnionsInTheSameOrder: neededWith([
        { fileName: "drift.ts", violations: [typeError(WRONG_TYPE, NESTED_AT, NESTED_BASELINE)] },
      ]),
      twoOldErrorsAtOnePlaceInTheSameOrder: neededWith([
        {
          fileName: "drift.ts",
          violations: [
            typeError(WRONG_TYPE, SHARED_AT, SECOND_AT_ONE_PLACE),
            typeError(WRONG_TYPE, SHARED_AT, FIRST_AT_ONE_PLACE),
          ],
        },
      ]),
      oneOldErrorAtOnePlaceTwice: neededWith([
        {
          fileName: "drift.ts",
          violations: [
            typeError(WRONG_TYPE, SHARED_AT, FIRST_AT_ONE_PLACE),
            typeError(WRONG_TYPE, SHARED_AT, FIRST_AT_ONE_PLACE),
          ],
        },
      ]),
    }).toEqual({
      reorderedUnion: ["total", "doubled", "elsewhere"],
      newPositionWithoutCandidates: ["total", "doubled", "elsewhere"],
      shiftedAfterStrippedAnnotations: ["total", "doubled"],
      newErrorWithCandidates: ["total", "doubled"],
      sameCodeAtAnotherPosition: ["total", "doubled", "elsewhere"],
      otherMessageAtTheSamePlace: ["total", "doubled"],
      sameMessageAfterTheStrippedAnnotations: ["total", "doubled"],
      alchemyUnionInAnotherOrder: ["total", "doubled", "elsewhere"],
      nestedUnionsInAnotherOrder: ["total", "doubled", "elsewhere"],
      changedUnionMember: ["total", "doubled", "elsewhere"],
      twoOldErrorsAtOnePlace: ["total", "doubled", "elsewhere"],
      oneOfTwoErrorsAtOnePlaceChanged: ["total", "doubled", "elsewhere"],
      sameTextInAnUntouchedFile: [],
      sameTextAfterTheStrippedAnnotations: [],
      sameMessagesAfterTheStrippedAnnotations: [],
      alchemyUnionInTheSameOrder: [],
      nestedUnionsInTheSameOrder: [],
      twoOldErrorsAtOnePlaceInTheSameOrder: [],
      oneOldErrorAtOnePlaceTwice: ["total", "doubled", "elsewhere"],
    });
  }),
});

const ALCHEMY_AT = 200;

const neededAfterAlchemyPrint = (
  fileName: string,
  code: number,
  baselineText: string,
  strippedText: string,
) =>
  [
    ...candidatesBrokenBy(
      countViolations([{ fileName, violations: [typeError(code, ALCHEMY_AT, baselineText)] }]),
      [{ fileName, violations: [typeError(code, ALCHEMY_AT, strippedText)] }],
      new Map([["value.ts", [total]]]),
      [total],
    ),
  ].map(({ name }) => name);

const CAPTURED_PAIRS = 14;

export const keepsAnnotationsWhenAlchemysUnionPrintsInAnotherOrder = Task.make({
  name: "inferrable-annotations keeps annotations for each of the 14 alchemy type errors whose union members printed in another order, and matches each message to itself",
  run: Effect.sync(() => {
    const rows = ALCHEMY_MESSAGES_PRINTED_IN_TWO_ORDERS.map(
      ({ run, fileName, code, baseline: baselineText, stripped }) => ({
        row: `${run} ${fileName}`,
        isRawTextEqual: baselineText === stripped,
        inAnotherOrder: neededAfterAlchemyPrint(fileName, code, baselineText, stripped),
        inTheSameOrder: neededAfterAlchemyPrint(fileName, code, baselineText, baselineText),
      }),
    );
    expect(rows).toEqual(
      ALCHEMY_MESSAGES_PRINTED_IN_TWO_ORDERS.map(({ run, fileName }) => ({
        row: `${run} ${fileName}`,
        isRawTextEqual: false,
        inAnotherOrder: ["total"],
        inTheSameOrder: [],
      })),
    );
    expect(rows).toHaveLength(CAPTURED_PAIRS);
  }),
});

export const reportsAnnotationsBesideOldTypeErrors = Task.make({
  name: "Check reports removable annotations in a file whose old type errors sit before and after them below a line of non-ASCII text",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "mapped.ts": `const label = "héllo wörld — ünïcödé ✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓";
declare const choice: "a" | "b";
declare const takesNumber: (value: number) => void;
takesNumber(choice); const total: number = [1].length;
export const doubled = [1].map((value): number => value * 2);
takesNumber(choice);
export const sizes = [label, total, doubled];
`,
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] mapped.ts:4:35: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
        "error: [checker-queries] mapped.ts:5:41: inferrable-annotations InferrableTypeAnnotation: the callback passed to map has a return type annotation TypeScript can infer",
      ],
    });
  }),
});

const collidingFile = (parameter: string, fallback: string, returned: string) =>
  `declare function takes(value: ${parameter}): void;
declare function make<T = ${fallback}>(validate: (value: T) => void): T | (${returned});
export const OUTCOME: ${returned} = make((value) => takes(value));
`;

export const keepsAnnotationsWhoseRemovalChangesAnOldTypeError = Task.make({
  name: "Check keeps an annotation whose removal changes the message of an old type error at the same place, and reports one whose removal leaves the message as it was",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "result.ts": `declare function accept(input: Date): void;
declare function project<T>(input: T): [T] extends [number] ? { newFailure: 1 } : { oldFailure: 1 };
declare function create<T = number>(check: (input: T) => void): T | number | string;
export const RESULT: number | string = create((input) => accept(project(input)));
`,
        "one.ts": collidingFile("string", "1", "number"),
        "two.ts": collidingFile("boolean", "number", "number | string"),
        "three.ts": collidingFile("boolean", "string", "number | string"),
        "four.ts": collidingFile("boolean", '"default"', "string"),
        "five.ts": collidingFile("boolean", "undefined", "string | undefined"),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] four.ts:3:23: inferrable-annotations InferrableTypeAnnotation: OUTCOME has a type annotation TypeScript can infer",
        "error: [checker-queries] one.ts:3:23: inferrable-annotations InferrableTypeAnnotation: OUTCOME has a type annotation TypeScript can infer",
      ],
    });
  }),
});

const mappedFile = (numberBranch: string, otherBranch: string) =>
  `declare function accept(value: never): void;
declare function project<K extends string, T>(key: K, input: T): [T] extends [number] ? ${numberBranch} : ${otherBranch};
declare function create<T = number>(check: (input: T) => void): T | number | string;
export function run<K extends string>(key: K) {
  const result: number | string = create((input) => accept(project(key, input)));
  return result;
}
`;

const MAPPED_ROWS = [
  {
    row: "as-keys-swapped",
    numberBranch: '{ [P in K | "a" | "c" | "e" as P | "b" | "d" | "f"]: P }',
    otherBranch: '{ [P in K | "a" | "d" | "e" as P | "b" | "c" | "f"]: P }',
    reportedBy: "neither",
  },
  {
    row: "as-keys-same-members",
    numberBranch: '{ [P in K | "a" | "c" as P | "b" | "d"]: P }',
    otherBranch: '{ [P in "c" | K | "a" as "d" | P | "b"]: P }',
    reportedBy: "4.5.2 and 5.0",
  },
  {
    row: "plain-keys-differ",
    numberBranch: '{ [P in K | "a" | "c"]: P }',
    otherBranch: '{ [P in K | "a" | "d"]: P }',
    reportedBy: "neither",
  },
  {
    row: "plain-keys-same-members",
    numberBranch: '{ [P in K | "a" | "c"]: P }',
    otherBranch: '{ [P in "c" | "a" | K]: P }',
    reportedBy: "4.5.2 and 5.0",
  },
  {
    row: "nested-value-union-differs",
    numberBranch: '{ [P in K]: "x" | "y" }',
    otherBranch: '{ [P in K]: "x" | "z" }',
    reportedBy: "neither",
  },
  {
    row: "nested-value-union-same-members",
    numberBranch: '{ [P in K]: "x" | "y" | P }',
    otherBranch: '{ [P in K]: P | "y" | "x" }',
    reportedBy: "4.5.2 and 5.0",
  },
  {
    row: "object-fields-swap-unions",
    numberBranch: '{ first: "x" | "y"; second: "z" }',
    otherBranch: '{ first: "z"; second: "x" | "y" }',
    reportedBy: "neither",
  },
  {
    row: "nested-template",
    numberBranch: `\`prefix\${K extends string ? \`first | d | c | last\${K}\` : K}\``,
    otherBranch: `\`prefix\${K extends string ? \`first | c | d | last\${K}\` : K}\``,
    reportedBy: "neither",
  },
  {
    row: "string-with-bar-differs",
    numberBranch: '{ key: "x | y" }',
    otherBranch: '{ key: "y | x" }',
    reportedBy: "neither",
  },
  {
    row: "string-with-bar-member-differs",
    numberBranch: '{ key: "x | y" | K }',
    otherBranch: '{ key: "y | x" | K }',
    reportedBy: "neither",
  },
  {
    row: "string-with-bar-same-members",
    numberBranch: '{ key: "x | y" | "z" | K }',
    otherBranch: '{ key: K | "z" | "x | y" }',
    reportedBy: "4.5.2 and 5.0",
  },
  {
    row: "union-in-template-differs",
    numberBranch: `{ key: \`p\${K | "a"}\` }`,
    otherBranch: `{ key: \`p\${K | "b"}\` }`,
    reportedBy: "neither",
  },
  {
    row: "union-in-template-same-members",
    numberBranch: `{ key: \`p\${K | "a"}\` }`,
    otherBranch: `{ key: \`p\${"a" | K}\` }`,
    reportedBy: "4.5.2 and 5.0",
  },
  {
    row: "conditional-branches-swap",
    numberBranch: '{ key: K extends "a" ? "b" | "c" : "d" }',
    otherBranch: '{ key: K extends "a" ? "d" : "b" | "c" }',
    reportedBy: "neither",
  },
] as const;

export const keepsAnnotationsWhoseRemovalChangesAMappedType = Task.make({
  name: "Check keeps an annotation whose removal changes the keys of a mapped type in an old type error, also when the keys before and after as trade members, and reports one whose removal only prints the same unions in another order",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        ...Object.fromEntries(
          MAPPED_ROWS.map(({ row, numberBranch, otherBranch }) => [
            `${row}.ts`,
            mappedFile(numberBranch, otherBranch),
          ]),
        ),
      },
    });
    const expected = MAPPED_ROWS.flatMap(({ row, reportedBy }) =>
      reportedBy === "4.5.2 and 5.0"
        ? [
            `error: [checker-queries] ${row}.ts:5:17: inferrable-annotations InferrableTypeAnnotation: result has a type annotation TypeScript can infer`,
          ]
        : [],
    );
    expect(output.diagnostics).toEqual(expected.toSorted());
  }),
});

const EVENT_NAMES = [
  "note",
  "status",
  "phase",
  "started",
  "created",
  "deleted",
  "pending",
  "ran",
] as const;
const PAIRING_STRIDE = 3;
const ROTATIONS = 4;

const unionOfEventsFrom = (first: number) =>
  [...EVENT_NAMES.slice(first), ...EVENT_NAMES.slice(0, first)]
    .map((name) => `typeof events.${name}`)
    .join(" | ");

export const readsOldTypeErrorsInTheSameOrderEveryRun = Task.make({
  name: "Check reports a removable annotation in one file while old type errors in files without candidates print a union of eight object types, which tsgo prints in the same order only when each file is diagnosed alone and in turn",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        "package.json": { name: "checked", type: "module", exports: { "./*": "./*.ts" } },
        "events.ts": `declare function struct<T>(fields: T): { readonly [K in keyof T]: T[K] };
${EVENT_NAMES.map((name) => `export const ${name} = struct({ type: "${name}" as const, ${name}Field: 1 });\n`).join("")}`,
        ...Object.fromEntries(
          EVENT_NAMES.map((name, index) => {
            const other = EVENT_NAMES[(index * PAIRING_STRIDE + 1) % EVENT_NAMES.length] ?? name;
            return [
              `early${index}.ts`,
              `import { ${name}, ${other} } from "./events.ts";
export const pick${index} = (flag: boolean) => (flag ? ${other} : ${name});
`,
            ];
          }),
        ),
        ...Object.fromEntries(
          Array.from({ length: ROTATIONS }, (_rotation, first) => [
            `drift${first}.ts`,
            `import * as events from "./events.ts";
declare const emit: (event: ${unionOfEventsFrom(first)}) => void;
declare const unknownEvent: { type: "zzz" };
emit(unknownEvent);
`,
          ]),
        ),
        "value.ts": "export const total: number = [1].length;\n",
      },
    });
    expect(output.diagnostics).toEqual([
      "error: [checker-queries] value.ts:1:21: inferrable-annotations InferrableTypeAnnotation: total has a type annotation TypeScript can infer",
    ]);
  }),
});
