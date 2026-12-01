import { Effect, Path } from "effect";
import type { CallExpression, Node, SourceFile } from "typescript/unstable/ast";
import {
  isCallExpression,
  isExpressionStatement,
  isPropertyAccessExpression,
  isVoidExpression,
  isYieldExpression,
} from "typescript/unstable/ast/is";
import type { Checker } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  callsIn,
  nodePosition,
  packageCalleesIn,
  resolvedSymbols,
} from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import {
  outermostWrapperOf,
  pipeStepInputs,
  referencedNameOf,
  withoutWrappers,
} from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  packageFileOf,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import { absolutePathOf } from "../../../shared/resolve-absolute-paths.ts";
import { failuresOf, namedFailures } from "./read-fork-failure-types.ts";

const {
  declarationFile: EFFECT_DECLARATION_FILE,
  runForkName: RUN_FORK,
  runForkWithName: RUN_FORK_WITH,
  fiberForks: FIBER_FORKS,
  effectForks: EFFECT_FORKS,
  bareForks: BARE_FORKS,
  failureHidingSteps: FAILURE_HIDING_STEPS,
  valueDiscards: VALUE_DISCARDS,
  stepNames: STEP_NAMES,
  ForkFailureUnobserved,
  UnobservedForkFailuresRefused,
} = RULE_REGISTRY.forkFailures;

const PIPE = "pipe";

const pipedStepsOf = (call: CallExpression) => {
  if (referencedNameOf(call.expression)?.text !== PIPE) {
    return;
  }
  const callee = withoutWrappers(call.expression);
  return isPropertyAccessExpression(callee)
    ? [callee.expression, ...call.arguments]
    : [...call.arguments];
};

const isSameNode = (left: Node, right: Node) => left.pos === right.pos && left.end === right.end;

const pipePositionOf = (node: Node) => {
  const outer = outermostWrapperOf(node);
  const { parent } = outer;
  const isReceiver = isPropertyAccessExpression(parent) && parent.expression === outer;
  const call = isReceiver ? parent.parent : parent;
  if (!isCallExpression(call)) {
    return;
  }
  const steps = pipedStepsOf(call);
  const index = steps?.findIndex((step) => isSameNode(step, outer)) ?? -1;
  const isPiped = steps !== undefined && index >= 0;
  return isPiped ? { pipe: call, steps, index } : undefined;
};

const isThrownAway = (value: Node) => {
  const { parent } = outermostWrapperOf(value);
  return isExpressionStatement(parent) || isVoidExpression(parent);
};

const isYieldedAndThrownAway = (value: Node) => {
  const { parent } = outermostWrapperOf(value);
  const isDelegated = isYieldExpression(parent) && parent.asteriskToken !== undefined;
  return isDelegated && isThrownAway(parent);
};

