import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import {
  candidatesNeededBy,
  countViolations,
} from "../../src/lib/tasks/lib/detect-inferrable-annotations/internal/find-inferrable-annotations.ts";

const SOURCE =
  "export const first: number = 1;\nconst second: number = 2;\nexport const both = 3;\n";
const spanOf = (name: string, annotation: string) => {
  const start = SOURCE.indexOf(name);
  return {
    name,
    edit: {
      start: start + name.length,
      end: start + name.length + annotation.length,
      replacement: "",
    },
    ownSpan: { start, end: start + name.length + annotation.length },
  };
};
const first = spanOf("first", ": number");
const second = spanOf("second", ": number");
const nested = {
  ...second,
  name: "nested",
  ownSpan: { start: first.ownSpan.start, end: second.ownSpan.end },
};
const NEW_ERROR_CODE = 9010;
const newError = (position: number) => ({
  code: NEW_ERROR_CODE,
  pos: position,
  text: "Variable must have an explicit type annotation with --isolatedDeclarations.",
});
const AT_FIRST = SOURCE.indexOf("first");
const ELSEWHERE = SOURCE.indexOf("both");
const OTHER_FILE_AT = 0;

const inBothPrograms = (fileName: string, violations: readonly ReturnType<typeof newError>[]) => [
  { fileName, program: 0, violations },
  { fileName, program: 1, violations: [] },
];

const neededFor = (
  violationsOfFiles: Parameters<typeof candidatesNeededBy>[1],
  candidates: readonly (typeof first)[] = [first, second],
) =>
  [
    ...candidatesNeededBy(
      countViolations([]),
      violationsOfFiles,
      new Map([["timing.ts", candidates]]),
      candidates,
    ),
  ].map(({ name }) => name);

export const keepsOnlyTheAnnotationAProvenErrorSitsOn = Task.make({
  name: "inferrable-annotations keeps only the annotation whose name or annotation a new type error sits on in a file that several programs compile, and keeps every annotation in the file when an error sits on none or on more than one, or the file is in one program",
  run: Effect.sync(() => {
    expect({
      onTheName: neededFor(inBothPrograms("timing.ts", [newError(AT_FIRST)])),
      elsewhere: neededFor(inBothPrograms("timing.ts", [newError(ELSEWHERE)])),
      onTheNameAndElsewhere: neededFor(
        inBothPrograms("timing.ts", [newError(AT_FIRST), newError(ELSEWHERE)]),
      ),
      onTheNameAndInAFileWithoutAnnotations: neededFor([
        ...inBothPrograms("timing.ts", [newError(AT_FIRST)]),
        { fileName: "other.ts", violations: [newError(OTHER_FILE_AT)] },
      ]),
      onlyInAFileWithoutAnnotations: neededFor([
        ...inBothPrograms("timing.ts", []),
        { fileName: "other.ts", violations: [newError(OTHER_FILE_AT)] },
      ]),
      onTwoNestedAnnotations: neededFor(inBothPrograms("timing.ts", [newError(AT_FIRST)]), [
        first,
        nested,
      ]),
      onTheNameInOneProgram: neededFor([
        { fileName: "timing.ts", violations: [newError(AT_FIRST)] },
      ]),
    }).toEqual({
      onTheName: ["first"],
      elsewhere: ["first", "second"],
      onTheNameAndElsewhere: ["first"],
      onTheNameAndInAFileWithoutAnnotations: ["first"],
      onlyInAFileWithoutAnnotations: ["first", "second"],
      onTwoNestedAnnotations: ["first", "nested"],
      onTheNameInOneProgram: ["first", "second"],
    });
  }),
});
