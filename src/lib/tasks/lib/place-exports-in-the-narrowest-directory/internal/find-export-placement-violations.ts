import { Effect, Option, Path } from "effect";

import { RULE_REGISTRY } from "../../../../rule-registry/index.ts";
import { ProjectModel } from "../../../shared/build-the-project-model.ts";
import {
  isNamedLikeABunTest,
  isTopLevelScript,
  isDeclarationFile,
  isScript,
  isTestEntryFile,
  isTypeScriptSourceFile,
} from "../../../shared/classify-files-by-role.ts";
import { DEFAULT_EXPORT, EVERY_EXPORT } from "../../../shared/find-module-requests.ts";
import { projectSymbolsIn } from "../../../shared/query-the-typescript-project.ts";
import type { openTypeScriptProjects } from "../../../shared/query-the-typescript-project.ts";
import { absolutePathOf } from "../../../shared/resolve-absolute-paths.ts";
import { findTheImporterGraph } from "./find-the-importer-graph.ts";
import { parsedFile } from "./parse-export-symbols.ts";

const { exportPlacement: placement } = RULE_REGISTRY;

const UNRESOLVABLE_IMPORTS_ARE_REPORTED_BY_THE_IMPORT_BOUNDARY_CHECK = Effect.succeedNone;

export const findExportPlacementViolations = <Failure, Requirements>(
  projectFile: string,
  openedProjects: Effect.Effect<
    Effect.Success<ReturnType<typeof openTypeScriptProjects>>,
    Failure,
    Requirements
  >,
) =>
  Effect.gen(function* () {
    const opened = yield* openedProjects;
    const resolvedGraph = yield* findTheImporterGraph(projectFile).pipe(
      Effect.asSome,
      Effect.catchTag(
        "ImportUnresolvableInTheImportBoundaryCheck",
        () => UNRESOLVABLE_IMPORTS_ARE_REPORTED_BY_THE_IMPORT_BOUNDARY_CHECK,
      ),
    );
    if (Option.isNone(resolvedGraph)) {
      return;
    }
    const graph = resolvedGraph.value;
    const {
      paths,
      entrySources,
      reach,
      exportsAreReadFromOutside,
      roots,
      defaultExportsReadFromOutside,
      runnerFixtures,
      reachable,
      moduleDirectories,
    } = graph;
    const projectDirectory = (yield* Path.Path).dirname(yield* absolutePathOf(projectFile));
    const project = yield* ProjectModel;
    const ownedPaths = yield* project.ownedFilesAmong(projectDirectory, paths);
    const owned = new Set(ownedPaths);
    const symbolIdsIn = projectSymbolsIn(projectDirectory, opened);
    const files = new Map(
      yield* Effect.forEach(graph.files, ([file, uses]) =>
        parsedFile(uses.parsed, uses.text, symbolIdsIn(file)).pipe(
          Effect.map((parsed) => [file, { ...parsed, ...uses }] as const),
        ),
      ),
    );
    const runByScripts = reach(
      paths.filter((path) => isTopLevelScript(path)),
      (use) => use.kind !== "type",
    );

    const builtByScripts = new Set(
      [...files].flatMap(([file, parsed]) =>
        project.fileKindOf(file) === "script"
          ? parsed.uses.filter((use) => use.kind === "build").map((use) => use.file)
          : [],
      ),
    );
    const servedByThePackage = reach(graph.binaryEntries, (use) => use.kind !== "type");
    const isServedOnlyToScripts = (file: string) =>
      placement.isServedOnlyToScripts(file, builtByScripts);

    const users = new Map<string, Map<string, Set<string>>>();
    const usersOf = (file: string, name: string) => {
      const byName = users.get(file) ?? new Map<string, Set<string>>();
      users.set(file, byName);
      const found = byName.get(name) ?? new Set<string>();
      byName.set(name, found);
      return found;
    };
    const isExportedFrom = (file: string, name: string) =>
      files.get(file)?.exports.has(name) ?? false;
    const everyExportUsers = new Map<string, Set<string>>();
    const everyExportUsersOf = (file: string) => {
      const found = everyExportUsers.get(file) ?? new Set<string>();
      everyExportUsers.set(file, found);
      return found;
    };
    const markUse = (file: string, name: string, user: string) => {
      if (name === EVERY_EXPORT) {
        everyExportUsersOf(file).add(user);
      } else {
        usersOf(file, name).add(user);
      }
    };
    for (const [file, parsed] of files) {
      for (const use of parsed.uses) {
        for (const name of use.names) {
          markUse(use.file, name, file);
        }
      }
    }
    for (const root of roots) {
      markUse(root, EVERY_EXPORT, root);
    }
    for (const binaryEntry of graph.binaryEntries) {
      markUse(binaryEntry, DEFAULT_EXPORT, binaryEntry);
    }
    const allUsersOf = (file: string, name: string): ReadonlySet<string> => {
      const named = users.get(file)?.get(name);
      const everyUser = isExportedFrom(file, name) ? everyExportUsers.get(file) : undefined;
      if (everyUser === undefined) {
        return named ?? new Set();
      }
      return named === undefined ? everyUser : new Set([...named, ...everyUser]);
    };

    for (const [file, parsed] of files) {
      const inherits: { readonly from: string; readonly to: string }[] = [];
      const statementsReferencing = new Map<string, number[]>();
      for (const [index, references] of parsed.referencesByStatement.entries()) {
        for (const reference of references) {
          const statements = statementsReferencing.get(reference) ?? [];
          statements.push(index);
          statementsReferencing.set(reference, statements);
        }
      }
      for (const [name, exported] of parsed.exports) {
        const localName = parsed.localNameOfExport.get(name);
        if (localName === undefined) {
          continue;
        }
        for (const index of statementsReferencing.get(localName) ?? []) {
          if (exported.statement === index) {
            continue;
          }
          const exportingNames = (parsed.exportsOfStatement.get(index) ?? []).filter(
            (exportingName) => exportingName !== name,
          );
          if (exportingNames.length === 0) {
            usersOf(file, name).add(file);
          }
          for (const from of exportingNames) {
            inherits.push({ from, to: name });
          }
        }
      }
      const inheritUsersUntilStable = () => {
        const inheritChanges = inherits.map(({ from, to }) => {
          const target = usersOf(file, to);
          const addedUsers = [...allUsersOf(file, from)].filter((user) => !target.has(user));
          for (const user of addedUsers) {
            target.add(user);
          }
          return addedUsers.length > 0;
        });
        if (inheritChanges.includes(true)) {
          inheritUsersUntilStable();
        }
      };
      inheritUsersUntilStable();
    }

    const exportViolations: NonNullable<ReturnType<typeof placement.violationOfExport>>[] = [];
    for (const [file, parsed] of files) {
      const isExemptFromExportChecks =
        !owned.has(file) ||
        project.fileKindOf(file) === "test" ||
        exportsAreReadFromOutside(file) ||
        isDeclarationFile(file);
      if (isExemptFromExportChecks) {
        continue;
      }
      for (const [name, { line }] of parsed.exports) {
        const isDefaultReadFromOutside =
          name === DEFAULT_EXPORT && defaultExportsReadFromOutside.has(file);
        if (isDefaultReadFromOutside) {
          continue;
        }
        const violation = placement.violationOfExport({
          file,
          line,
          exportName: name,
          recordedUsers: [...allUsersOf(file, name)],
          reachable,
          servedByThePackage,
          isServedOnlyToScripts,
        });
        if (violation !== undefined) {
          exportViolations.push(violation);
        }
      }
    }
    const violations = [
      ...placement.missingPackageSources(entrySources, isTypeScriptSourceFile),
      ...ownedPaths.flatMap((file) =>
        placement.testNotRun(
          file,
          runByScripts,
          runnerFixtures,
          isTestEntryFile,
          isNamedLikeABunTest,
        ),
      ),
      ...exportViolations,
      ...placement.findMisplacedFiles({
        isScript,
        paths,
        importersOf: graph.importersOf,
        moduleDirectories,
        fixedFiles: new Set([
          ...roots,
          ...paths.filter(
            (file) =>
              !owned.has(file) || isDeclarationFile(file) || project.fileKindOf(file) === "test",
          ),
        ]),
      }),
    ];
    if (violations.length > 0) {
      return yield* new placement.Failure({ violations });
    }
  }).pipe(Effect.scoped);
