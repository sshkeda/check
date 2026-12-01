import { Effect, Option, Path } from "effect";
import type { CallExpression, Node, SourceFile } from "typescript/unstable/ast";
import { isCallExpression, isIdentifier, isVariableDeclaration } from "typescript/unstable/ast/is";
import { SignatureKind, TypeFlags } from "typescript/unstable/async";
import type { Checker, Type } from "typescript/unstable/async";

import { PACKAGE_MANIFEST_FILE } from "../../../../../shared/config-file-names.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  callsIn,
  resolvedSymbols,
  typeMembers,
} from "../../../shared/query-the-typescript-project.ts";
import type { packageManifestAt } from "../../../shared/read-named-package-manifests.ts";
import {
  outermostWrapperOf,
  pipeStepInputs,
  pipedStepsOf,
  withoutWrappers,
} from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  resolveTypeScriptNode,
  CONCURRENT_TYPESCRIPT_REQUESTS,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import type { effectCalleesIn } from "./find-effect-callback-evidence.ts";

const { libraryErrors } = RULE_REGISTRY.fixedFallbacks;

const declaringPackageOf = (
  directory: string,
  file: string,
  manifestAt: typeof packageManifestAt,
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const nearestManifest = (candidateDirectory: string): ReturnType<typeof packageManifestAt> =>
      Effect.gen(function* () {
        const manifest = (yield* manifestAt(
          path.join(candidateDirectory, PACKAGE_MANIFEST_FILE),
        )).pipe(Option.filter(({ name }) => name !== undefined));
        const parent = path.dirname(candidateDirectory);
        const atNearestManifestOrRoot = Option.isSome(manifest) || parent === candidateDirectory;
        return atNearestManifestOrRoot ? manifest : yield* nearestManifest(parent);
      });
    const manifest = yield* nearestManifest(path.dirname(path.resolve(directory, file)));
    return Option.isSome(manifest) ? manifest.value.name : undefined;
  });

const propertyTypeOf = (checker: Checker, type: Type, name: string) =>
  Effect.gen(function* () {
    const property = yield* typeScriptRequest(checker, "resolve a failure type property", () =>
      checker.getPropertyOfType(type, name),
    );
    if (property === undefined) {
      return;
    }
    return yield* typeScriptRequest(checker, "read a failure type property", () =>
      checker.getTypeOfSymbol(property),
    );
  });

const tagOfLibraryType = (
  directory: string,
  checker: Checker,
  type: Type,
  manifestAt: typeof packageManifestAt,
) =>
  Effect.gen(function* () {
    const symbol = yield* typeScriptRequest(checker, "read a library error's declaration", () =>
      type.getSymbol(),
    );
    if (symbol === undefined) {
      return [];
    }
    const projectPackage = yield* declaringPackageOf(directory, PACKAGE_MANIFEST_FILE, manifestAt);
    const isCommandError = symbol.name === libraryErrors.commandError;
    const declaration = yield* Effect.findFirst(symbol.declarations, ({ path }) =>
      declaringPackageOf(directory, path, manifestAt).pipe(
        Effect.map((name) => {
          const isDependency = name !== undefined && name !== projectPackage;
          const isTaskCommandError = isCommandError && name === libraryErrors.commandPackage;
          return isDependency || isTaskCommandError;
        }),
      ),
    );
    if (Option.isNone(declaration)) {
      return [];
    }
    const tag = yield* propertyTypeOf(checker, type, libraryErrors.tagProperty);
    return tag?.isStringLiteralType() === true ? [tag.value] : [];
  });

const failuresOf = (checker: Checker, failing: Type, module: string) =>
  Effect.gen(function* () {
    const [typeId, variance] = libraryErrors.failureVariance.get(module) ?? [];
    const canFail = typeId !== undefined && variance !== undefined;
    if (!canFail) {
      return [];
    }
    const effectType = yield* propertyTypeOf(checker, failing, typeId);
    if (effectType === undefined) {
      return [];
    }
    const failure = yield* propertyTypeOf(checker, effectType, variance);
    if (failure === undefined) {
      return [];
    }
    const signatures = yield* typeScriptRequest(checker, "read a failure variance signature", () =>
      checker.getSignaturesOfType(failure, SignatureKind.Call),
    );
    const members = yield* Effect.forEach(signatures, (signature) =>
      Effect.gen(function* () {
        const returned = yield* typeScriptRequest(checker, "read a recovered failure type", () =>
          checker.getReturnTypeOfSignature(signature),
        );
        return returned === undefined ? [] : yield* typeMembers(checker, returned);
      }),
    );
    return members.flat();
  });

const isOpenType = (type: Type) => (type.flags & TypeFlags.AnyOrUnknown) !== 0;

const resolvedFailuresOf = (checker: Checker, inputs: readonly Type[], module: string) =>
  Effect.gen(function* () {
    const failures = yield* Effect.forEach(
      inputs.filter((type) => !isOpenType(type)),
      (type) => failuresOf(checker, type, module),
    );
    const resolved = failures.filter((members) => !members.some((member) => isOpenType(member)));
    return resolved.length === 0 ? Option.none() : Option.some(resolved.flat());
  });

const hasTypeErrorAtStep = (checker: Checker, step: Node) => {
  const expression = withoutWrappers(step);
  const nodes = isCallExpression(expression) ? [expression, ...expression.arguments] : [expression];
  return typeScriptRequest(checker, "check whether a pipe step contains a type error", () =>
    checker.getTypeAtLocation(nodes),
  ).pipe(Effect.map((types) => types.some((type) => type?.isErrorType() === true)));
};

