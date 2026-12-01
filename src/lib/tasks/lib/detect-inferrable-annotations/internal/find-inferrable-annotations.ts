import { Effect } from "effect";
import { SyntaxKind, NodeFlags } from "typescript/unstable/ast";
import type {
  ArrowFunction,
  Expression,
  FunctionExpression,
  Node,
  SourceFile,
  TypeNode,
  VariableDeclaration,
} from "typescript/unstable/ast";
import {
  isArrayLiteralExpression,
  isArrowFunction,
  isCallExpression,
  isFunctionExpression,
  isIdentifier,
  isKeywordTypeNode,
  isLiteralExpression,
  isNewExpression,
  isNoSubstitutionTemplateLiteral,
  isObjectLiteralExpression,
  isPrefixUnaryExpression,
  isPropertyAccessExpression,
  isTemplateExpression,
  isTypePredicateNode,
  isTypeReferenceNode,
  isVariableDeclaration,
  isVariableDeclarationList,
  isVoidExpression,
} from "typescript/unstable/ast/is";
import { NodeBuilderFlags } from "typescript/unstable/async";
import type { Checker, Diagnostic, Program, Type } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { TypeScriptReturnedNothing } from "../../../shared/project-config-and-tool-errors.ts";
import {
  nodePosition,
  openTypeScriptCompilingPrograms,
  openTypeScriptOverlay,
  requiredTypeScriptRequest,
} from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";

const {
  primitiveConversions: PRIMITIVE_CONVERSIONS,
  primitiveValueNames: PRIMITIVE_VALUE_NAMES,
  InferrableTypeAnnotation,
  InferrableTypeAnnotations,
  SourceOverlayNotApplied,
} = RULE_REGISTRY.inferrableAnnotations;

const PRIMITIVE_LITERAL_KINDS = new Set([
  SyntaxKind.TrueKeyword,
  SyntaxKind.FalseKeyword,
  SyntaxKind.NullKeyword,
]);

const callbackOf = (node: Node) => {
  const isFunction = isArrowFunction(node) || isFunctionExpression(node);
  if (!isFunction) {
    return;
  }
  const call = node.parent;
  const isPassedToACall =
    (isCallExpression(call) || isNewExpression(call)) &&
    (call.arguments ?? []).some((argument) => argument === node);
  return isPassedToACall ? node : undefined;
};

const calleeName = (callback: ArrowFunction | FunctionExpression) => {
  const call = callback.parent;
  const isCallOrConstruction = isCallExpression(call) || isNewExpression(call);
  const callee = isCallOrConstruction ? call.expression : call;
  if (isIdentifier(callee)) {
    return callee.text;
  }
  return isPropertyAccessExpression(callee) ? callee.name.text : "a call";
};

const isPrimitiveAnnotation = (annotation: TypeNode) =>
  isKeywordTypeNode(annotation) ||
  annotation.kind === SyntaxKind.LiteralType ||
  (isTypeReferenceNode(annotation) &&
    isIdentifier(annotation.typeName) &&
    annotation.typeName.text === "RegExp");

const isPrimitiveInitializer = (initializer: Expression) =>
  isLiteralExpression(initializer) ||
  isNoSubstitutionTemplateLiteral(initializer) ||
  isTemplateExpression(initializer) ||
  isPrefixUnaryExpression(initializer) ||
  isVoidExpression(initializer) ||
  PRIMITIVE_LITERAL_KINDS.has(initializer.kind) ||
  (isIdentifier(initializer) && PRIMITIVE_VALUE_NAMES.has(initializer.text)) ||
  (isCallExpression(initializer) &&
    isIdentifier(initializer.expression) &&
    PRIMITIVE_CONVERSIONS.has(initializer.expression.text));

const isFilledLiteral = (initializer: Expression) =>
  (isObjectLiteralExpression(initializer) && initializer.properties.length > 0) ||
  (isArrayLiteralExpression(initializer) && initializer.elements.length > 0);

