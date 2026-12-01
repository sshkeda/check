import { Cache, Context, Effect, FileSystem, Layer, Path, Predicate, Schema } from "effect";
import type {
  CallExpression,
  Node,
  ShorthandPropertyAssignment,
  SourceFile,
} from "typescript/unstable/ast";
import {
  isCallExpression,
  isShorthandPropertyAssignment,
  isSourceFile,
} from "typescript/unstable/ast/is";
import { SymbolFlags } from "typescript/unstable/async";
import type {
  Checker,
  NodeHandle,
  Symbol as TypeScriptSymbol,
  Type,
} from "typescript/unstable/async";

import { isDeclarationFile, isScript, packagePathOf } from "./classify-files-by-role.ts";
import { compiledFilesOf, makeTypeScriptProject } from "./load-typescript-project.ts";
import {
  TypeScriptApiFailed,
  TypeScriptReturnedNothing,
} from "./project-config-and-tool-errors.ts";
import { ProjectConfigs } from "./read-project-configs.ts";
import { declaredCallee } from "./read-typescript-callee-declarations.ts";
import {
  resolveTypeScriptNode,
  CONCURRENT_TYPESCRIPT_REQUESTS,
  isInNodeModules,
  packageFileOf,
  typeScriptRequest,
} from "./request-typescript-facts.ts";
import { absolutePathOf } from "./resolve-absolute-paths.ts";
import { openedApi } from "./watch-the-typescript-api-process.ts";

const isLibraryFile = (projectDirectory: string, fileName: string) =>
  isInNodeModules(projectDirectory, fileName) || isDeclarationFile(fileName);

export const CUSTOM_CONDITIONS = Schema.Struct({
  customConditions: Schema.optionalKey(Schema.Array(Schema.String)),
});

export const typeMembers = (checker: Checker, type: Type) =>
  type.isUnionType()
    ? typeScriptRequest(checker, "read union members", () => type.getTypes())
    : Effect.succeed([type]);

const CALLS_BY_SOURCE = new WeakMap<SourceFile, readonly CallExpression[]>();

export const callsIn = (sourceFile: SourceFile) => {
  const found = CALLS_BY_SOURCE.get(sourceFile);
  if (found !== undefined) {
    return found;
  }
  const calls: CallExpression[] = [];
  const visit = (node: Node) => {
    if (isCallExpression(node)) {
      calls.push(node);
    }
    node.forEachChild(visit);
  };
  sourceFile.forEachChild(visit);
  CALLS_BY_SOURCE.set(sourceFile, calls);
  return calls;
};

const sharedCheckerQuery = <Input, Value, Failure>(
  read: (checker: Checker, input: Input) => Effect.Effect<Value, Failure>,
  keyOf: (input: Input) => Node | number | string,
) => {
  const queries = new WeakMap<
    Checker,
    Map<Node | number | string, Effect.Effect<Value, Failure>>
  >();
  return (checker: Checker, input: Input) =>
    Effect.gen(function* () {
      const forChecker =
        queries.get(checker) ?? new Map<Node | number | string, Effect.Effect<Value, Failure>>();
      queries.set(checker, forChecker);
      const key = keyOf(input);
      const cached = forChecker.get(key);
      if (cached !== undefined) {
        return yield* cached;
      }
      const query = yield* Effect.cached(read(checker, input));
      const published = forChecker.get(key) ?? query;
      forChecker.set(key, published);
      return yield* published;
    });
};

const signatureAt = (checker: Checker, call: Node) =>
  typeScriptRequest(checker, "resolve a call signature", () => checker.getResolvedSignature(call));

export const callSignatureAt = sharedCheckerQuery(signatureAt, (call) => call);

const readCallDeclaration = (checker: Checker, handle: NodeHandle) =>
  resolveTypeScriptNode(checker, "read a call's declaration", handle).pipe(
    Effect.map(declaredCallee),
  );

export const callDeclarationAt = sharedCheckerQuery(
  readCallDeclaration,
  (handle) => `${handle.path}:${handle.index}`,
);

export const requiredTypeScriptRequest = <Value>(
  owner: Parameters<typeof typeScriptRequest>[0],
  operation: string,
  request: () => Promise<Value | undefined>,
) =>
  typeScriptRequest(owner, operation, request).pipe(
    Effect.filterOrFail(
      Predicate.isNotUndefined,
      () => new TypeScriptReturnedNothing({ operation }),
    ),
  );

const aliasedSymbol = sharedCheckerQuery(
  (checker, symbol: TypeScriptSymbol) =>
    typeScriptRequest(checker, "follow an import alias", () => checker.getAliasedSymbol(symbol)),
  (symbol) => symbol.id,
);

