import { defineRule } from "@oxlint/plugins";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";
import { importsOnlyTypes, moduleExportName } from "./resolve-what-an-expression-imports.ts";

const { bunModule, bunAssertions } = RULE_REGISTRY.assertions;
const { modules: runnerModules, vitestSubpath } = RULE_REGISTRY.testRunners;

const SIDE_EFFECT_IMPORT_KEYWORD = "import";
const A_TEST_RUNNER = "a test runner";

const imported = (node: ESTree.Node, name: string, isNamed: boolean) => ({
  node,
  name,
  isAssertion: isNamed && bunAssertions.has(name),
});

const visitValueImports = (
  sourceCode: SourceCode,
  checkModule: (
    source: ESTree.StringLiteral,
    specifiers: readonly {
      readonly node: ESTree.Node;
      readonly name: string;
      readonly isAssertion: boolean;
    }[],
  ) => void,
) => ({
  ImportDeclaration(declaration: ESTree.ImportDeclaration) {
    const valueSpecifiers = declaration.specifiers.filter(
      (specifier) => specifier.type !== "ImportSpecifier" || specifier.importKind !== "type",
    );
    if (!importsOnlyTypes(declaration, sourceCode)) {
      checkModule(
        declaration.source,
        valueSpecifiers.map((specifier) =>
          specifier.type === "ImportSpecifier"
            ? imported(specifier, moduleExportName(specifier.imported), true)
            : imported(specifier, specifier.local.name, false),
        ),
      );
    }
  },
});

export const noAssertions = defineRule({
  meta: RULE_REGISTRY.assertions.meta,
  create(context) {
    return visitValueImports(context.sourceCode, (source, specifiers) => {
      if (RULE_REGISTRY.assertions.modules.has(source.value)) {
        context.report({ node: source, messageId: "assertion", data: { assertion: source.value } });
        return;
      }
      if (source.value !== bunModule) {
        return;
      }
      for (const specifier of specifiers.filter(({ isAssertion }) => isAssertion)) {
        context.report({
          node: specifier.node,
          messageId: "assertion",
          data: { assertion: `${specifier.name} from ${bunModule}` },
        });
      }
    });
  },
});

export const noTestRunners = defineRule({
  meta: RULE_REGISTRY.testRunners.meta,
  create(context) {
    const reportTestRunnerModule = (node: ESTree.Node, source: string) => {
      context.report({
        node,
        messageId: "testRunner",
        data: { imported: A_TEST_RUNNER, source },
      });
    };
    const valueImports = visitValueImports(context.sourceCode, (source, specifiers) => {
      const isTestRunnerModule =
        runnerModules.has(source.value) || source.value.startsWith(vitestSubpath);
      if (isTestRunnerModule) {
        reportTestRunnerModule(source, source.value);
        return;
      }
      const runnerNames = specifiers
        .filter(({ isAssertion }) => !isAssertion)
        .map(({ name }) => name);
      const importsTestRunnerFromBunTest = source.value === bunModule && runnerNames.length > 0;
      if (importsTestRunnerFromBunTest) {
        context.report({
          node: source,
          messageId: "testRunner",
          data: { imported: runnerNames.join(", "), source: bunModule },
        });
      }
    });
    return {
      ImportDeclaration(declaration) {
        valueImports.ImportDeclaration(declaration);
        const loadsBunTestForSideEffects =
          declaration.source.value === bunModule &&
          context.sourceCode.getTokenBefore(declaration.source)?.value ===
            SIDE_EFFECT_IMPORT_KEYWORD;
        if (loadsBunTestForSideEffects) {
          reportTestRunnerModule(declaration.source, bunModule);
        }
      },
    };
  },
});
