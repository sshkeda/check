import { Array as Arrays, Effect, FileSystem, Hash, Path, Predicate } from "effect";
import { parseSync } from "oxc-parser";
import type { Node, Program } from "oxc-parser";

import { ModuleRequestUnresolvable } from "../../../../../shared/project-input-errors.ts";
import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import { inEachPackage } from "../../../shared/check-each-nested-package.ts";
import { isScript } from "../../../shared/classify-files-by-role.ts";
import { lineNumbersIn } from "../../../shared/count-the-line-of-an-offset.ts";
import { runtimeModuleResolver } from "../../../shared/create-the-module-resolver.ts";
import { quietViolations } from "../../../shared/print-failures-and-keep-detail-in-the-trace.ts";
import { DEFAULT_EXPORT, unresolvedRequestOf } from "./find-function-bindings.ts";
import { IMPORTED, LOCAL, MODULE_SCOPE, namedFunctionsIn } from "./list-named-functions.ts";

const {
  check: DUPLICATE_FUNCTIONS,
  fieldsOutsideTheCode: FIELDS_OUTSIDE_THE_CODE,
  DuplicateFunction,
  DuplicateFunctions,
} = RULE_REGISTRY.duplicateFunctions;

const CONCURRENT_FILE_READS = 32;
const DEFINITION_DEPTH = 8;
const DEFINITION = "definition";
const CYCLE_BACK = "cycle";
const NAMESPACE = "namespace";
const NO_PACKAGE_FILE = "";
const codeOf = (values: readonly unknown[]): string =>
  values
    .map((value) => {
      if (Arrays.isArray(value)) {
        return `[${codeOf(value)}]`;
      }
      if (Predicate.isObject(value)) {
        const fields = Object.entries(value).filter(
          ([field]) => !FIELDS_OUTSIDE_THE_CODE.has(field),
        );
        const names = fields.map(([field]) => field).join(",");
        return `{${names}:${codeOf(fields.map(([, fieldValue]) => fieldValue))}}`;
      }
      const text = String(value);
      return `${typeof value}${text.length}:${text}`;
    })
    .join(",");

const hashOfTheCode = (values: readonly unknown[]): number =>
  Hash.array(
    values.map((value) => {
      if (Arrays.isArray(value)) {
        return hashOfTheCode(value);
      }
      if (Predicate.isObject(value)) {
        return hashOfTheCode(
          Object.entries(value)
            .filter(([field]) => !FIELDS_OUTSIDE_THE_CODE.has(field))
            .flat(),
        );
      }
      return Hash.string(String(value));
    }),
  );

const isInside = (inner: { start: number; end: number }, outer: { start: number; end: number }) =>
  inner !== outer && outer.start <= inner.start && inner.end <= outer.end;

const keptByTrimming = (
  keys: readonly string[],
  counted: (key: string) => readonly string[],
  released: (key: string) => readonly string[],
) => {
  const kept = new Set(keys);
  const left = new Map(
    keys.map((key) => [key, counted(key).filter((other) => kept.has(other)).length]),
  );
  const trimmed = keys.filter((key) => left.get(key) === 0);
  for (const key of trimmed) {
    kept.delete(key);
    for (const other of released(key).filter((known) => left.has(known))) {
      const stillLeft = (left.get(other) ?? 0) - 1;
      left.set(other, stillLeft);
      if (stillLeft === 0) {
        trimmed.push(other);
      }
    }
  }
  return [...kept];
};

const exportKey = (file: string, name: string) => `${file}\0${name}`;