const failuresBeforePipeRecovery = (
  checker: Checker,
  directory: string,
  pipe: CallExpression,
  step: Node,
  index: number,
  module: string,
) =>
  Effect.gen(function* () {
    const inputs = yield* pipeStepInputs(checker, pipe, step);
    const failures = yield* resolvedFailuresOf(checker, inputs, module);
    if (Option.isSome(failures)) {
      return failures.value;
    }

    const [initial, ...steps] = (yield* pipedStepsOf(checker, directory, pipe)) ?? [];
    if (initial === undefined) {
      return [];
    }
    const earlier = steps
      .slice(0, index)
      .map((predecessor, position) => ({ predecessor, atStart: position === 0 }))
      .toReversed();
    for (const { predecessor, atStart } of earlier) {
      const precedingInputs = atStart
        ? yield* typeScriptRequest(checker, "read a pipe's initial input", () =>
            checker.getTypeAtLocation([initial]),
          ).pipe(Effect.map((types) => types.filter((type) => type !== undefined)))
        : yield* pipeStepInputs(checker, pipe, predecessor);
      const precedingFailures = yield* resolvedFailuresOf(checker, precedingInputs, module);
      if (Option.isSome(precedingFailures)) {
        const inferenceFailed = yield* hasTypeErrorAtStep(checker, predecessor);
        return inferenceFailed ? precedingFailures.value : [];
      }
    }
    return [];
  });

const directlyAppliedTo = (call: CallExpression) => {
  const wrapper = outermostWrapperOf(call);
  const parent = wrapper.parent;
  const isApplied = isCallExpression(parent) && parent.expression === wrapper;
  return isApplied ? parent.arguments[0] : undefined;
};

const couldPipeARecovery = (call: CallExpression, recoveries: ReadonlySet<CallExpression>) =>
  call.arguments.some((argument) => {
    const node = withoutWrappers(argument);
    return isIdentifier(node) || (isCallExpression(node) && recoveries.has(node));
  });

const recoveryStepsIn = (
  checker: Checker,
  directory: string,
  sourceFile: SourceFile,
  recoveries: ReadonlySet<CallExpression>,
) =>
  Effect.gen(function* () {
    const sites = new Map<
      CallExpression,
      {
        readonly pipe: CallExpression;
        readonly step: Node;
        readonly index: number;
        readonly initialInput: Node | undefined;
      }[]
    >();
    const record = (node: Node, site: NonNullable<ReturnType<typeof sites.get>>[number]) => {
      const isRecovery = isCallExpression(node) && recoveries.has(node);
      if (isRecovery) {
        sites.set(node, [...(sites.get(node) ?? []), site]);
      }
    };
    const aliases: { readonly reference: Node; readonly site: Parameters<typeof record>[1] }[] = [];
    for (const pipe of callsIn(sourceFile).filter((call) => couldPipeARecovery(call, recoveries))) {
      const [input, ...steps] = (yield* pipedStepsOf(checker, directory, pipe)) ?? [];
      for (const [index, step] of steps.entries()) {
        const node = withoutWrappers(step);
        const site = { pipe, step, index, initialInput: index === 0 ? input : undefined };
        if (isIdentifier(node)) {
          aliases.push({ reference: node, site });
        } else {
          record(node, site);
        }
      }
    }
    const symbols =
      aliases.length === 0
        ? []
        : yield* resolvedSymbols(
            checker,
            aliases.map(({ reference }) => reference),
          );
    yield* Effect.forEach(
      aliases,
      ({ site }, index) =>
        Effect.gen(function* () {
          const declaration = symbols[index]?.valueDeclaration;
          if (declaration === undefined) {
            return;
          }
          const node = yield* resolveTypeScriptNode(
            checker,
            "read a piped recovery's declaration",
            declaration,
          );
          const isVariable = node !== undefined && isVariableDeclaration(node);
          const initializer = isVariable ? node.initializer : undefined;
          if (initializer !== undefined) {
            record(withoutWrappers(initializer), site);
          }
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return sites;
  });

export const findWholeLibraryErrors = (
  directory: string,
  checker: Checker,
  sourceFile: SourceFile,
  callees: Effect.Success<ReturnType<typeof effectCalleesIn>>,
  manifestAt: typeof packageManifestAt,
) =>
  Effect.gen(function* () {
    const recoveries = callees.filter(({ name }) => libraryErrors.operations.has(name));
    if (recoveries.length === 0) {
      return [];
    }
    const pipedRecoveries = yield* recoveryStepsIn(
      checker,
      directory,
      sourceFile,
      new Set(recoveries.map(({ call }) => call)),
    );
    const evidence = yield* Effect.forEach(
      recoveries,
      ({ call, module, returnedBySignature }) =>
        Effect.gen(function* () {
          if (returnedBySignature) {
            return [];
          }
          const sites = pipedRecoveries.get(call) ?? [];
          const inputs = [
            call.arguments[0],
            directlyAppliedTo(call),
            ...sites.map(({ initialInput }) => initialInput),
          ].filter((input) => input !== undefined);
          const types =
            inputs.length === 0
              ? []
              : yield* typeScriptRequest(checker, "read the inputs to a named recovery", () =>
                  checker.getTypeAtLocation(inputs),
                );
          const failures = yield* Effect.forEach(types, (type) =>
            type === undefined ? Effect.succeed([]) : failuresOf(checker, type, module),
          );
          const stepFailures = yield* Effect.forEach(
            sites.filter(({ index }) => index > 0),
            ({ pipe, step, index }) =>
              failuresBeforePipeRecovery(checker, directory, pipe, step, index, module),
          );
          const tags = yield* Effect.forEach([...failures.flat(), ...stepFailures.flat()], (type) =>
            tagOfLibraryType(directory, checker, type, manifestAt),
          );
          const names = [...new Set(tags.flat())];
          return names.length === 0 ? [] : [[call.getStart(sourceFile), call.end, names] as const];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return evidence.flat();
  });