export const followedImportAliases = (
  checker: Checker,
  symbols: readonly (TypeScriptSymbol | undefined)[],
) =>
  Effect.forEach(symbols, (symbol) => {
    const isImportAlias = symbol !== undefined && (symbol.flags & SymbolFlags.Alias) !== 0;
    return isImportAlias ? aliasedSymbol(checker, symbol) : Effect.succeed(symbol);
  });

export const resolvedSymbols = (checker: Checker, references: readonly Node[]) =>
  Effect.gen(function* () {
    if (references.length === 0) {
      return [];
    }
    const symbols = yield* typeScriptRequest(checker, "resolve referenced symbols", () =>
      checker.getSymbolAtLocation(references),
    );
    return yield* followedImportAliases(checker, symbols);
  });

export const parentOf = (node: Node) => (isSourceFile(node) ? undefined : node.parent);

export const nodePosition = (sourceFile: SourceFile, node: Node) => {
  const location = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  return { line: location.line + 1, column: location.character + 1 };
};

const makeTypeScriptProjects = Effect.gen(function* () {
  const scope = yield* Effect.scope;
  const { ownedFilesAmong } = yield* ProjectConfigs;
  return yield* Cache.make({
    capacity: Infinity,
    lookup: (projectFile: string) => makeTypeScriptProject(projectFile, scope, ownedFilesAmong),
  });
});

class TypeScriptProjects extends Context.Service<
  TypeScriptProjects,
  Effect.Success<typeof makeTypeScriptProjects>
>()("@sshkeda/check/TypeScriptProjects") {}

export const TypeScriptProjectsLive = Layer.effect(TypeScriptProjects, makeTypeScriptProjects);

const typeScriptProjectFor = (projectFile: string) =>
  Path.Path.use((path) =>
    TypeScriptProjects.use((projects) => Cache.get(projects, path.normalize(projectFile))),
  );

export const projectConfigFiles = (projectFile: string) =>
  typeScriptProjectFor(projectFile).pipe(Effect.flatMap(({ configFiles }) => configFiles));

const compilerOptionsAndInputsFor = (projectFile: string, configFile: string) =>
  Path.Path.use((path) =>
    typeScriptProjectFor(projectFile).pipe(
      Effect.flatMap(({ compilerOptionsAndInputs }) =>
        compilerOptionsAndInputs(path.normalize(configFile)),
      ),
    ),
  );

export const effectiveCompilerOptions = (projectFile: string, configFile = projectFile) =>
  compilerOptionsAndInputsFor(projectFile, configFile).pipe(
    Effect.map(({ effectiveOptions }) => effectiveOptions),
  );

export const compilesFiles = (projectFile: string, configFile: string) =>
  compilerOptionsAndInputsFor(projectFile, configFile).pipe(Effect.map(({ compiles }) => compiles));

export const includedFiles = (projectFile: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const projectDirectory = path.dirname(yield* absolutePathOf(projectFile));
    const { configFiles, parsedConfig } = yield* typeScriptProjectFor(projectFile);
    const configs = yield* Effect.forEach(yield* configFiles, parsedConfig);
    return new Set(
      configs.flatMap(({ fileNames }) =>
        fileNames.map((fileName) => path.relative(projectDirectory, fileName)),
      ),
    );
  });

const programListing = (projectFile: string) =>
  typeScriptProjectFor(projectFile).pipe(Effect.flatMap(({ listing }) => listing));

export const programFiles = (projectFile: string) =>
  programListing(projectFile).pipe(Effect.map(({ files }) => files));

export const packageSourceFilesOfEachProject = (projectFile: string) =>
  programListing(projectFile).pipe(Effect.map(({ sources }) => sources));

export const checkedSourceFilesAmong = (projectFile: string, tracked: readonly string[]) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const packageDirectory = path.dirname(projectFile);
    const listed = new Set([
      ...(yield* programFiles(projectFile)),
      ...tracked.filter((file) => isScript(file)),
    ]);
    return yield* FileSystem.FileSystem.use((fileSystem) =>
      Effect.gen(function* () {
        const realPackageDirectory = yield* fileSystem.realPath(packageDirectory);
        const realFiles = yield* Effect.forEach(
          listed,
          (file) =>
            fileSystem
              .realPath(path.join(packageDirectory, file))
              .pipe(Effect.map((real) => packagePathOf(path, realPackageDirectory, real))),
          { concurrency: "unbounded" },
        );
        return [
          ...new Set(realFiles.filter((file) => !file.startsWith("..") && listed.has(file))),
        ].toSorted();
      }),
    );
  });