const valuesOfCaptures = (
  parsedByPath: ReadonlyMap<
    string,
    Pick<ReturnType<typeof namedFunctionsIn>, "definitions" | "exports" | "stars">
  >,
  packageFileOf: (importer: string, request: string) => string | undefined,
  packageModules?: {
    readonly fileOf: (importer: string, request: string) => string | undefined;
    readonly namespaceOf: (file: string, name: string) => string | undefined;
  },
) => {
  const codeTexts = new Map<Node | readonly unknown[], string>();
  const codeTextOf = (code: Node | readonly unknown[]) => {
    const known = codeTexts.get(code);
    if (known !== undefined) {
      return known;
    }
    const text = codeOf([code]);
    codeTexts.set(code, text);
    return text;
  };
  const starFilesOf = (file: string) =>
    (parsedByPath.get(file)?.stars ?? []).map(
      (request) => packageFileOf(file, request) ?? NO_PACKAGE_FILE,
    );
  const routeOf = (file: string, name: string) => {
    const explicit = parsedByPath.get(file)?.exports.get(name);
    if (explicit !== undefined) {
      const [kind, importer, request, importedOrLocalName] = explicit;
      const target =
        kind === IMPORTED ? packageFileOf(String(importer), String(request)) : undefined;
      const isAFollowedReExport = target !== undefined && importedOrLocalName !== undefined;
      if (isAFollowedReExport) {
        return { end: undefined, next: [[target, String(importedOrLocalName)] as const] };
      }
      const declaration =
        kind === IMPORTED
          ? `${target ?? unresolvedRequestOf(String(importer), String(request))}\0${importedOrLocalName ?? NAMESPACE}`
          : `${file}\0${String(importedOrLocalName)}`;
      return { end: [declaration, [file, name] as const] as const, next: [] };
    }
    if (name === DEFAULT_EXPORT) {
      return { end: undefined, next: [] };
    }
    const targets = starFilesOf(file);
    const isAnyUnresolved = targets.includes(NO_PACKAGE_FILE);
    return {
      end: isAnyUnresolved
        ? ([NO_PACKAGE_FILE, [NO_PACKAGE_FILE, name] as const] as const)
        : undefined,
      next: targets
        .filter((target) => target !== NO_PACKAGE_FILE)
        .map((target) => [target, name] as const),
    };
  };
  const declarationsOfExport = new Map<string, ReadonlyMap<string, readonly [string, string]>>();
  const declarationsOf = (file: string, name: string) => {
    const queried = exportKey(file, name);
    const known = declarationsOfExport.get(queried);
    if (known !== undefined) {
      return known;
    }
    const routes = new Map([[queried, routeOf(file, name)]]);
    const predecessors = new Map<string, string[]>([[queried, []]]);
    const reached = [queried];
    for (const key of reached) {
      for (const next of routes.get(key)?.next ?? []) {
        const nextKey = exportKey(...next);
        if (declarationsOfExport.has(nextKey)) {
          continue;
        }
        if (!routes.has(nextKey)) {
          routes.set(nextKey, routeOf(...next));
          predecessors.set(nextKey, []);
          reached.push(nextKey);
        }
        predecessors.get(nextKey)?.push(key);
      }
    }
    const found = new Map(
      reached.map((key) => [key, new Map<string, readonly [string, string]>()] as const),
    );
    const isAdded = (key: string, declaration: string, at: readonly [string, string]) => {
      const declarations = found.get(key);
      const isKnown = declarations === undefined || declarations.has(declaration);
      if (isKnown) {
        return false;
      }
      declarations.set(declaration, at);
      return true;
    };
    for (const key of reached) {
      const route = routes.get(key);
      if (route?.end !== undefined) {
        isAdded(key, route.end[0], route.end[1]);
      }
      for (const next of route?.next ?? []) {
        for (const [declaration, at] of declarationsOfExport.get(exportKey(...next)) ?? []) {
          isAdded(key, declaration, at);
        }
      }
    }
    const grown = [...reached];
    for (const key of grown) {
      const declarations = [...(found.get(key) ?? [])];
      for (const before of predecessors.get(key) ?? []) {
        const additions = declarations.map(([declaration, at]) => isAdded(before, declaration, at));
        if (additions.includes(true)) {
          grown.push(before);
        }
      }
    }
    for (const [key, declarations] of found) {
      declarationsOfExport.set(key, declarations);
    }
    return found.get(queried) ?? new Map<string, readonly [string, string]>();
  };
  const bindingPassedOnByStars = (file: string, name: string) => {
    const [only, ...others] = declarationsOf(file, name);
    const isOneKnownBinding =
      only !== undefined && others.length === 0 && only[0] !== NO_PACKAGE_FILE;
    return isOneKnownBinding ? only[1] : undefined;
  };
  const ownNames = (owner: string) => [...(parsedByPath.get(owner)?.exports.keys() ?? [])];
  const namesOfNamespace = new Map<string, readonly string[] | undefined>();
  const exportedNamesOf = (file: string) => {
    if (namesOfNamespace.has(file)) {
      return namesOfNamespace.get(file);
    }
    const reached = [file];
    const isReached = new Set(reached);
    for (const passing of reached) {
      for (const target of starFilesOf(passing)) {
        if (!isReached.has(target)) {
          isReached.add(target);
          reached.push(target);
        }
      }
    }
    const own = ownNames(file);
    const fromStars = reached
      .slice(1)
      .flatMap((passing) => ownNames(passing))
      .filter((name) => {
        const isPassedOn = name !== DEFAULT_EXPORT && !own.includes(name);
        return isPassedOn && bindingPassedOnByStars(file, name) !== undefined;
      });
    const names = isReached.has(NO_PACKAGE_FILE)
      ? undefined
      : [...new Set([...own, ...fromStars])].toSorted();
    namesOfNamespace.set(file, names);
    return names;
  };
  const exportStepOf = (file: string, name: string) => {
    const leaf = [IMPORTED, file, name];
    const key = `${file}\0${name}\0${IMPORTED}`;
    const explicit = parsedByPath.get(file)?.exports.get(name);
    if (explicit !== undefined) {
      return { kind: "export", key, leaf, capture: explicit, file, name } as const;
    }
    const binding = bindingPassedOnByStars(file, name);
    return binding === undefined
      ? ({ kind: "leaf", value: leaf } as const)
      : ({
          kind: "export",
          key,
          leaf,
          capture: undefined,
          file: binding[0],
          name: binding[1],
        } as const);
  };
  const stepOfCapture = (
    capture: ReturnType<typeof namedFunctionsIn>["functions"][number]["captures"][number],
  ) => {
    const [kind, path, scope, name] = capture;
    if (kind === IMPORTED) {
      const [, importer, request, ...imported] = capture;
      const file = packageFileOf(String(importer), String(request));
      if (file === undefined) {
        const module = packageModules?.fileOf(String(importer), String(request));
        const [first, ...rest] = imported;
        const isAModuleMember = module !== undefined && first !== undefined;
        const namespace = isAModuleMember
          ? packageModules?.namespaceOf(module, String(first))
          : undefined;
        const resolvedValue =
          namespace === undefined
            ? [IMPORTED, module, ...imported]
            : [IMPORTED, namespace, ...rest];
        const value =
          module === undefined
            ? [IMPORTED, unresolvedRequestOf(String(importer), String(request)), ...imported]
            : resolvedValue;
        return { kind: "leaf", value } as const;
      }
      const [exportedName] = imported;
      if (exportedName !== undefined) {
        return exportStepOf(file, String(exportedName));
      }
      const names = exportedNamesOf(file);
      const leaf = [IMPORTED, file];
      return names === undefined
        ? ({ kind: "leaf", value: leaf } as const)
        : ({ kind: "namespace", key: `${file}\0${NAMESPACE}`, leaf, file, names } as const);
    }
    const isModuleLocal = kind === LOCAL && scope === MODULE_SCOPE;
    const definition = isModuleLocal
      ? parsedByPath.get(String(path))?.definitions.get(String(name))
      : undefined;
    if (definition === undefined) {
      return { kind: "leaf", value: capture } as const;
    }
    const key = `${String(path)}\0${String(name)}`;
    return { kind: "definition", key, leaf: capture, definition } as const;
  };
  const nextOfExport = (step: Extract<ReturnType<typeof stepOfCapture>, { kind: "export" }>) =>
    step.capture === undefined ? exportStepOf(step.file, step.name) : stepOfCapture(step.capture);
  const nextStepsOf = (step: Exclude<ReturnType<typeof stepOfCapture>, { kind: "leaf" }>) => {
    if (step.kind === "export") {
      return [nextOfExport(step)];
    }
    if (step.kind === "namespace") {
      return step.names.map((name) => exportStepOf(step.file, name));
    }
    return step.definition.captures.map((used) => stepOfCapture(used));
  };
  const successorKeys = new Map<string, readonly string[]>();
  const onACycle = new Set<string>();
  const explore = (start: Exclude<ReturnType<typeof stepOfCapture>, { kind: "leaf" }>) => {
    const found = [start];
    successorKeys.set(start.key, []);
    for (const step of found) {
      const nexts = nextStepsOf(step).flatMap((next) => (next.kind === "leaf" ? [] : [next]));
      successorKeys.set(
        step.key,
        nexts.map((next) => next.key),
      );
      for (const next of nexts) {
        if (!successorKeys.has(next.key)) {
          successorKeys.set(next.key, []);
          found.push(next);
        }
      }
    }
    const keys = found.map((step) => step.key);
    const predecessorKeys = new Map<string, string[]>(keys.map((key) => [key, []]));
    for (const key of keys) {
      for (const next of successorKeys.get(key) ?? []) {
        predecessorKeys.get(next)?.push(key);
      }
    }
    const successorsOf = (key: string) => successorKeys.get(key) ?? [];
    const predecessorsOf = (key: string) => predecessorKeys.get(key) ?? [];
    const reachingACycle = keptByTrimming(keys, successorsOf, predecessorsOf);
    for (const key of keptByTrimming(reachingACycle, predecessorsOf, successorsOf)) {
      onACycle.add(key);
    }
  };
  const isOnACycle = (step: Exclude<ReturnType<typeof stepOfCapture>, { kind: "leaf" }>) => {
    if (!successorKeys.has(step.key)) {
      explore(step);
    }
    return onACycle.has(step.key);
  };
  const tokens = new Map<string, number>();
  const tokenOf = (value: readonly unknown[]) => {
    const text = codeOf(value);
    const known = tokens.get(text);
    if (known !== undefined) {
      return known;
    }
    tokens.set(text, tokens.size);
    return tokens.size - 1;
  };
  const expansions = new Map<string, number>();
  const tokenOfStep = (
    step: ReturnType<typeof stepOfCapture>,
    followed: readonly string[],
  ): number => {
    if (step.kind === "leaf") {
      return tokenOf(step.value);
    }
    const cycleStart = followed.indexOf(step.key);
    if (cycleStart !== -1) {
      return tokenOf([CYCLE_BACK, followed.length - cycleStart]);
    }
    if (followed.length >= DEFINITION_DEPTH) {
      return tokenOf(step.leaf);
    }
    const expansion = `${step.key}\0${DEFINITION_DEPTH - followed.length}`;
    const isTheSameOnEveryPath = !isOnACycle(step);
    const known = isTheSameOnEveryPath ? expansions.get(expansion) : undefined;
    if (known !== undefined) {
      return known;
    }
    const inside = [...followed, step.key];
    const tokenInside = (next: ReturnType<typeof stepOfCapture>) => tokenOfStep(next, inside);
    const token =
      step.kind === "export"
        ? tokenInside(nextOfExport(step))
        : tokenOf(
            step.kind === "namespace"
              ? [NAMESPACE, step.names, nextStepsOf(step).map((next) => tokenInside(next))]
              : [
                  DEFINITION,
                  codeTextOf(step.definition.code),
                  nextStepsOf(step).map((next) => tokenInside(next)),
                ],
          );
    if (isTheSameOnEveryPath) {
      expansions.set(expansion, token);
    }
    return token;
  };
  return (captures: ReturnType<typeof namedFunctionsIn>["functions"][number]["captures"]) =>
    captures.map((capture) => tokenOfStep(stepOfCapture(capture), []));
};