const constantAnnotationOf = (node: Node) => {
  if (!isVariableDeclaration(node)) {
    return;
  }
  const { type, initializer, name, parent } = node;
  const isAnnotatedIdentifierWithInitializer =
    type !== undefined && initializer !== undefined && isIdentifier(name);
  if (!isAnnotatedIdentifierWithInitializer) {
    return;
  }
  const isInferrable =
    isVariableDeclarationList(parent) &&
    (parent.flags & NodeFlags.BlockScoped) === NodeFlags.Const &&
    (parent.flags & NodeFlags.Ambient) === 0 &&
    !isFilledLiteral(initializer) &&
    !(isPrimitiveAnnotation(type) && isPrimitiveInitializer(initializer));
  return isInferrable
    ? {
        annotation: type,
        fact: `${name.text} has a type annotation TypeScript can infer`,
        edit: { start: name.end, end: type.end, replacement: "" },
      }
    : undefined;
};

const callbackAnnotationOf = (node: Node) => {
  const callback = callbackOf(node);
  const annotation = callback?.type;
  const isInferrable =
    callback !== undefined && annotation !== undefined && !isTypePredicateNode(annotation);
  return isInferrable
    ? {
        annotation,
        fact: `the callback passed to ${calleeName(callback)} has a return type annotation TypeScript can infer`,
        edit: { start: callback.parameters.end, end: annotation.end, replacement: ")" },
      }
    : undefined;
};

const annotationOf = (node: Node) => constantAnnotationOf(node) ?? callbackAnnotationOf(node);