const fileViolations = (
  checker: Checker,
  projectDirectory: string,
  sourceFile: SourceFile,
  displayName: string,
) =>
  Effect.gen(function* () {
    const callees = yield* packageCalleesIn(checker, projectDirectory, sourceFile);
    const operationOfCall = new Map(
      callees.flatMap(({ call, file, name, returnedBySignature }) =>
        file === EFFECT_DECLARATION_FILE ? [[call, { name, returnedBySignature }] as const] : [],
      ),
    );
    const bareSteps = callsIn(sourceFile)
      .flatMap((call) => pipedStepsOf(call)?.slice(1) ?? [])
      .map((step) => withoutWrappers(step))
      .filter((step) => !isCallExpression(step))
      .flatMap((step) => {
        const name = referencedNameOf(step);
        const isNamedLikeAStep = name !== undefined && STEP_NAMES.has(name.text);
        return isNamedLikeAStep ? [{ step, name }] : [];
      });
    const stepSymbols = yield* resolvedSymbols(
      checker,
      bareSteps.map(({ name }) => name),
    );
    const operationOfStep = new Map(
      bareSteps.flatMap(({ step }, index) => {
        const symbol = stepSymbols[index];
        const declaration = symbol?.declarations.at(0);
        const file =
          declaration === undefined ? undefined : packageFileOf(projectDirectory, declaration.path);
        const isEffectStep = symbol !== undefined && file === EFFECT_DECLARATION_FILE;
        return isEffectStep
          ? [[step, { name: symbol.name, returnedBySignature: false }] as const]
          : [];
      }),
    );
    const isOperation = (node: Node, names: ReadonlySet<string>) => {
      const value = withoutWrappers(node);
      const operation = isCallExpression(value)
        ? operationOfCall.get(value)
        : operationOfStep.get(value);
      return operation !== undefined && names.has(operation.name);
    };

    const typesAt = (node: Node) =>
      typeScriptRequest(checker, "read a forked effect's type", () =>
        checker.getTypeAtLocation(node),
      ).pipe(Effect.map((type) => (type === undefined ? [] : [type])));

    const effectsBeforeHiding = (effect: Node) => {
      const value = withoutWrappers(effect);
      if (!isCallExpression(value)) {
        return typesAt(effect);
      }
      const steps = pipedStepsOf(value);
      const lastStep = steps?.at(-1);
      if (lastStep === undefined) {
        const [hidden] = value.arguments;
        const isHidingCall = hidden !== undefined && isOperation(value, FAILURE_HIDING_STEPS);
        return isHidingCall ? typesAt(hidden) : typesAt(effect);
      }
      const isHidingStep =
        steps !== undefined && steps.length > 1 && isOperation(lastStep, FAILURE_HIDING_STEPS);
      return isHidingStep ? pipeStepInputs(checker, value, lastStep) : typesAt(effect);
    };

    const forkedEffects = (fork: Node, input: Node | undefined) => {
      if (input !== undefined) {
        return effectsBeforeHiding(input);
      }
      const position = pipePositionOf(fork);
      const isStep = position !== undefined && position.index > 0;
      if (!isStep) {
        return Effect.succeed([]);
      }
      const stepBefore = position.steps.at(position.index - 1);
      if (stepBefore === undefined) {
        return Effect.succeed([]);
      }
      if (position.index === 1) {
        return effectsBeforeHiding(stepBefore);
      }
      return isOperation(stepBefore, FAILURE_HIDING_STEPS)
        ? pipeStepInputs(checker, position.pipe, stepBefore)
        : pipeStepInputs(checker, position.pipe, fork);
    };

    const isDropped = (fork: Node, name: string) => {
      const position = pipePositionOf(fork);
      const laterSteps = position?.steps.slice(position.index + 1) ?? [];
      const value = position?.pipe ?? fork;
      if (FIBER_FORKS.has(name)) {
        return laterSteps.length === 0 && isThrownAway(value);
      }
      const [nextStep] = laterSteps;
      const isFiberDiscarded = nextStep === undefined || isOperation(nextStep, VALUE_DISCARDS);
      return isFiberDiscarded && isYieldedAndThrownAway(value);
    };

    const forks = [
      ...[...operationOfCall].flatMap(([call, { name, returnedBySignature }]) => {
        const isFork = FIBER_FORKS.has(name) || EFFECT_FORKS.has(name);
        const position = pipePositionOf(call);
        const isStep = position !== undefined && position.index > 0;
        const isRunnerMade = name === RUN_FORK_WITH && !returnedBySignature;
        const isPipedRunFork = isStep && name === RUN_FORK;
        const isSkipped = !isFork || isPipedRunFork;
        if (isSkipped) {
          return [];
        }
        if (isStep) {
          return [{ fork: call, name, input: undefined }];
        }
        const curried = call.parent;
        const isCalledAtOnce =
          EFFECT_FORKS.has(name) &&
          isCallExpression(curried) &&
          curried.expression === call &&
          !operationOfCall.has(curried);
        if (isCalledAtOnce) {
          return [{ fork: curried, name, input: curried.arguments.at(0) }];
        }
        return isRunnerMade ? [] : [{ fork: call, name, input: call.arguments.at(0) }];
      }),
      ...[...operationOfStep].flatMap(([step, { name }]) =>
        BARE_FORKS.has(name) ? [{ fork: step, name, input: undefined }] : [],
      ),
    ]
      .filter(({ fork, name }) => isDropped(fork, name))
      .toSorted((left, right) => left.fork.pos - right.fork.pos);

    const violations = yield* Effect.forEach(
      forks,
      ({ fork, name, input }) =>
        Effect.gen(function* () {
          const effects = yield* forkedEffects(fork, input);
          const failureTypes = yield* Effect.forEach(effects, (effect) =>
            failuresOf(checker, effect),
          );
          const [firstFailure, ...otherFailures] = yield* namedFailures(
            checker,
            failureTypes.flat(),
          );
          if (firstFailure === undefined) {
            return [];
          }
          const { line, column } = nodePosition(sourceFile, fork);
          return [
            new ForkFailureUnobserved({
              location: `${displayName}:${line}:${column}`,
              fork: `Effect.${name}`,
              failures: [firstFailure, ...otherFailures],
            }),
          ];
        }),
      { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
    );
    return violations.flat();
  });

export const findUnobservedForkFailures = <OpeningError, OpeningRequirement>(
  projectFile: string,
  openedProjects: Effect.Effect<
    Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
    OpeningError,
    OpeningRequirement
  >,
) =>
  Effect.gen(function* () {
    const projectDirectory = (yield* Path.Path).dirname(yield* absolutePathOf(projectFile));
    const violationsOfEachProject = yield* Effect.forEach(
      yield* openedProjects,
      ({ checker, sourceFiles }) =>
        Effect.forEach(
          sourceFiles,
          ({ sourceFile, displayName }) =>
            fileViolations(checker, projectDirectory, sourceFile, displayName),
          { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
        ),
    );
    const violations = violationsOfEachProject.flat().flat();
    if (violations.length > 0) {
      return yield* new UnobservedForkFailuresRefused({ violations });
    }
  });
