import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import * as abbreviationRuleOptions from "./internal/abbreviation-rule-options-contract.ts";
import * as literalLintConfigCall from "./internal/accepts-only-a-literal-lint-config-call.ts";
import * as globScanning from "./internal/allows-glob-matching-but-not-scanning.ts";
import * as attributedTypeErrors from "./internal/attributes-each-new-type-error-to-its-annotation.ts";
import * as bannedMemberInventoryContract from "./internal/banned-member-inventory-contract.ts";
import * as bannedMembers from "./internal/bans-only-members-their-objects-have.ts";
import * as switchBreakServiceYields from "./internal/carries-service-yields-through-every-switch-break.ts";
import * as reportContracts from "./internal/check-report-contracts.ts";
import * as effectBoundaryDeclarations from "./internal/checks-effect-boundaries-by-declaration.ts";
import * as effectDiagnosticsUnderEachConfig from "./internal/checks-effect-diagnostics-under-each-config.ts";
import * as permissionBanSamples from "./internal/checks-every-ban-sample.ts";
import * as packageScope from "./internal/checks-only-the-package-that-runs-it.ts";
import * as selfReferencingFallbacks from "./internal/classifies-self-referencing-fallbacks.ts";
import * as compiledFileCoverageContract from "./internal/compiled-file-coverage-contract.ts";
import * as permissionBanRestrictions from "./internal/confines-permission-bans.ts";
import * as stdioConfinement from "./internal/confines-stdio-to-granted-files.ts";
import * as stdioUseBindings from "./internal/counts-a-stdio-use-by-its-binding.ts";
import * as checkRulesInTheReadme from "./internal/counts-check-rules-in-the-readme.ts";
import * as namedManifestPackages from "./internal/counts-only-named-manifests-as-packages.ts";
import * as inferrableAnnotations from "./internal/detects-inferrable-annotations.ts";
import * as repeatedServiceYields from "./internal/detects-repeated-service-yields.ts";
import * as directiveScanPerformance from "./internal/directive-scan-performance.ts";
import * as reportsWithNoCorrectFix from "./internal/drops-native-reports-with-no-correct-fix.ts";
import * as effectDiagnosticSeverityContract from "./internal/effect-diagnostic-severity-contract.ts";
import * as effectFailureHandling from "./internal/enforces-effect-failure-handling.ts";
import * as effectLanguageServiceRules from "./internal/enforces-effect-language-service-rules.ts";
import * as effectNativeRestrictions from "./internal/enforces-effect-native-restrictions.ts";
import * as effectServices from "./internal/enforces-effect-service-boundaries.ts";
import * as fileLayout from "./internal/enforces-file-layout.ts";
import * as fileTypes from "./internal/enforces-file-types.ts";
import * as layoutGitInventory from "./internal/enforces-layout-git-inventory.ts";
import * as layoutGrants from "./internal/enforces-layout-grants.ts";
import * as layoutManifests from "./internal/enforces-layout-manifests.ts";
import * as scriptsModuleLayout from "./internal/enforces-scripts-module-layout.ts";
import * as enumLintReportDecoderContract from "./internal/enum-lint-report-decoder-contract.ts";
import * as sharedHelperExpansions from "./internal/expands-a-shared-imported-helper-once.ts";
import * as exportPlacementScanContract from "./internal/export-placement-scan-contract.ts";
import * as refusedLayoutGrants from "./internal/fails-layout-when-the-grant-config-is-refused.ts";
import * as typeScriptApiProcessStops from "./internal/fails-typescript-requests-when-the-api-process-stops.ts";
import * as fileTypeGrantContract from "./internal/file-type-grant-contract.ts";
import * as destructuredModuleBindings from "./internal/follows-destructured-module-bindings.ts";
import * as exportStarRoutes from "./internal/follows-export-star-cycles-and-routes.ts";
import * as resolvedHelperFiles from "./internal/follows-imported-helpers-through-the-module-resolver.ts";
import * as abandonedTypeScriptRequests from "./internal/forgets-an-abandoned-typescript-request-when-its-reply-arrives.ts";
import * as formatConfig from "./internal/formats-with-the-format-config-from-check.ts";
import * as formatterInvocationContract from "./internal/formatter-invocation-contract.ts";
import * as fixesThatPassCheck from "./internal/gives-fixes-that-pass-check.ts";
import * as generatedFiles from "./internal/grants-generated-files.ts";
import * as permissionsByFile from "./internal/grants-permissions-by-file.ts";
import * as exportDeclarations from "./internal/identifies-an-export-by-its-declaration.ts";
import * as ignoredImportInventory from "./internal/ignored-import-inventory-contract.ts";
import * as importBoundaryReadContract from "./internal/import-boundary-read-contract.ts";
import * as testImportBoundaries from "./internal/imports-tests-only-from-scripts.ts";
import * as indexReExportResolverContract from "./internal/index-re-export-resolver-contract.ts";
import * as packedTarball from "./internal/installs-packed-tarball-in-a-consumer.ts";
import * as annotationOverlays from "./internal/judges-annotations-against-the-overlay-that-removes-them.ts";
import * as everyProgramRemovals from "./internal/judges-each-removal-under-every-program-that-compiles-it.ts";
import * as forkSamplesAsCheckFourFiveTwo from "./internal/judges-every-fork-sample-as-check-4-5-2-did.ts";
import * as directiveBlocks from "./internal/keeps-blocks-that-would-make-a-directive.ts";
import * as oxlintBatchReports from "./internal/keeps-every-oxlint-batch-report.ts";
import * as resolverFailureViolations from "./internal/keeps-import-violations-beside-a-resolver-failure.ts";
import * as provenErrorAnnotations from "./internal/keeps-only-the-annotation-a-proven-error-sits-on.ts";
import * as taskStateOutOfHome from "./internal/keeps-task-state-out-of-home.ts";
import * as sharedStatementExports from "./internal/keeps-uses-between-exports-of-one-statement.ts";
import * as importedHelperFiles from "./internal/keys-imported-helpers-by-the-file-they-resolve-to.ts";
import * as layoutErrorsContract from "./internal/layout-errors-contract.ts";
import * as layoutGrantContract from "./internal/layout-grant-contract.ts";
import * as earlyStops from "./internal/leaves-no-tool-process-or-temp-directory-after-an-early-stop.ts";
import * as lintConfigGrantContract from "./internal/lint-config-grant-contract.ts";
import * as lintRuleConfigurationContract from "./internal/lint-rule-configuration-contract.ts";
import * as nestedPackageLintOwnership from "./internal/lints-a-nested-package-file-only-in-its-package.ts";
import * as nestedPackageFileOnlyTheRootImports from "./internal/lints-a-nested-package-file-that-only-the-root-imports.ts";
import * as compiledFileCoverage from "./internal/lints-every-compiled-file.ts";
import * as listedPathsOfAFile from "./internal/lints-every-listed-path-of-a-file.ts";
import * as filesOutsideTheProgram from "./internal/lints-files-outside-the-typescript-program.ts";
import * as reExportedMemberDeclarations from "./internal/matches-a-re-exported-member-by-its-declaration.ts";
import * as copiedHelpers from "./internal/matches-copies-whose-helpers-are-copies.ts";
import * as oldTypeErrors from "./internal/matches-old-type-errors-by-place-and-message.ts";
import * as moduleResolutionResultContract from "./internal/module-resolution-result-contract.ts";
import * as typeScriptConfigRequirements from "./internal/names-each-unmet-tsconfig-requirement.ts";
import * as bannedMemberImport from "./internal/names-the-import-a-banned-member-is-reached-through.ts";
import * as sqlClientImport from "./internal/names-the-import-a-sql-client-is-reached-through.ts";
import * as sqlClientModule from "./internal/names-the-module-of-a-banned-sql-client.ts";
import * as writtenSqlClientModule from "./internal/names-the-written-module-of-a-sql-client.ts";
import * as nestedWorktreeInventoryContract from "./internal/nested-worktree-inventory-contract.ts";
import * as oxlintOverlapTraceContract from "./internal/oxlint-overlap-trace-contract.ts";
import * as packageInventory from "./internal/package-inventory-and-tool-resolution.ts";
import * as ownCheck from "./internal/passes-its-own-check.ts";
import * as unexpectedEnclosingFailures from "./internal/passes-on-unexpected-failures-of-enclosing-packages.ts";
import * as exportPlacementByReachability from "./internal/places-exports-by-reachability.ts";
import * as exportPlacement from "./internal/places-exports-in-the-narrowest-directory.ts";
import * as moduleLayoutPlacement from "./internal/places-files-within-module-layout.ts";
import * as safeStateAllocation from "./internal/preserves-effect-state-allocation-behavior.ts";
import * as standaloneRuleCoverage from "./internal/preserves-oxlint-rule-coverage.ts";
import * as replacementRuleCoverage from "./internal/preserves-replacement-rule-coverage.ts";
import * as quietFailures from "./internal/prints-quiet-check-failures.ts";
import * as promiseReceiverQueryContract from "./internal/promise-receiver-query-contract.ts";
import * as computedBannedMemberKeys from "./internal/reads-a-banned-member-through-a-computed-key.ts";
import * as namedNamespaceReads from "./internal/reads-banned-members-through-named-namespaces-and-alias-chains.ts";
import * as effectPipeSteps from "./internal/reads-only-effect-pipes-as-fixed-fallback-steps.ts";
import * as parameterDefaults from "./internal/reads-parameter-defaults-before-body-bindings.ts";
import * as unavailableTypeScriptBinary from "./internal/refuses-a-typescript-binary-it-does-not-depend-on.ts";
import * as errorMappingsToDone from "./internal/refuses-error-mappings-to-done.ts";
import * as fileLocationGrants from "./internal/refuses-file-location-grants.ts";
import * as hiddenImports from "./internal/refuses-hidden-imports.ts";
import * as importBoundaries from "./internal/refuses-imports-across-boundaries.ts";
import * as layerProvides from "./internal/refuses-layer-provides-outside-program-starts.ts";
import * as promiseChains from "./internal/refuses-promise-chains.ts";
import * as forwardedFailureReads from "./internal/refuses-reads-that-miss-the-forwarded-failure.ts";
import * as typeOnlySchemas from "./internal/refuses-schemas-used-only-as-types.ts";
import * as syncCalls from "./internal/refuses-sync-calls-in-every-file.ts";
import * as runtimeSyncFileAccess from "./internal/refuses-sync-file-access-of-every-runtime.ts";
import * as assertions from "./internal/refuses-test-runners-and-assertions-outside-test-home.ts";
import * as testingHelpers from "./internal/refuses-testing-helpers-outside-test-files.ts";
import * as unobservedForkFailures from "./internal/refuses-unobserved-fork-failures.ts";
import * as unsafeStateConstructors from "./internal/refuses-unsafe-state-constructors.ts";
import * as identifierNaming from "./internal/rejects-abbreviated-names.ts";
import * as bannedMembersByDeclaration from "./internal/rejects-banned-members-by-declaration.ts";
import * as bunModuleImports from "./internal/rejects-bun-module-imports.ts";
import * as sharedHolders from "./internal/rejects-captured-writes-inside-effect-callbacks.ts";
import * as commentRestrictions from "./internal/rejects-comments.ts";
import * as testTimeouts from "./internal/rejects-deadlines-inside-tests.ts";
import * as declaredValues from "./internal/rejects-declared-values.ts";
import * as droppedFailuresOutsideEffect from "./internal/rejects-dropped-failures-in-layers-streams-and-options.ts";
import * as duplicateFunctions from "./internal/rejects-duplicate-functions.ts";
import * as dynamicRuntimeCalls from "./internal/rejects-dynamic-runtime-calls.ts";
import * as untypedFixedFallbacks from "./internal/rejects-fixed-fallbacks-in-untyped-contexts.ts";
import * as fixedFallbacks from "./internal/rejects-fixed-fallbacks.ts";
import * as globalErrorFailureTypes from "./internal/rejects-global-error-failure-types.ts";
import * as instantRetries from "./internal/rejects-instant-retries.ts";
import * as letAndMutableRef from "./internal/rejects-let-and-mutable-ref.ts";
import * as indexLogic from "./internal/rejects-logic-in-index-files.ts";
import * as loneBlocks from "./internal/rejects-lone-blocks.ts";
import * as signatureRestrictions from "./internal/rejects-loose-type-annotations.ts";
import * as manualTagRestrictions from "./internal/rejects-manual-tags.ts";
import * as moduleEscapes from "./internal/rejects-module-escapes.ts";
import * as namespaceAliases from "./internal/rejects-namespace-aliases.ts";
import * as nativePrototypeWrites from "./internal/rejects-native-prototype-writes.ts";
import * as nodeBuiltinImports from "./internal/rejects-node-builtin-imports.ts";
import * as permissionEscapes from "./internal/rejects-permission-escapes.ts";
import * as promiseCombinators from "./internal/rejects-promise-combinators.ts";
import * as reExports from "./internal/rejects-re-exports.ts";
import * as recoveredExists from "./internal/rejects-recovered-file-system-exists.ts";
import * as retiredWords from "./internal/rejects-retired-words.ts";
import * as scheduleRestrictions from "./internal/rejects-schedules-without-signals.ts";
import * as shebangLines from "./internal/rejects-shebang-lines.ts";
import * as typeDeclarations from "./internal/rejects-type-and-interface-declarations.ts";
import * as uncalledCheckedMembers from "./internal/rejects-uncalled-checked-members.ts";
import * as unnamedCompoundConditions from "./internal/rejects-unnamed-compound-conditions.ts";
import * as unnamedFallbacks from "./internal/rejects-unnamed-fallbacks.ts";
import * as unnamedRecovery from "./internal/rejects-unnamed-recovery.ts";
import * as vagueErrorClassNames from "./internal/rejects-vague-error-class-names.ts";
import * as vagueFileNames from "./internal/rejects-vague-file-names.ts";
import * as whileLoops from "./internal/rejects-while-loops.ts";
import * as typeScriptStartUpGate from "./internal/releases-the-typescript-start-up-gate.ts";
import * as filesEditedAfterTypeScriptReadThem from "./internal/reports-a-file-edited-after-typescript-read-it.ts";
import * as newlinePathNamingTheFormatConfig from "./internal/reports-a-newline-path-ending-in-the-format-config-name.ts";
import * as testingHelperReExportsOnce from "./internal/reports-a-testing-helper-re-export-once.ts";
import * as trackedLintConfigOutsideTheProgram from "./internal/reports-a-tracked-lint-config-outside-the-program.ts";
import * as capturedWritesInTypeCheckedFiles from "./internal/reports-captured-writes-in-effect-callbacks-only-in-type-checked-files.ts";
import * as causesReportedOnce from "./internal/reports-each-cause-once.ts";
import * as duplicatePackageOnce from "./internal/reports-each-duplicate-package-once.ts";
import * as failureReports from "./internal/reports-each-failure-with-its-tag.ts";
import * as refusedFormatConfigsOnce from "./internal/reports-each-refused-format-config-once.ts";
import * as restrictedImportsOnce from "./internal/reports-each-restricted-import-once.ts";
import * as libraryErrorFallbacksInTypeCheckedFiles from "./internal/reports-fixed-fallbacks-for-library-errors-only-in-type-checked-files.ts";
import * as unusedCodeGrants from "./internal/reports-unused-code-grants.ts";
import * as literalConstants from "./internal/requires-exact-literal-constants.ts";
import * as inlineModuleUrls from "./internal/requires-inline-module-urls.ts";
import * as serviceLayers from "./internal/requires-separate-service-layers.ts";
import * as restrictedImportInventory from "./internal/restricted-import-inventory-contract.ts";
import * as consumerChecks from "./internal/runs-every-check-in-a-consumer.ts";
import * as interruptedTypeScriptRequests from "./internal/settles-callers-of-an-interrupted-typescript-request.ts";
import * as sharedTypeScriptProject from "./internal/shares-one-typescript-project-per-run.ts";
import * as concurrentTypeScriptQueries from "./internal/shares-one-typescript-query-between-concurrent-callers.ts";
import * as toolProcessGroupSignals from "./internal/signals-each-tool-process-group-once.ts";
import * as nestedWorktrees from "./internal/skips-nested-git-worktrees.ts";
import * as standaloneOxlintRequireContract from "./internal/standalone-oxlint-require-contract.ts";
import * as checkCommand from "./internal/starts-check-as-a-command.ts";
import * as ownTypeScriptBinary from "./internal/starts-its-own-typescript-binary.ts";
import * as failedTypeScriptRelays from "./internal/stops-the-typescript-process-when-its-relay-cannot-start.ts";
import * as testingHelperInventory from "./internal/testing-helper-inventory-contract.ts";
import * as toolProcessLifetime from "./internal/tool-process-lifetime.ts";
import * as switchArmServiceYields from "./internal/tracks-service-yields-per-switch-arm.ts";
import * as caseLabelServiceYields from "./internal/tracks-service-yields-through-case-labels-in-order.ts";
import * as pickedLintRules from "./internal/turns-on-the-picked-lint-rules.ts";
import * as refusedFormatConfigTypeErrors from "./internal/type-check-leaves-refused-format-config-errors-to-formatting.ts";
import * as typeScriptApiTransportContract from "./internal/typescript-api-transport-contract.ts";
import * as typeScriptConfigContract from "./internal/typescript-config-contract.ts";
import * as typeScriptProjectQueryContract from "./internal/typescript-project-query-contract.ts";
import * as unusedCodeGrantOrderContract from "./internal/unused-code-grant-order-contract.ts";
import { stageCheckUnderNodeModules } from "./shared/checked-project.ts";

