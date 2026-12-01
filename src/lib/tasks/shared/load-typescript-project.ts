import {
  Array as Arrays,
  Cache,
  Effect,
  FileSystem,
  Path,
  Predicate,
  Schema,
  Scope,
  Semaphore,
} from "effect";
import type { SourceFile } from "typescript/unstable/ast";
import type { API } from "typescript/unstable/async";

import { RULE_REGISTRY } from "../../rule-registry/index.ts";
import { isDeclarationFile, isScript } from "./classify-files-by-role.ts";
import { isInsideAnyDirectory, nestedPackageDirectoriesAmong } from "./list-package-files.ts";
import {
  ProgramFilesOutsideProject,
  TypeScriptApiFailed,
  TypeScriptReturnedNothing,
} from "./project-config-and-tool-errors.ts";
import type { ProjectConfigs } from "./read-project-configs.ts";
import {
  CONCURRENT_TYPESCRIPT_REQUESTS,
  isInNodeModules,
  shareTypeScriptRequestOwner,
  typeScriptRequest,
  typeScriptSourceRequest,
} from "./request-typescript-facts.ts";
import { absolutePathOf } from "./resolve-absolute-paths.ts";
import { openedApi, shareSourceFileRequests } from "./watch-the-typescript-api-process.ts";

export const TYPESCRIPT_PROJECT_FILE = "tsconfig.json";

const COMPILER_OPTIONS = Schema.Record(Schema.String, Schema.Json);

const {
  references: PROJECT_REFERENCES,
  TypeScriptProjectFileMissing,
  TypeScriptConfigUnparsable,
  ProjectReferencesUndecodable,
  AbsoluteProjectReference,
} = RULE_REGISTRY.typescriptConfig;

export const parsedProjectFile = (configFile: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const text = yield* fileSystem
      .readFileString(configFile)
      .pipe(
        Effect.catchReason("PlatformError", "NotFound", () =>
          Effect.fail(new TypeScriptProjectFileMissing({ projectFile: configFile })),
        ),
      );
    return yield* Effect.try({
      try: () => Bun.JSONC.parse(text),
      catch: (cause) =>
        new TypeScriptConfigUnparsable({ projectFile: configFile, reason: String(cause) }),
    });
  });

const referencesOf = (configFile: string) =>
  Effect.gen(function* () {
    const parsed = yield* parsedProjectFile(configFile);
    const decoded = yield* Schema.decodeUnknownEffect(PROJECT_REFERENCES)(parsed).pipe(
      Effect.mapError(
        (error) =>
          new ProjectReferencesUndecodable({ projectFile: configFile, reason: error.message }),
      ),
    );
    return decoded.references ?? [];
  });

const readProjectConfigFiles = (projectFile: string) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const configFiles = [path.normalize(projectFile)];
    for (const configFile of configFiles) {
      for (const reference of yield* referencesOf(configFile)) {
        if (path.isAbsolute(reference.path)) {
          return yield* new AbsoluteProjectReference({
            projectFile: configFile,
            reference: reference.path,
          });
        }
        const referenced = path.join(path.dirname(configFile), reference.path);
        const referencedConfigFile = referenced.endsWith(".json")
          ? referenced
          : path.join(referenced, TYPESCRIPT_PROJECT_FILE);
        if (!configFiles.includes(referencedConfigFile)) {
          configFiles.push(referencedConfigFile);
        }
      }
    }
    return configFiles;
  });

const parsedConfigAt = (api: API, configFile: string) =>
  Effect.gen(function* () {
    const absoluteConfigFile = yield* absolutePathOf(configFile);
    return yield* typeScriptRequest(api, `parse ${configFile}`, () =>
      api.parseConfigFile(absoluteConfigFile),
    );
  });

const normalizeCompilerOptions = (
  configFile: string,
  raw: Effect.Success<ReturnType<typeof parsedConfigAt>>["options"],
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const configDirectory = path.dirname(yield* absolutePathOf(configFile));
    const options = yield* Schema.decodeUnknownEffect(COMPILER_OPTIONS)(raw);
    const relativeToConfigDirectory = (value: Schema.Json) => {
      const isAbsolutePath = Predicate.isString(value) && path.isAbsolute(value);
      return isAbsolutePath ? path.relative(configDirectory, value) : value;
    };
    return Object.fromEntries(
      Object.entries(options).map(([optionName, value]) => [
        optionName,
        Array.isArray(value)
          ? value.map((item: Schema.Json) => relativeToConfigDirectory(item))
          : relativeToConfigDirectory(value),
      ]),
    );
  });

