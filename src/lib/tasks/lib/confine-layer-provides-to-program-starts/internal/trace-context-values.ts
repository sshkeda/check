import { Array as Arrays, Effect, Option } from "effect";
import type { Node } from "typescript/unstable/ast";
import {
  isArrowFunction,
  isBlock,
  isCallExpression,
  isConditionalExpression,
  isFunctionDeclaration,
  isFunctionExpression,
  isParameterDeclaration,
  isReturnStatement,
  isVariableDeclaration,
  isYieldExpression,
} from "typescript/unstable/ast/is";
import { SymbolFlags } from "typescript/unstable/async";
import type { Checker, Symbol as TypeScriptSymbol } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import {
  pipedStepsOf,
  referencedNameOf,
  withoutWrappers,
} from "../../../shared/read-piped-steps-through-wrappers.ts";
import {
  resolveTypeScriptNode,
  typeScriptRequest,
} from "../../../shared/request-typescript-facts.ts";
import type { importedPackageApis } from "./resolve-imported-package-apis.ts";

const {
  effectModule: EFFECT_MODULE,
  layerModule: LAYER_MODULE,
  layerBuilders: LAYER_BUILDERS,
  contextKeepingOperations: CONTEXT_KEEPING_OPERATIONS,
  successContinuations: SUCCESS_CONTINUATIONS,
} = RULE_REGISTRY.layerProvides;

export const anyOf = <Item, Failure>(
  items: Iterable<Item>,
  predicate: (item: Item) => Effect.Effect<boolean, Failure>,
) => Effect.findFirst(items, predicate).pipe(Effect.map(Option.isSome));

const isFunctionLike = (node: Node) =>
  isFunctionDeclaration(node) || isFunctionExpression(node) || isArrowFunction(node);

const returnedBy = (callable: Node) => {
  const body = isFunctionLike(callable) ? callable.body : undefined;
  if (body === undefined) {
    return [];
  }
  if (!isBlock(body)) {
    return [body];
  }
  const returned: Node[] = [];
  const visit = (node: Node) => {
    if (isReturnStatement(node)) {
      returned.push(...(node.expression === undefined ? [] : [node.expression]));
    }
    if (!isFunctionLike(node)) {
      node.forEachChild(visit);
    }
  };
  body.forEachChild(visit);
  return returned;
};

export const isExportOf = (
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
  symbol: TypeScriptSymbol | undefined,
  module: string,
  names: ReadonlySet<string>,
) => symbol !== undefined && names.has(symbol.name) && apis.effectExports.get(symbol.id) === module;