export const ci = Task.make({
  name: "ci",
  run: Effect.andThen(
    stageCheckUnderNodeModules,
    Task.allSettled(
      [
        fileLocationGrants,
        testImportBoundaries,
        standaloneRuleCoverage,
        replacementRuleCoverage,
        enumLintReportDecoderContract,
        oxlintOverlapTraceContract,
        globScanning,
        ownCheck,
        retiredWords,
        vagueFileNames,
        indexLogic,
        hiddenImports,
        resolverFailureViolations,
        selfReferencingFallbacks,
        ignoredImportInventory,
        inlineModuleUrls,
        exportPlacement,
        exportPlacementByReachability,
        sharedStatementExports,
        moduleLayoutPlacement,
        exportPlacementScanContract,
        effectFailureHandling,
        effectBoundaryDeclarations,
        effectServices,
        consumerChecks,
        earlyStops,
        identifierNaming,
        abbreviationRuleOptions,
        commentRestrictions,
        directiveScanPerformance,
        manualTagRestrictions,
        repeatedServiceYields,
        switchArmServiceYields,
        caseLabelServiceYields,
        switchBreakServiceYields,
        serviceLayers,
        errorMappingsToDone,
        unobservedForkFailures,
        forkSamplesAsCheckFourFiveTwo,
        forwardedFailureReads,
        promiseChains,
        promiseReceiverQueryContract,
        dynamicRuntimeCalls,
        effectLanguageServiceRules,
        effectDiagnosticSeverityContract,
        effectDiagnosticsUnderEachConfig,
        effectNativeRestrictions,
        scheduleRestrictions,
        instantRetries,
        nodeBuiltinImports,
        generatedFiles,
        permissionsByFile,
        permissionEscapes,
        quietFailures,
        permissionBanRestrictions,
        signatureRestrictions,
        vagueErrorClassNames,
        globalErrorFailureTypes,
        inferrableAnnotations,
        annotationOverlays,
        oldTypeErrors,
        everyProgramRemovals,
        attributedTypeErrors,
        provenErrorAnnotations,
        fileLayout,
        layoutGitInventory,
        refusedLayoutGrants,
        layoutGrants,
        layoutManifests,
        layoutGrantContract,
        layoutErrorsContract,
        scriptsModuleLayout,
        fileTypes,
        fileTypeGrantContract,
        duplicateFunctions,
        copiedHelpers,
        importedHelperFiles,
        resolvedHelperFiles,
        exportStarRoutes,
        exportDeclarations,
        destructuredModuleBindings,
        sharedHelperExpansions,
        parameterDefaults,
        failureReports,
        oxlintBatchReports,
        reportContracts,
        checkRulesInTheReadme,
        literalConstants,
        packedTarball,
        ownTypeScriptBinary,
        unavailableTypeScriptBinary,
        taskStateOutOfHome,
        reportsWithNoCorrectFix,
        bannedMembers,
        bannedMembersByDeclaration,
        bannedMemberInventoryContract,
        moduleEscapes,
        namespaceAliases,
        nativePrototypeWrites,
        promiseCombinators,
        uncalledCheckedMembers,
        unnamedFallbacks,
        recoveredExists,
        fixedFallbacks,
        untypedFixedFallbacks,
        unusedCodeGrants,
        unusedCodeGrantOrderContract,
        unnamedRecovery,
        droppedFailuresOutsideEffect,
        bunModuleImports,
        literalLintConfigCall,
        lintConfigGrantContract,
        importBoundaries,
        importBoundaryReadContract,
        layerProvides,
        fixesThatPassCheck,
        stdioConfinement,
        stdioUseBindings,
        syncCalls,
        runtimeSyncFileAccess,
        unsafeStateConstructors,
        safeStateAllocation,
        testTimeouts,
        compiledFileCoverage,
        filesOutsideTheProgram,
        nestedPackageLintOwnership,
        nestedPackageFileOnlyTheRootImports,
        listedPathsOfAFile,
        unexpectedEnclosingFailures,
        trackedLintConfigOutsideTheProgram,
        filesEditedAfterTypeScriptReadThem,
        compiledFileCoverageContract,
        testingHelpers,
        testingHelperReExportsOnce,
        testingHelperInventory,
        assertions,
        restrictedImportsOnce,
        restrictedImportInventory,
        permissionBanSamples,
        packageScope,
        packageInventory,
        namedManifestPackages,
        typeScriptConfigRequirements,
        sqlClientModule,
        writtenSqlClientModule,
        sqlClientImport,
        bannedMemberImport,
        computedBannedMemberKeys,
        namedNamespaceReads,
        effectPipeSteps,
        capturedWritesInTypeCheckedFiles,
        libraryErrorFallbacksInTypeCheckedFiles,
        reExportedMemberDeclarations,
        typeScriptConfigContract,
        typeDeclarations,
        declaredValues,
        reExports,
        indexReExportResolverContract,
        unnamedCompoundConditions,
        letAndMutableRef,
        sharedHolders,
        whileLoops,
        loneBlocks,
        directiveBlocks,
        shebangLines,
        sharedTypeScriptProject,
        concurrentTypeScriptQueries,
        typeScriptProjectQueryContract,
        moduleResolutionResultContract,
        typeScriptApiProcessStops,
        typeScriptApiTransportContract,
        abandonedTypeScriptRequests,
        interruptedTypeScriptRequests,
        typeScriptStartUpGate,
        failedTypeScriptRelays,
        toolProcessLifetime,
        toolProcessGroupSignals,
        formatConfig,
        refusedFormatConfigTypeErrors,
        refusedFormatConfigsOnce,
        formatterInvocationContract,
        newlinePathNamingTheFormatConfig,
        causesReportedOnce,
        standaloneOxlintRequireContract,
        duplicatePackageOnce,
        typeOnlySchemas,
        pickedLintRules,
        lintRuleConfigurationContract,
        nestedWorktrees,
        nestedWorktreeInventoryContract,
        checkCommand,
      ],
      { concurrency: 6 },
    ),
  ),
});