const openedPrograms = (configFiles: readonly string[], api: API) =>
  Effect.gen(function* () {
    const snapshot = yield* typeScriptRequest(api, "load the project", () =>
      api.updateSnapshot({ openProjects: [...configFiles] }),
    );
    return yield* Effect.forEach(configFiles, (configFile) => {
      const project = snapshot.getProject(configFile);
      if (project === undefined) {
        return new TypeScriptApiFailed({
          operation: "load the project",
          reason: `${configFile} is not a project`,
        });
      }
      shareTypeScriptRequestOwner(api, project.checker);
      shareTypeScriptRequestOwner(api, project.program);
      return Effect.succeed(project);
    });
  });

export const compiledFilesOf = (projectFile: string, configFiles: readonly string[], api: API) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const projectDirectory = path.dirname(yield* absolutePathOf(projectFile));
    const opened = yield* openedPrograms(configFiles, api);
    const listedFilesOfEachProject = yield* Effect.forEach(
      Arrays.zip(configFiles, opened),
      ([configFile, { program, checker }]) =>
        typeScriptRequest(program, "list the program files", () =>
          program.getSourceFileNames(),
        ).pipe(
          Effect.map((fileNames) => ({
            configFile,
            program,
            checker,
            fileNames: fileNames.filter((fileName) => path.isAbsolute(fileName)),
          })),
        ),
    );
    const everyListedFile = listedFilesOfEachProject.flatMap(({ fileNames }) => fileNames);
    const listedFiles = everyListedFile.filter(
      (fileName) => !isInNodeModules(projectDirectory, fileName),
    );
    const pathsFromProjectDirectory = listedFiles.map((fileName) =>
      path.relative(projectDirectory, fileName),
    );
    const [firstListedFile] = listedFiles;
    const everyListedFileIsOutsideTheProject =
      firstListedFile !== undefined &&
      pathsFromProjectDirectory.every((relativePath) => relativePath.startsWith(".."));
    if (everyListedFileIsOutsideTheProject) {
      return yield* new ProgramFilesOutsideProject({ projectFile, listedFile: firstListedFile });
    }
    const nestedPackageDirectories = yield* nestedPackageDirectoriesAmong(
      projectDirectory,
      pathsFromProjectDirectory.filter((relativePath) => !relativePath.startsWith("..")),
    );
    const isOutsidePackage = (relativePath: string) =>
      relativePath.startsWith("..") || isInsideAnyDirectory(relativePath, nestedPackageDirectories);
    const isPackageScript = (relativePath: string) =>
      !isOutsidePackage(relativePath) && isScript(relativePath);
    const isPackageScriptFile = (fileName: string) => {
      const relativePath = path.relative(projectDirectory, fileName);
      return !isInNodeModules(projectDirectory, fileName) && isPackageScript(relativePath);
    };
    const projects = yield* Effect.forEach(
      listedFilesOfEachProject,
      ({ fileNames, program, ...project }) => {
        const readSourceFile = shareSourceFileRequests(program.getSourceFile.bind(program));
        return Cache.make({
          capacity: Infinity,
          lookup: (fileName: string) =>
            typeScriptSourceRequest(program, fileName, "read a source file", () =>
              readSourceFile(fileName),
            ),
        }).pipe(
          Effect.map((sources) => ({
            ...project,
            program,
            fileNames: new Set(fileNames.filter((fileName) => isPackageScriptFile(fileName))),
            sourceFileAt: (fileName: string) => Cache.get(sources, fileName),
          })),
        );
      },
    );
    return {
      projectDirectory,
      packageFiles: [
        ...new Set(pathsFromProjectDirectory.filter((file) => isPackageScript(file))),
      ].toSorted(),
      projects,
    };
  });

const listPackageSources = ({
  projectDirectory,
  projects,
}: Effect.Success<ReturnType<typeof compiledFilesOf>>) =>
  Path.Path.use((path) =>
    Effect.forEach(projects, ({ configFile, fileNames, sourceFileAt }) =>
      Effect.forEach(
        fileNames,
        (fileName) =>
          sourceFileAt(fileName).pipe(
            Effect.filterOrFail(
              Predicate.isNotUndefined,
              () => new TypeScriptReturnedNothing({ operation: "read a source file" }),
            ),
            Effect.map(
              (sourceFile) => [path.relative(projectDirectory, fileName), sourceFile] as const,
            ),
          ),
        { concurrency: CONCURRENT_TYPESCRIPT_REQUESTS },
      ).pipe(Effect.map((sourceFiles) => ({ configFile, sourceFiles: new Map(sourceFiles) }))),
    ),
  );