const NO_SYMBOL = undefined;

const factOf = (projectDirectory: string, symbol: TypeScriptSymbol | undefined) =>
  symbol === undefined
    ? undefined
    : {
        id: symbol.id,
        library:
          symbol.declarations.length > 0 &&
          symbol.declarations.every((declaration) =>
            isLibraryFile(projectDirectory, declaration.path),
          ),
      };

export const valueSymbolAt = <Failure>(
  checker: Checker,
  node: Node | undefined,
  located: Effect.Effect<TypeScriptSymbol | undefined, Failure>,
) => {
  const isShorthandPropertyName =
    node !== undefined && isShorthandPropertyAssignment(node.parent) && node.parent.name === node;
  return isShorthandPropertyName
    ? typeScriptRequest(checker, "resolve a shorthand property value", () =>
        checker.getShorthandAssignmentValueSymbol(node.parent),
      )
    : located;
};

export const projectSymbolsIn = (
  projectDirectory: string,
  projects: Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
) => {
  const checkerOf = new Map(
    projects.flatMap(({ checker, allSourceFiles }) =>
      allSourceFiles.map(
        ({ sourceFile, displayName }) => [displayName, { checker, sourceFile }] as const,
      ),
    ),
  );
  return (file: string) => {
    const owner = checkerOf.get(file);
    if (owner === undefined) {
      return;
    }
    return (
      requests: readonly {
        readonly start: number;
        readonly end: number;
        readonly shorthand: boolean;
      }[],
    ) =>
      Effect.gen(function* () {
        if (requests.length === 0) {
          return requests.map(() => NO_SYMBOL);
        }
        const symbols = yield* typeScriptRequest(
          owner.checker,
          "resolve same-file references",
          () =>
            owner.checker.getSymbolAtPosition(
              owner.sourceFile.fileName,
              requests.map(({ start }) => start),
            ),
        );
        const shorthandByNameEnd = new Map<number, ShorthandPropertyAssignment>();
        if (requests.some(({ shorthand }) => shorthand)) {
          const visit = (node: Node) => {
            if (isShorthandPropertyAssignment(node)) {
              shorthandByNameEnd.set(node.name.end, node);
            }
            node.forEachChild(visit);
          };
          owner.sourceFile.forEachChild(visit);
        }
        return yield* Effect.forEach(requests, (request, index) => {
          const shorthand = request.shorthand ? shorthandByNameEnd.get(request.end) : undefined;
          return valueSymbolAt(
            owner.checker,
            shorthand === undefined ? undefined : shorthand.name,
            Effect.succeed(symbols[index]),
          ).pipe(Effect.map((symbol) => factOf(projectDirectory, symbol)));
        });
      });
  };
};

export const packageCalleeOf = (
  checker: Checker,
  projectDirectory: string,
  call: CallExpression,
  isWantedDeclarationFile: (file: string) => boolean,
) =>
  Effect.gen(function* () {
    const signature = yield* callSignatureAt(checker, call);
    const declaration = signature?.declaration;
    const file =
      declaration === undefined ? undefined : packageFileOf(projectDirectory, declaration.path);
    if (declaration === undefined) {
      return;
    }
    if (file === undefined) {
      return;
    }
    if (!isWantedDeclarationFile(file)) {
      return;
    }
    const named = yield* callDeclarationAt(checker, declaration);
    return named === undefined ? undefined : { call, file, ...named };
  });

const isAnyPackageFile = () => true;

export const packageCalleesAmong = (
  checker: Checker,
  projectDirectory: string,
  calls: readonly CallExpression[],
  isWantedDeclarationFile: (file: string) => boolean,
) => {
  const calleeOf = (call: CallExpression) =>
    packageCalleeOf(checker, projectDirectory, call, isWantedDeclarationFile).pipe(
      Effect.map((callee) => (callee === undefined ? [] : [callee])),
    );
  return Effect.suspend(() =>
    Effect.forEach(calls, calleeOf, {
      concurrency: CONCURRENT_TYPESCRIPT_REQUESTS,
    }),
  ).pipe(Effect.map((callees) => callees.flat()));
};

const listPackageCalleesIn = (checker: Checker, projectDirectory: string, sourceFile: SourceFile) =>
  Effect.suspend(() =>
    packageCalleesAmong(checker, projectDirectory, callsIn(sourceFile), isAnyPackageFile),
  );

const PACKAGE_CALLEES_BY_FILE = new WeakMap<SourceFile, ReturnType<typeof listPackageCalleesIn>>();