export const tracedValues = (
  checker: Checker,
  apis: Effect.Success<ReturnType<typeof importedPackageApis>>,
) => {
  const cycleCuts: Node[] = [];
  const isAlreadyFollowed = (declaration: Node, seen: ReadonlySet<Node>) => {
    const isFollowed = seen.has(declaration);
    if (isFollowed) {
      cycleCuts.push(declaration);
    }
    return isFollowed;
  };

  const symbolOf = (name: Node) =>
    Effect.gen(function* () {
      const symbol = yield* typeScriptRequest(checker, "resolve a referenced value", () =>
        checker.getSymbolAtLocation(name),
      );
      const isImportAlias = symbol !== undefined && (symbol.flags & SymbolFlags.Alias) !== 0;
      return isImportAlias
        ? yield* typeScriptRequest(checker, "follow an import alias", () =>
            checker.getAliasedSymbol(symbol),
          )
        : symbol;
    });

  const declarationOf = (name: Node) =>
    Effect.gen(function* () {
      const symbol = yield* symbolOf(name);
      const declaration = symbol?.valueDeclaration ?? symbol?.declarations.at(0);
      return declaration === undefined
        ? undefined
        : yield* resolveTypeScriptNode(checker, "read a value's declaration", declaration);
    });

  const isLayerBuilder = (node: Node) =>
    Effect.gen(function* () {
      const name = referencedNameOf(node);
      return (
        name !== undefined && isExportOf(apis, yield* symbolOf(name), LAYER_MODULE, LAYER_BUILDERS)
      );
    });

  const functionReturnsOf = (callee: Node, seen: ReadonlySet<Node>) =>
    Effect.gen(function* () {
      const name = referencedNameOf(callee);
      const declaration = name === undefined ? undefined : yield* declarationOf(name);
      const isUnfollowed = declaration !== undefined && !isAlreadyFollowed(declaration, seen);
      if (!isUnfollowed) {
        return;
      }
      const isInitializedVariable =
        isVariableDeclaration(declaration) && declaration.initializer !== undefined;
      const initializer = isInitializedVariable
        ? withoutWrappers(declaration.initializer)
        : declaration;
      return { returned: returnedBy(initializer), seen: new Set([...seen, declaration]) };
    });

  const stepsBefore = (step: Node) =>
    Effect.gen(function* () {
      const { parent } = step;
      if (!isCallExpression(parent)) {
        return [];
      }
      const steps = yield* pipedStepsOf(checker, apis.projectDirectory, parent);
      return Arrays.takeWhile(steps ?? [], (piped) => piped !== step);
    });

  const effectsContinuedBy = (callback: Node) => {
    const { parent: step } = callback;
    if (!isCallExpression(step)) {
      return Effect.succeed([]);
    }
    const [first] = step.arguments;
    const isDataFirst = step.arguments.length > 1 && first !== undefined && first !== callback;
    return isDataFirst ? Effect.succeed([first]) : stepsBefore(step);
  };

  const isEffectOperation = (callee: Node, operations: ReadonlySet<string>) =>
    Effect.gen(function* () {
      const name = referencedNameOf(callee);
      return (
        name !== undefined && isExportOf(apis, yield* symbolOf(name), EFFECT_MODULE, operations)
      );
    });

  const remembered = (
    known: Map<Node, boolean>,
    node: Node,
    trace: Effect.Effect<boolean, Effect.Error<ReturnType<typeof symbolOf>>>,
  ) =>
    Effect.suspend(() => {
      const result = known.get(node);
      if (result !== undefined) {
        return Effect.succeed(result);
      }
      const cutsBefore = cycleCuts.length;
      return trace.pipe(
        Effect.tap((traced) =>
          Effect.sync(() => {
            const isDefinitive = traced || cycleCuts.length === cutsBefore;
            if (isDefinitive) {
              known.set(node, traced);
            }
          }),
        ),
      );
    });

  const effectsBuildingContexts = new Map<Node, boolean>();
  const builtContexts = new Map<Node, boolean>();

  const tracers = {
    buildsContext: (
      node: Node,
      seen: ReadonlySet<Node>,
    ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof symbolOf>>> =>
      remembered(
        effectsBuildingContexts,
        node,
        Effect.gen(function* () {
          const effect = withoutWrappers(node);
          if (isConditionalExpression(effect)) {
            return yield* anyOf([effect.whenTrue, effect.whenFalse], (branch) =>
              tracers.buildsContext(branch, seen),
            );
          }
          if (yield* isLayerBuilder(effect)) {
            return true;
          }
          const reference = referencedNameOf(effect);
          if (reference !== undefined) {
            const declaration = yield* declarationOf(reference);
            const isUnseenConst =
              declaration !== undefined &&
              !isAlreadyFollowed(declaration, seen) &&
              isVariableDeclaration(declaration) &&
              declaration.initializer !== undefined;
            return (
              isUnseenConst &&
              (yield* tracers.buildsContext(
                declaration.initializer,
                new Set([...seen, declaration]),
              ))
            );
          }
          if (!isCallExpression(effect)) {
            return false;
          }
          const steps = yield* pipedStepsOf(checker, apis.projectDirectory, effect);
          if (steps !== undefined) {
            return yield* anyOf(steps, (step) => tracers.buildsContext(step, seen));
          }
          const callee = withoutWrappers(effect.expression);
          const isCurriedOrBuilder = isCallExpression(callee) || (yield* isLayerBuilder(callee));
          if (isCurriedOrBuilder) {
            return yield* tracers.buildsContext(callee, seen);
          }
          const [input] = effect.arguments;
          const keepsTheInputContext =
            input !== undefined && (yield* isEffectOperation(callee, CONTEXT_KEEPING_OPERATIONS));
          if (keepsTheInputContext) {
            return yield* tracers.buildsContext(input, seen);
          }
          const generated = effect.arguments
            .filter(
              (argument) => isFunctionExpression(argument) && argument.asteriskToken !== undefined,
            )
            .flatMap((generator) => returnedBy(generator));
          if (yield* anyOf(generated, (returned) => tracers.isBuiltContext(returned, seen))) {
            return true;
          }
          const made = yield* functionReturnsOf(callee, seen);
          return (
            made !== undefined &&
            (yield* anyOf(made.returned, (returned) => tracers.buildsContext(returned, made.seen)))
          );
        }),
      ),
    isBuiltContext: (
      node: Node,
      seen: ReadonlySet<Node>,
    ): Effect.Effect<boolean, Effect.Error<ReturnType<typeof symbolOf>>> =>
      remembered(
        builtContexts,
        node,
        Effect.gen(function* () {
          const value = withoutWrappers(node);
          if (isYieldExpression(value)) {
            const isDelegated = value.asteriskToken !== undefined && value.expression !== undefined;
            return isDelegated && (yield* tracers.buildsContext(value.expression, seen));
          }
          const reference = referencedNameOf(value);
          if (reference === undefined) {
            return false;
          }
          const declaration = yield* declarationOf(reference);
          const isUnfollowed = declaration !== undefined && !isAlreadyFollowed(declaration, seen);
          if (!isUnfollowed) {
            return false;
          }
          const followed = new Set([...seen, declaration]);
          if (isVariableDeclaration(declaration)) {
            return (
              declaration.initializer !== undefined &&
              (yield* tracers.isBuiltContext(declaration.initializer, followed))
            );
          }
          if (!isParameterDeclaration(declaration)) {
            return false;
          }
          const { parent: step } = declaration.parent;
          const continuesTheSuccess =
            isCallExpression(step) &&
            (yield* isEffectOperation(step.expression, SUCCESS_CONTINUATIONS));
          if (!continuesTheSuccess) {
            return false;
          }
          return yield* anyOf(yield* effectsContinuedBy(declaration.parent), (continued) =>
            tracers.buildsContext(continued, followed),
          );
        }),
      ),
  };

  return tracers;
};