const annotatableNodesByStart = (sourceFile: SourceFile) => {
  const found = new Map<number, ArrowFunction | FunctionExpression | VariableDeclaration>();
  const visit = (node: Node): void => {
    const annotatable = isVariableDeclaration(node) ? node : callbackOf(node);
    if (annotatable !== undefined) {
      found.set(node.getStart(sourceFile), annotatable);
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  return found;
};

const FULL_TYPE_TEXT = NodeBuilderFlags.NoTruncation | NodeBuilderFlags.UseFullyQualifiedType;

const readTypeText = (checker: Checker, type: Type) =>
  typeScriptRequest(checker, "print a type", () =>
    checker.typeToString(type, undefined, FULL_TYPE_TEXT),
  );

const typeTextFor = (checker: Checker) => {
  const texts = new Map<number, ReturnType<typeof readTypeText>>();
  return (type: Type) =>
    Effect.gen(function* () {
      const known = texts.get(type.id);
      if (known !== undefined) {
        return yield* known;
      }
      const print = yield* Effect.cached(readTypeText(checker, type));
      texts.set(type.id, print);
      return yield* print;
    });
};

const annotationCandidatesOf = ({
  sourceFile,
  displayName,
}: Effect.Success<ReturnType<typeof openTypeScriptProjects>>[number]["sourceFiles"][number]) =>
  [...annotatableNodesByStart(sourceFile)].flatMap(([start, node]) => {
    const annotated = annotationOf(node);
    if (annotated === undefined) {
      return [];
    }
    const ownSpan = {
      start: isVariableDeclaration(node) ? start : annotated.edit.start,
      end: annotated.edit.end,
    };
    return [{ ...annotated, sourceFile, displayName, start, ownSpan }];
  });

const candidatesIn = Effect.fn("read-annotated-types")(function* (
  program: Program,
  checker: Checker,
  sourceFiles: Effect.Success<ReturnType<typeof openTypeScriptProjects>>[number]["sourceFiles"],
) {
  const typeText = typeTextFor(checker);
  return yield* Effect.forEach(
    sourceFiles.flatMap((sourceFile) => annotationCandidatesOf(sourceFile)),
    (candidate) =>
      Effect.gen(function* () {
        const annotatedType = yield* requiredTypeScriptRequest(
          checker,
          "read an annotated type",
          () => checker.getTypeFromTypeNode(candidate.annotation),
        );
        return { ...candidate, program, annotatedTypeText: yield* typeText(annotatedType) };
      }),
    { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
  );
});

const annotatedTypeTextsInOtherPrograms = (
  compiling: Effect.Success<ReturnType<typeof openTypeScriptCompilingPrograms>>,
  candidates: readonly Effect.Success<ReturnType<typeof candidatesIn>>[number][],
) =>
  Effect.forEach(compiling, ({ program, checker, fileNames, sourceFileAt }, index) =>
    Effect.gen(function* () {
      const compiled = new Set(fileNames);
      const elsewhere = candidates.filter(
        (candidate) => candidate.program !== program && compiled.has(candidate.sourceFile.fileName),
      );
      const typeText = typeTextFor(checker);
      const annotatableOf = new Map<string, ReturnType<typeof annotatableNodesByStart>>();
      return yield* Effect.forEach(
        elsewhere,
        (candidate) =>
          Effect.gen(function* () {
            const { fileName } = candidate.sourceFile;
            const sourceFile = yield* sourceFileAt(fileName);
            if (sourceFile === undefined) {
              return yield* new TypeScriptReturnedNothing({ operation: "read a source file" });
            }
            const annotatable = annotatableOf.get(fileName) ?? annotatableNodesByStart(sourceFile);
            annotatableOf.set(fileName, annotatable);
            const node = annotatable.get(candidate.start);
            const annotation = node === undefined ? undefined : annotationOf(node)?.annotation;
            if (annotation === undefined) {
              return yield* new SourceOverlayNotApplied({ fileName });
            }
            const annotatedType = yield* requiredTypeScriptRequest(
              checker,
              "read an annotated type",
              () => checker.getTypeFromTypeNode(annotation),
            );
            return { candidate, index, text: yield* typeText(annotatedType) };
          }),
        { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
      );
    }),
  );

const withAnnotatedTypeTextInEachProgram = (
  compiling: Effect.Success<ReturnType<typeof openTypeScriptCompilingPrograms>>,
  candidates: readonly Effect.Success<ReturnType<typeof candidatesIn>>[number][],
) =>
  Effect.gen(function* () {
    const texts = (yield* annotatedTypeTextsInOtherPrograms(compiling, candidates)).flat();
    const textsOfCandidate = Map.groupBy(texts, ({ candidate }) => candidate);
    return candidates.map((candidate) => {
      const ownIndex = compiling.findIndex(({ program }) => program === candidate.program);
      const others = (textsOfCandidate.get(candidate) ?? []).map(
        ({ index, text }) => [index, text] as const,
      );
      return {
        ...candidate,
        annotatedTypeTextIn: new Map([[ownIndex, candidate.annotatedTypeText], ...others]),
      };
    });
  });

const countUpTo = (
  ascending: readonly number[],
  limit: number,
  low = 0,
  high = ascending.length,
): number => {
  if (low >= high) {
    return low;
  }
  const middle = (low + high) >>> 1;
  return (ascending[middle] ?? limit) <= limit
    ? countUpTo(ascending, limit, middle + 1, high)
    : countUpTo(ascending, limit, low, middle);
};

const positionsAcrossEdits = (
  candidates: readonly Pick<Effect.Success<ReturnType<typeof candidatesIn>>[number], "edit">[],
) => {
  const edits = candidates
    .map(({ edit }) => edit)
    .toSorted((first, second) => first.start - second.start);
  const shiftsBefore = [0];
  const strippedEnds: number[] = [];
  for (const { start, end, replacement } of edits) {
    const shift = shiftsBefore.at(-1) ?? 0;
    strippedEnds.push(start - shift + replacement.length);
    shiftsBefore.push(shift + end - start - replacement.length);
  }
  const originalEnds = edits.map(({ end }) => end);
  return {
    original: (strippedPosition: number) =>
      strippedPosition + (shiftsBefore[countUpTo(strippedEnds, strippedPosition)] ?? 0),
    stripped: (originalPosition: number) =>
      originalPosition - (shiftsBefore[countUpTo(originalEnds, originalPosition)] ?? 0),
  };
};

const textWithoutAnnotations = (
  text: string,
  candidates: readonly Effect.Success<ReturnType<typeof candidatesIn>>[number][],
) =>
  candidates
    .toSorted((first, second) => second.edit.start - first.edit.start)
    .reduce(
      (remaining, { edit }) =>
        remaining.slice(0, edit.start) + edit.replacement + remaining.slice(edit.end),
      text,
    );

const typeScriptViolationsOfFiles = (
  program: Program,
  programIndex: number,
  fileNames: readonly string[],
) =>
  Effect.forEach(fileNames.toSorted(), (fileName) =>
    Effect.gen(function* () {
      const semantic = yield* typeScriptRequest(program, "read semantic diagnostics", () =>
        program.getSemanticDiagnostics(fileName),
      );
      const declaration = yield* typeScriptRequest(program, "read declaration diagnostics", () =>
        program.getDeclarationDiagnostics(fileName),
      );
      return { program: programIndex, fileName, violations: [...semantic, ...declaration] };
    }),
  );

const ONLY_PROGRAM = 0;

const violationKey = (
  { fileName, program = ONLY_PROGRAM }: { readonly fileName: string; readonly program?: number },
  { code, text }: Pick<Diagnostic, "code" | "text">,
  position: number,
) => [program, fileName, code, position, text].join("\n");

export const countViolations = (
  violationsOfFiles: readonly {
    readonly fileName: string;
    readonly program?: number;
    readonly violations: readonly Pick<Diagnostic, "code" | "pos" | "text">[];
  }[],
) => {
  const counts = new Map<string, number>();
  for (const violationsOfFile of violationsOfFiles) {
    for (const violation of violationsOfFile.violations) {
      const key = violationKey(violationsOfFile, violation, violation.pos);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
};

const newViolationsOfFiles = <
  Removable extends Pick<Effect.Success<ReturnType<typeof candidatesIn>>[number], "edit">,
>(
  baselineViolations: ReadonlyMap<string, number>,
  violationsOfFiles: readonly {
    readonly fileName: string;
    readonly program?: number;
    readonly violations: readonly Pick<Diagnostic, "code" | "pos" | "text">[];
  }[],
  candidatesOfFile: ReadonlyMap<string, readonly Removable[]>,
) => {
  const remainingBaseline = new Map(baselineViolations);
  const programsOfFile = Map.groupBy(violationsOfFiles, ({ fileName }) => fileName);
  return violationsOfFiles.map((violationsOfFile) => {
    const fileCandidates = candidatesOfFile.get(violationsOfFile.fileName) ?? [];
    const isInSeveralPrograms = (programsOfFile.get(violationsOfFile.fileName) ?? []).length > 1;
    const positions = positionsAcrossEdits(fileCandidates);
    const newPositions = violationsOfFile.violations.flatMap((violation) => {
      const position = positions.original(violation.pos);
      const key = violationKey(violationsOfFile, violation, position);
      const baselineCount = remainingBaseline.get(key) ?? 0;
      remainingBaseline.set(key, baselineCount - 1);
      return baselineCount <= 0 ? [position] : [];
    });
    return { fileCandidates, newPositions, isInSeveralPrograms };
  });
};

const fileWideCandidatesOf = <Removable>(
  newViolations: readonly {
    readonly fileCandidates: readonly Removable[];
    readonly newPositions: readonly number[];
  }[],
  removable: readonly Removable[],
) =>
  new Set(
    newViolations.flatMap(({ fileCandidates, newPositions }) => {
      if (newPositions.length === 0) {
        return [];
      }
      return fileCandidates.length > 0 ? fileCandidates : removable;
    }),
  );

export const candidatesBrokenBy = <
  Removable extends Pick<Effect.Success<ReturnType<typeof candidatesIn>>[number], "edit">,
>(
  baselineViolations: ReadonlyMap<string, number>,
  violationsOfFiles: Parameters<typeof newViolationsOfFiles<Removable>>[1],
  candidatesOfFile: ReadonlyMap<string, readonly Removable[]>,
  removable: readonly Removable[],
) =>
  fileWideCandidatesOf(
    newViolationsOfFiles(baselineViolations, violationsOfFiles, candidatesOfFile),
    removable,
  );

export const candidatesNeededBy = <
  Removable extends Pick<
    Effect.Success<ReturnType<typeof candidatesIn>>[number],
    "edit" | "ownSpan"
  >,
>(
  baselineViolations: ReadonlyMap<string, number>,
  violationsOfFiles: Parameters<typeof newViolationsOfFiles<Removable>>[1],
  candidatesOfFile: ReadonlyMap<string, readonly Removable[]>,
  removable: readonly Removable[],
) => {
  const newViolations = newViolationsOfFiles(
    baselineViolations,
    violationsOfFiles,
    candidatesOfFile,
  );
  const named = new Set(
    newViolations.flatMap(({ fileCandidates, newPositions, isInSeveralPrograms }) =>
      newPositions.flatMap((position) => {
        if (!isInSeveralPrograms) {
          return [];
        }
        const owners = fileCandidates.filter(
          ({ ownSpan }) => ownSpan.start <= position && position <= ownSpan.end,
        );
        return owners.length === 1 ? owners : [];
      }),
    ),
  );
  return named.size > 0
    ? named
    : candidatesBrokenBy(baselineViolations, violationsOfFiles, candidatesOfFile, removable);
};

const inferredCallbackType = (checker: Checker, node: ArrowFunction | FunctionExpression) =>
  Effect.gen(function* () {
    const signature = yield* requiredTypeScriptRequest(checker, "read a callback signature", () =>
      checker.getSignatureFromDeclaration(node),
    );
    return yield* requiredTypeScriptRequest(checker, "read an inferred return type", () =>
      checker.getReturnTypeOfSignature(signature),
    );
  });

const projectsWithoutAnnotations = Effect.fn("open-annotation-overlay")(function* (
  projectFile: string,
  candidates: readonly Effect.Success<
    ReturnType<typeof withAnnotatedTypeTextInEachProgram>
  >[number][],
) {
  const candidatesOfSourceFile = Map.groupBy(candidates, (candidate) => candidate.sourceFile);
  const candidatesOfFile = new Map(
    Array.from(candidatesOfSourceFile, ([sourceFile, fileCandidates]) => [
      sourceFile.fileName,
      fileCandidates,
    ]),
  );
  const sourceTextOverrides = new Map(
    Array.from(candidatesOfSourceFile, ([sourceFile, fileCandidates]) => [
      sourceFile.fileName,
      textWithoutAnnotations(sourceFile.text, fileCandidates),
    ]),
  );
  const compiled = yield* openTypeScriptOverlay(projectFile, sourceTextOverrides);
  const projects = yield* Effect.forEach(
    compiled,
    ({ program, checker, fileNames, sourceFileAt }) =>
      Effect.gen(function* () {
        const editedSources = yield* Effect.forEach(
          fileNames.filter((fileName) => sourceTextOverrides.has(fileName)),
          (fileName) =>
            Effect.gen(function* () {
              const sourceFile = yield* sourceFileAt(fileName);
              const hasEditedText =
                sourceFile !== undefined && sourceFile.text === sourceTextOverrides.get(fileName);
              return hasEditedText ? sourceFile : yield* new SourceOverlayNotApplied({ fileName });
            }),
          { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
        );
        return { program, checker, fileNames, editedSources };
      }),
  );
  return { projects, candidatesOfFile };
});

const typeChangingIn = (stripped: Effect.Success<ReturnType<typeof projectsWithoutAnnotations>>) =>
  Effect.gen(function* () {
    const typeChanging = new Set<
      Effect.Success<ReturnType<typeof withAnnotatedTypeTextInEachProgram>>[number]
    >();
    for (const [programIndex, { checker, editedSources }] of stripped.projects.entries()) {
      const comparisons = editedSources.flatMap((sourceFile) => {
        const fileCandidates = stripped.candidatesOfFile.get(sourceFile.fileName) ?? [];
        const annotatable = annotatableNodesByStart(sourceFile);
        const positions = positionsAcrossEdits(fileCandidates);
        return fileCandidates.map((candidate) => ({
          candidate,
          fileName: sourceFile.fileName,
          node: annotatable.get(positions.stripped(candidate.start)),
        }));
      });
      const names = comparisons.flatMap(({ node }) => {
        const isVariable = node !== undefined && isVariableDeclaration(node);
        return isVariable ? [node.name] : [];
      });
      const types =
        names.length === 0
          ? []
          : yield* typeScriptRequest(checker, "read an inferred type", () =>
              checker.getTypeAtLocation(names),
            );
      const inferredVariables = new Map(names.map((name, index) => [name, types[index]]));
      const typeText = typeTextFor(checker);
      const changed = yield* Effect.filter(
        comparisons,
        ({ candidate, fileName, node }) =>
          Effect.gen(function* () {
            const isMissingOrStillAnnotated = node === undefined || node.type !== undefined;
            if (isMissingOrStillAnnotated) {
              return yield* new SourceOverlayNotApplied({ fileName });
            }
            const inferred = isVariableDeclaration(node)
              ? inferredVariables.get(node.name)
              : yield* inferredCallbackType(checker, node);
            if (inferred === undefined) {
              return yield* new TypeScriptReturnedNothing({ operation: "read an inferred type" });
            }
            const annotatedTypeText =
              candidate.annotatedTypeTextIn.get(programIndex) ?? candidate.annotatedTypeText;
            return (yield* typeText(inferred)) !== annotatedTypeText;
          }),
        { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
      );
      for (const { candidate } of changed) {
        typeChanging.add(candidate);
      }
    }
    return typeChanging;
  });

const breakingTypeScriptIn = (
  stripped: Effect.Success<ReturnType<typeof projectsWithoutAnnotations>>,
  removable: readonly Effect.Success<
    ReturnType<typeof withAnnotatedTypeTextInEachProgram>
  >[number][],
  baselineViolations: ReadonlyMap<string, number>,
) =>
  Effect.gen(function* () {
    const violationsOfProjects = yield* Effect.forEach(
      stripped.projects,
      ({ program, fileNames }, programIndex) =>
        typeScriptViolationsOfFiles(program, programIndex, fileNames),
    );
    return candidatesNeededBy(
      baselineViolations,
      violationsOfProjects.flat(),
      stripped.candidatesOfFile,
      removable,
    );
  });

const neededWhenStripped = <CountingError>(
  projectFile: string,
  removable: readonly Effect.Success<
    ReturnType<typeof withAnnotatedTypeTextInEachProgram>
  >[number][],
  baselineViolations: Effect.Effect<ReadonlyMap<string, number>, CountingError>,
) =>
  Effect.gen(function* () {
    const stripped = yield* projectsWithoutAnnotations(projectFile, removable);
    const typeChanging = yield* typeChangingIn(stripped);
    return typeChanging.size > 0
      ? typeChanging
      : yield* breakingTypeScriptIn(stripped, removable, yield* baselineViolations);
  }).pipe(Effect.scoped);

const annotationsStillNeeded = <CountingError>(
  projectFile: string,
  candidates: readonly Effect.Success<
    ReturnType<typeof withAnnotatedTypeTextInEachProgram>
  >[number][],
  countBaselineViolations: Effect.Effect<ReadonlyMap<string, number>, CountingError>,
) =>
  Effect.gen(function* () {
    const baselineViolations = yield* Effect.cached(countBaselineViolations);
    const eachPassKeepsACandidateOrSettles = candidates;
    const settled = yield* Effect.reduce(
      eachPassKeepsACandidateOrSettles,
      () => ({ removable: candidates, isSettled: false }),
      ({ removable, isSettled }) => {
        const hasNothingLeftToStrip = isSettled || removable.length === 0;
        return hasNothingLeftToStrip
          ? Effect.succeed({ removable, isSettled: true })
          : neededWhenStripped(projectFile, removable, baselineViolations).pipe(
              Effect.map((needed) => ({
                removable: removable.filter((candidate) => !needed.has(candidate)),
                isSettled: needed.size === 0,
              })),
            );
      },
    );
    return new Set(candidates.filter((candidate) => !settled.removable.includes(candidate)));
  });

export const findInferrableAnnotations = <OpeningError, OpeningRequirement>(
  projectFile: string,
  openedProjects: Effect.Effect<
    Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
    OpeningError,
    OpeningRequirement
  >,
) =>
  Effect.gen(function* () {
    const projects = yield* openedProjects;
    const found = (yield* Effect.forEach(projects, ({ program, checker, sourceFiles }) =>
      candidatesIn(program, checker, sourceFiles),
    )).flat();
    if (found.length === 0) {
      return;
    }
    const compiling = yield* openTypeScriptCompilingPrograms(projectFile);
    const annotated = yield* withAnnotatedTypeTextInEachProgram(compiling, found);
    const countBaselineViolations = Effect.gen(function* () {
      const violationsOfProjects = yield* Effect.forEach(
        compiling,
        ({ program, fileNames }, programIndex) =>
          typeScriptViolationsOfFiles(program, programIndex, fileNames),
      );
      return countViolations(violationsOfProjects.flat());
    });
    const needed = yield* annotationsStillNeeded(projectFile, annotated, countBaselineViolations);
    const violations = annotated
      .filter((candidate) => !needed.has(candidate))
      .map((candidate) => {
        const location = nodePosition(candidate.sourceFile, candidate.annotation);
        return new InferrableTypeAnnotation({
          location: `${candidate.displayName}:${location.line}:${location.column}`,
          fact: candidate.fact,
        });
      });
    if (violations.length > 0) {
      return yield* new InferrableTypeAnnotations({ violations });
    }
  }).pipe(Effect.scoped);