export const packageCalleesIn = (
  checker: Checker,
  projectDirectory: string,
  sourceFile: SourceFile,
) =>
  Effect.gen(function* () {
    const listed =
      PACKAGE_CALLEES_BY_FILE.get(sourceFile) ??
      (yield* Effect.cached(listPackageCalleesIn(checker, projectDirectory, sourceFile)));
    const cachedCallees = PACKAGE_CALLEES_BY_FILE.get(sourceFile) ?? listed;
    PACKAGE_CALLEES_BY_FILE.set(sourceFile, cachedCallees);
    return yield* cachedCallees;
  });

const listedCompilingPrograms = (
  { projectDirectory, projects }: Effect.Success<ReturnType<typeof compiledFilesOf>>,
  files: readonly string[],
  path: Path.Path,
) =>
  Effect.suspend(() => {
    const wanted = new Set(
      files
        .filter((file) => !isDeclarationFile(file))
        .map((file) => path.resolve(projectDirectory, file)),
    );
    const compiling = projects.map(({ fileNames, program, checker, sourceFileAt }) => ({
      program,
      checker,
      sourceFileAt,
      fileNames: [...fileNames].filter((file) => wanted.has(file)).toSorted(),
    }));
    const compiled = new Set(compiling.flatMap(({ fileNames }) => fileNames));
    const firstUncompiled = [...wanted].find((file) => !compiled.has(file));
    if (firstUncompiled !== undefined) {
      return new TypeScriptApiFailed({
        operation: "read a source file",
        reason: `${path.relative(projectDirectory, firstUncompiled)} is in no project`,
      });
    }
    return Effect.succeed(compiling);
  });

const firstClaims = <Program extends { readonly fileNames: readonly string[] }>(
  compiling: readonly Program[],
) => {
  const claimed = new Set<string>();
  return compiling.map((program) => {
    const fileNames = program.fileNames.filter((file) => !claimed.has(file));
    for (const file of fileNames) {
      claimed.add(file);
    }
    return { ...program, fileNames };
  });
};

const listedOwnedPrograms = (
  compiled: Effect.Success<ReturnType<typeof compiledFilesOf>>,
  files: readonly string[],
  path: Path.Path,
) => listedCompilingPrograms(compiled, files, path).pipe(Effect.map(firstClaims));

export const openTypeScriptOverlay = (
  projectFile: string,
  sourceTextOverrides: ReadonlyMap<string, string>,
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const baseline = yield* typeScriptProjectFor(projectFile);
    const configFiles = yield* baseline.configFiles;
    const api = yield* openedApi(sourceTextOverrides);
    const compiled = yield* compiledFilesOf(projectFile, configFiles, api);
    const files = yield* baseline.ownedFilesAmong(compiled.projectDirectory, compiled.packageFiles);
    return yield* listedCompilingPrograms(compiled, files, path);
  });

export const openTypeScriptCompilingPrograms = (projectFile: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* typeScriptProjectFor(projectFile);
    const compiled = yield* project.compiled;
    const files = yield* project.ownedFilesAmong(compiled.projectDirectory, compiled.packageFiles);
    return yield* listedCompilingPrograms(compiled, files, path);
  });

export const openTypeScriptProjectFiles = (projectFile: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const project = yield* typeScriptProjectFor(projectFile);
    const compiled = yield* project.compiled;
    const { projectDirectory, packageFiles } = compiled;
    const files = yield* project.ownedFilesAmong(projectDirectory, packageFiles);
    const listed = yield* listedOwnedPrograms(compiled, files, path);
    const projects = listed.map(({ checker, sourceFileAt, fileNames }) => ({
      checker,
      sourceFiles: fileNames.map((fileName) => {
        const displayName = path.relative(projectDirectory, fileName);
        const readSourceFile = sourceFileAt(fileName).pipe(
          Effect.flatMap((sourceFile) => {
            const isProjectSource = sourceFile !== undefined && !sourceFile.isDeclarationFile;
            return isProjectSource
              ? Effect.succeed(sourceFile)
              : new TypeScriptApiFailed({
                  operation: "read a source file",
                  reason: `${displayName} is in no project`,
                });
          }),
        );
        return { displayName, readSourceFile };
      }),
    }));
    return { files, projects };
  });

export const openTypeScriptProjects = (projectFile: string) =>
  typeScriptProjectFor(projectFile).pipe(
    Effect.flatMap(({ ownedProjects }) => ownedProjects),
    Effect.flatMap(({ projects }) => projects),
  );