const readProjectSources = (
  { projectDirectory, packageFiles, projects }: Effect.Success<ReturnType<typeof compiledFilesOf>>,
  ownedFiles: readonly string[],
) =>
  Effect.gen(function* () {
    const path = yield* Path.Path;
    const candidates = projects.map((project) => ({
      ...project,
      sourceFiles: new Array<{ readonly sourceFile: SourceFile; readonly displayName: string }>(),
    }));
    for (const displayName of packageFiles.filter((file) => !isDeclarationFile(file))) {
      const fileName = path.resolve(projectDirectory, displayName);
      const sources = yield* Effect.forEach(
        candidates.filter(({ fileNames }) => fileNames.has(fileName)),
        (project) =>
          project
            .sourceFileAt(fileName)
            .pipe(Effect.map((sourceFile) => ({ project, sourceFile }))),
      );
      const first = sources.find(
        ({ sourceFile }) => sourceFile !== undefined && !sourceFile.isDeclarationFile,
      );
      if (first?.sourceFile === undefined) {
        return yield* new TypeScriptApiFailed({
          operation: "read a source file",
          reason: `${displayName} is in no project`,
        });
      }
      first.project.sourceFiles.push({ sourceFile: first.sourceFile, displayName });
    }
    const owned = new Set(ownedFiles);
    return candidates.map(({ program, checker, sourceFiles }) => ({
      program,
      checker,
      allSourceFiles: sourceFiles,
      sourceFiles: sourceFiles.filter(({ displayName }) => owned.has(displayName)),
    }));
  });

export const ownedProjectsFrom = (
  compiled: Effect.Success<ReturnType<typeof compiledFilesOf>>,
  ownedFilesAmong: ProjectConfigs["Service"]["ownedFilesAmong"],
) =>
  Effect.gen(function* () {
    const files = yield* ownedFilesAmong(compiled.projectDirectory, compiled.packageFiles);
    const projects = yield* Effect.cached(readProjectSources(compiled, files));
    return { files, projects };
  });

export const makeTypeScriptProject = (
  projectFile: string,
  scope: Scope.Scope,
  ownedFilesAmong: ProjectConfigs["Service"]["ownedFilesAmong"],
) =>
  Effect.gen(function* () {
    const api = yield* Effect.cached(openedApi(new Map()).pipe(Scope.provide(scope)));
    const configFiles = yield* Effect.cached(readProjectConfigFiles(projectFile));
    const configAndSnapshot = yield* Semaphore.make(1);
    const parsedConfigs = yield* Cache.make({
      capacity: Infinity,
      requireServicesAt: "lookup",
      lookup: (configFile: string) =>
        configAndSnapshot.withPermit(
          api.pipe(Effect.flatMap((baseline) => parsedConfigAt(baseline, configFile))),
        ),
    });
    const compilerOptionsAndInputs = yield* Cache.make({
      capacity: Infinity,
      requireServicesAt: "lookup",
      lookup: (configFile: string) =>
        Cache.get(parsedConfigs, configFile).pipe(
          Effect.flatMap(({ options, fileNames }) =>
            normalizeCompilerOptions(configFile, options).pipe(
              Effect.map((effectiveOptions) => ({
                effectiveOptions,
                compiles: fileNames.length > 0,
              })),
            ),
          ),
        ),
    });
    const compiled = yield* Effect.cached(
      Effect.gen(function* () {
        const configs = yield* configFiles;
        return yield* configAndSnapshot.withPermit(
          compiledFilesOf(projectFile, configs, yield* api),
        );
      }),
    );
    return {
      compiled,
      configFiles,
      parsedConfig: (configFile: string) => Cache.get(parsedConfigs, configFile),
      compilerOptionsAndInputs: (configFile: string) =>
        Cache.get(compilerOptionsAndInputs, configFile),
      listing: yield* Effect.cached(
        compiled.pipe(
          Effect.flatMap((files) =>
            listPackageSources(files).pipe(
              Effect.map((sources) => ({ files: files.packageFiles, sources })),
            ),
          ),
        ),
      ),
      ownedFilesAmong,
      ownedProjects: yield* Effect.cached(
        compiled.pipe(Effect.flatMap((files) => ownedProjectsFrom(files, ownedFilesAmong))),
      ),
    };
  });
