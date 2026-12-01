import { Cache, Effect } from "effect";

import { sourceTextHash } from "../../../../../shared/typed-lint-evidence-file.ts";
import type { TYPED_LINT_FILE_EVIDENCE } from "../../../../../shared/typed-lint-evidence-file.ts";
import type { openTypeScriptProjectFiles } from "../../../shared/query-the-typescript-project.ts";
import { packageManifestAt } from "../../../shared/read-named-package-manifests.ts";
import { findBannedMembers } from "./find-banned-members.ts";
import { findDependencyMemberUses } from "./find-dependency-member-uses.ts";
import { effectCalleesIn, findEffectCallbackEvidence } from "./find-effect-callback-evidence.ts";
import { findForeignPipeCalls } from "./find-foreign-pipe-calls.ts";
import {
  findNativeReportsWithNoCorrectFix,
  callsReplace,
  reportsWithNoCorrectFixUnder,
} from "./find-native-reports-with-no-correct-fix.ts";
import { findRawProcessSignals } from "./find-raw-process-signals.ts";
import { findVagueErrorClasses } from "./find-vague-error-classes.ts";
import { findWholeLibraryErrors } from "./find-whole-library-errors.ts";
import { publicModuleOfDeclaration } from "./name-the-public-module-of-a-declaration.ts";

const CONCURRENT_EVIDENCE_FILES = 4;

export const collectTypedLintEvidence = (
  directory: string,
  projects: Effect.Success<ReturnType<typeof openTypeScriptProjectFiles>>["projects"],
  files: ReadonlySet<string>,
) =>
  Effect.gen(function* () {
    const evidence = new Map<string, typeof TYPED_LINT_FILE_EVIDENCE.Type>();
    const sourceHashes = new Map<string, string>();
    const reportsWithNoCorrectFix = new Map<
      string,
      readonly {
        readonly code: string;
        readonly line: number | undefined;
        readonly column: number | undefined;
      }[]
    >();
    const manifests = yield* Cache.make({
      capacity: Infinity,
      lookup: packageManifestAt,
      requireServicesAt: "lookup",
    });
    const publicModules = yield* Cache.make({
      capacity: Infinity,
      lookup: publicModuleOfDeclaration,
      requireServicesAt: "lookup",
    });
    for (const { checker, sourceFiles } of projects) {
      const projectEvidence = yield* Effect.forEach(
        sourceFiles.filter(({ displayName }) => files.has(displayName)),
        ({ readSourceFile, displayName }) =>
          Effect.gen(function* () {
            const sourceFile = yield* readSourceFile;
            const [
              vagueErrorClasses,
              bannedMembers,
              dependencyMembers,
              rawProcessSignals,
              foreignPipeCalls,
              callees,
            ] = yield* Effect.all(
              [
                findVagueErrorClasses(checker, sourceFile),
                findBannedMembers(directory, checker, sourceFile, (declarationPath) =>
                  Cache.get(publicModules, declarationPath),
                ),
                findDependencyMemberUses(directory, displayName, checker, sourceFile),
                findRawProcessSignals(directory, displayName, checker, sourceFile),
                findForeignPipeCalls(directory, checker, sourceFile),
                effectCalleesIn(directory, checker, sourceFile),
              ],
              { concurrency: "unbounded" },
            );
            const [callbacks, wholeLibraryErrors] = yield* Effect.all(
              [
                findEffectCallbackEvidence(checker, sourceFile, callees),
                findWholeLibraryErrors(directory, checker, sourceFile, callees, (file) =>
                  Cache.get(manifests, file),
                ),
              ],
              { concurrency: "unbounded" },
            );
            const facts = {
              vagueErrorClasses,
              bannedMembers,
              dependencyMembers,
              rawProcessSignals,
              foreignPipeCalls,
              ...callbacks,
              wholeLibraryErrors,
            };
            const hasFacts = Object.values(facts).some((entries) => entries.length > 0);
            return {
              displayName,
              sourceHash: sourceTextHash(sourceFile.text),
              facts: hasFacts ? facts : undefined,
              withNoCorrectFix: findNativeReportsWithNoCorrectFix(sourceFile),
              hasReplaceCalls: callsReplace(sourceFile),
            };
          }),
        { concurrency: CONCURRENT_EVIDENCE_FILES },
      );
      const inReplaceCallers = projectEvidence.some(({ hasReplaceCalls }) => hasReplaceCalls)
        ? yield* reportsWithNoCorrectFixUnder(checker)
        : [];
      for (const {
        displayName,
        sourceHash,
        facts,
        withNoCorrectFix,
        hasReplaceCalls,
      } of projectEvidence) {
        sourceHashes.set(displayName, sourceHash);
        reportsWithNoCorrectFix.set(displayName, [
          ...(reportsWithNoCorrectFix.get(displayName) ?? []),
          ...withNoCorrectFix,
          ...(hasReplaceCalls ? inReplaceCallers : []),
        ]);
        if (facts !== undefined) {
          evidence.set(displayName, facts);
        }
      }
    }
    return { evidence, sourceHashes, reportsWithNoCorrectFix };
  });
