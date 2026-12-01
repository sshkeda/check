import { Effect, FileSystem, Path } from "effect";
import { parseSync } from "oxc-parser";
import type { ParseResult } from "oxc-parser";

import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";

const EFFECT_PACKAGES = [
  ["effect", import.meta.resolve("effect/package.json")],
  ["@effect/platform-bun", import.meta.resolve("@effect/platform-bun/package.json")],
] as const;
const DECLARATION_DIRECTORY = "dist";
const DECLARATION_EXTENSION = ".d.ts";
const TESTING_ENTRY_POINT = "testing";
const { category: TESTING_CATEGORY } = RULE_REGISTRY.testingHelpers;

const testsInDocumentation = (parsed: ParseResult, text: string, start: number) =>
  parsed.comments.some((comment) => {
    const precedesDeclaration =
      comment.end <= start && text.slice(comment.end, start).trim() === "";
    return precedesDeclaration && TESTING_CATEGORY.test(comment.value);
  });

const documentedExports = (parsed: ParseResult, text: string) =>
  parsed.program.body.flatMap((statement) => {
    if (statement.type !== "ExportNamedDeclaration") {
      return [];
    }
    const { declaration } = statement;
    if (declaration === null) {
      return [];
    }
    const testing = testsInDocumentation(parsed, text, statement.start);
    if (declaration.type === "VariableDeclaration") {
      return declaration.declarations.flatMap((declarator) =>
        declarator.id.type === "Identifier" ? [{ name: declarator.id.name, testing }] : [],
      );
    }
    const declaredId = "id" in declaration ? declaration.id : undefined;
    return declaredId?.type === "Identifier" ? [{ name: declaredId.name, testing }] : [];
  });

const testingHelperModule = (file: string, text: string) => {
  if (!TESTING_CATEGORY.test(text)) {
    return { module: false, members: [] };
  }
  const parsed = parseSync(file, text);
  const exports = documentedExports(parsed, text);
  const first = parsed.program.body[0];
  const hasTestingModuleDocumentation =
    first?.type === "ImportDeclaration" && testsInDocumentation(parsed, text, first.start);
  const members = exports.filter(({ testing }) => testing).map(({ name }) => name);
  const allExportsAreTesting = members.length > 0 && members.length === exports.length;
  return {
    module: hasTestingModuleDocumentation || allExportsAreTesting,
    members: members.toSorted(),
  };
};

const modulesOfTestingEntry = (declarations: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const testingIndex = path.join(declarations, TESTING_ENTRY_POINT, "index.d.ts");
    if (!(yield* fileSystem.exists(testingIndex))) {
      return [];
    }
    const { module } = parseSync(testingIndex, yield* fileSystem.readFileString(testingIndex));
    return [
      TESTING_ENTRY_POINT,
      ...module.staticExports.flatMap(({ entries }) =>
        entries.flatMap(({ moduleRequest }) =>
          moduleRequest === null
            ? []
            : [`${TESTING_ENTRY_POINT}/${path.basename(moduleRequest.value, ".ts")}`],
        ),
      ),
    ];
  });

const testingHelpersOf = (packageName: string, manifestUrl: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const manifest = yield* path.fromFileUrl(new URL(manifestUrl));
    const declarations = path.join(path.dirname(manifest), DECLARATION_DIRECTORY);
    const modules = new Set(yield* modulesOfTestingEntry(declarations));
    const files = (yield* fileSystem.glob(`**/*${DECLARATION_EXTENSION}`, {
      root: declarations,
      exclude: ["**/internal/**"],
    })).filter((file) => path.basename(file) !== `index${DECLARATION_EXTENSION}`);
    const members = new Map<string, string[]>();
    for (const file of files.toSorted()) {
      const module = file.slice(0, -DECLARATION_EXTENSION.length);
      const isEffectTestModule = packageName === "effect" && path.basename(module).includes("Test");
      if (isEffectTestModule) {
        modules.add(module);
      }
      if (modules.has(module)) {
        continue;
      }
      const filename = path.join(declarations, file);
      const documented = testingHelperModule(filename, yield* fileSystem.readFileString(filename));
      if (documented.module) {
        modules.add(module);
      } else if (documented.members.length > 0) {
        members.set(`${packageName}/${module}`, documented.members);
      }
    }
    return {
      modules: [...modules].map((module) => `${packageName}/${module}`),
      members: [...members],
    };
  });

export const installedTestingHelpers = Effect.gen(function* () {
  const packages = yield* Effect.forEach(EFFECT_PACKAGES, ([name, manifest]) =>
    testingHelpersOf(name, manifest),
  );
  return {
    modules: packages.flatMap(({ modules }) => modules).toSorted(),
    exports: Object.fromEntries(packages.flatMap(({ members }) => members)),
  };
});