export const scriptsWithTheirFunctions = (
  sources: readonly { readonly path: string; readonly text: string }[],
) =>
  sources.map(({ path, text }) => ({
    path,
    lineAt: lineNumbersIn(text),
    ...namedFunctionsIn(path, text),
  }));

export const duplicateFunctionViolations = (
  parsed: ReturnType<typeof scriptsWithTheirFunctions>,
  packageFileOf: (importer: string, request: string) => string | undefined,
  shownPathOf = (path: string) => path,
  packageModules?: Parameters<typeof valuesOfCaptures>[2],
) => {
  const usedValuesOf = valuesOfCaptures(
    new Map(parsed.map((file) => [file.path, file])),
    packageFileOf,
    packageModules,
  );
  const candidates = parsed.flatMap(({ path, lineAt, functions }) =>
    functions.map(({ name, start, end, code, captures }) => ({
      name,
      path,
      start,
      end,
      code,
      captures,
      line: lineAt(start),
    })),
  );
  const likelyCopies = [...Map.groupBy(candidates, ({ code }) => hashOfTheCode([code])).values()]
    .filter((group) => group.length > 1)
    .flat();
  const likelyCopyStarts = new Set(likelyCopies.map(({ path, start }) => `${path}:${start}`));
  const copyGroups = [
    ...Map.groupBy(
      candidates.filter(({ path, start }) => likelyCopyStarts.has(`${path}:${start}`)),
      ({ code, captures }) => codeOf([code, usedValuesOf(captures)]),
    ).values(),
  ].filter((group) => group.length > 1);
  const copiesByPath = Map.groupBy(copyGroups.flat(), ({ path }) => path);
  const isInsideAnotherCopy = (member: (typeof copyGroups)[number][number]) =>
    copiesByPath.get(member.path)?.some((outer) => isInside(member, outer)) === true;
  return copyGroups
    .filter((group) => !group.every((member) => isInsideAnotherCopy(member)))
    .flatMap(([first, ...others]) =>
      first === undefined
        ? []
        : [
            new DuplicateFunction({
              location: `${first.path}:${first.line}`,
              functionName: first.name,
              copies: others.map(({ path, line }) => `${shownPathOf(path)}:${line}`),
            }),
          ],
    );
};

const requestKey = (importer: string, request: string) => `${importer}\0${request}`;

const namespaceReExportIn = (statement: Program["body"][number]) => {
  if (statement.type !== "ExportAllDeclaration") {
    return [];
  }
  const { exported } = statement;
  if (exported === null) {
    return [];
  }
  const name = exported.type === "Identifier" ? exported.name : exported.value;
  return [{ name, request: statement.source.value }];
};

export const findDuplicateFunctions = (directory: string, shownDirectory = ".") =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const scripts = (yield* project.ownedFilesIn(directory)).filter((file) => isScript(file));
    const sources = yield* Effect.forEach(
      scripts,
      (file) =>
        project
          .textAt(path.join(directory, file))
          .pipe(Effect.map((text) => ({ path: file, text }))),
      { concurrency: CONCURRENT_FILE_READS },
    );
    const parsed = scriptsWithTheirFunctions(sources);
    const packageDirectory = yield* fileSystem.realPath(directory);
    const packageScripts = new Set(scripts);
    const runtimeResolver = yield* runtimeModuleResolver;
    const loadedFileOf = (importingFile: string, request: string) =>
      Effect.tryPromise({
        try: () => runtimeResolver.resolveFileAsync(importingFile, request),
        catch: (cause) =>
          new ModuleRequestUnresolvable({ request, importingFile, reason: String(cause) }),
      }).pipe(
        Effect.map((resolution) => resolution.path),
        Effect.catchTag("ModuleRequestUnresolvable", () => Effect.undefined),
      );
    const resolved = yield* Effect.forEach(
      parsed.flatMap(({ path: importer, requests }) =>
        requests.map((request) => ({ importer, request })),
      ),
      ({ importer, request }) =>
        project
          .resolveModuleRequest({
            request,
            importingFile: path.join(packageDirectory, importer),
            customConditions: [],
            projectDirectory: packageDirectory,
          })
          .pipe(
            Effect.flatMap((resolution) => {
              const file =
                resolution === undefined
                  ? undefined
                  : path.relative(packageDirectory, resolution.file);
              const isAPackageScript = file !== undefined && packageScripts.has(file);
              if (isAPackageScript) {
                return Effect.succeed([
                  { key: requestKey(importer, request), file, isPackageScript: true },
                ]);
              }
              return loadedFileOf(path.join(packageDirectory, importer), request).pipe(
                Effect.map((loaded) =>
                  loaded === undefined
                    ? []
                    : [
                        {
                          key: requestKey(importer, request),
                          file: loaded,
                          isPackageScript: false,
                        },
                      ],
                ),
              );
            }),
            Effect.catchTag("ModuleRequestUnresolvable", () => Effect.succeed([])),
          ),
      { concurrency: CONCURRENT_FILE_READS },
    );
    const resolutions = resolved.flat();
    const packageFiles = new Map(
      resolutions.flatMap(({ key, file, isPackageScript }) =>
        isPackageScript ? [[key, file] as const] : [],
      ),
    );
    const moduleFiles = new Map(
      resolutions.flatMap(({ key, file, isPackageScript }) =>
        isPackageScript ? [] : [[key, file] as const],
      ),
    );
    const reExports = yield* Effect.forEach(
      [...new Set(moduleFiles.values())],
      (file) =>
        Effect.gen(function* () {
          const { program } = parseSync(file, yield* project.textAt(file), { astType: "ts" });
          const namespaced = program.body.flatMap((statement) => namespaceReExportIn(statement));
          return yield* Effect.forEach(namespaced, ({ name, request }) =>
            loadedFileOf(file, request).pipe(
              Effect.map((loaded) =>
                loaded === undefined ? [] : [[exportKey(file, name), loaded] as const],
              ),
            ),
          );
        }),
      { concurrency: CONCURRENT_FILE_READS },
    );
    const namespaces = new Map(reExports.flat().flat());
    const violations = duplicateFunctionViolations(
      parsed,
      (importer, request) => packageFiles.get(requestKey(importer, request)),
      (file) => path.join(shownDirectory, file),
      {
        fileOf: (importer, request) => moduleFiles.get(requestKey(importer, request)),
        namespaceOf: (file, name) => namespaces.get(exportKey(file, name)),
      },
    );
    if (violations.length > 0) {
      return yield* new DuplicateFunctions({ violations });
    }
  });

export const duplicateFunctionsOfEachPackage = inEachPackage(
  DUPLICATE_FUNCTIONS,
  (packageDirectory, packageDirectoryFromTheProject) =>
    findDuplicateFunctions(packageDirectory, packageDirectoryFromTheProject).pipe(
      quietViolations(DUPLICATE_FUNCTIONS),
    ),
);
