import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path, Schema } from "effect";
import { API, NodeBuilderFlags, SignatureKind } from "typescript/unstable/async";
import type { Type } from "typescript/unstable/async";

import { FORMAT_CONFIG, lintConfig } from "../../src/index.ts";
import { RULE_REGISTRY } from "../../src/lib/rule-registry/index.ts";
import { installedTestingHelpers } from "./read-effect-testing-helpers.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const CHECK_TYPESCRIPT_PROJECT = new URL("../../tsconfig.json", import.meta.url);
const PUBLIC_ENTRY = new URL("../../src/index.ts", import.meta.url);
const DEFAULT_EXPORT = "default";
const CONFIG_FUNCTION = "lintConfig";
const PRINTED_INDENT = /^(?: {4})+/gmu;
const PRINTED_LEVEL = "    ";
const WRITTEN_LEVEL = "  ";

const withWrittenIndent = (printed: string) =>
  printed.replaceAll(PRINTED_INDENT, (indent) =>
    WRITTEN_LEVEL.repeat(indent.length / PRINTED_LEVEL.length),
  );

const inferredTypeTexts = Effect.gen(function* () {
  const path = yield* Path.Path;
  const projectFile = yield* path.fromFileUrl(CHECK_TYPESCRIPT_PROJECT);
  const entry = yield* path.fromFileUrl(PUBLIC_ENTRY);
  const api = yield* Effect.acquireRelease(
    Effect.sync(() => new API({ cwd: path.dirname(projectFile) })),
    (opened) => Effect.promise(() => opened.close()),
  );
  const snapshot = yield* Effect.promise(() => api.updateSnapshot({ openProjects: [projectFile] }));
  const project = snapshot.getProject(projectFile);
  if (project === undefined) {
    return yield* Effect.die(`TypeScript did not open ${projectFile}`);
  }
  const { checker, emitter, program } = project;
  const sourceFile = yield* Effect.promise(() => program.getSourceFile(entry));
  const entrySymbol =
    sourceFile === undefined
      ? undefined
      : yield* Effect.promise(() => checker.getSymbolAtLocation(sourceFile));
  if (entrySymbol === undefined) {
    return yield* Effect.die(`TypeScript has no module for ${entry}`);
  }
  const printed = (type: Type) =>
    Effect.promise(() =>
      checker.typeToTypeNode(type, undefined, NodeBuilderFlags.NoTruncation),
    ).pipe(
      Effect.flatMap((node) =>
        node === undefined
          ? Effect.die(`TypeScript printed no type for an export of ${entry}`)
          : Effect.promise(() => emitter.printNode(node)),
      ),
      Effect.map(withWrittenIndent),
    );
  const exported = yield* Effect.promise(() => checker.getExportsOfModule(entrySymbol));
  const entries = yield* Effect.forEach(exported, (symbol) =>
    Effect.gen(function* () {
      const declared = yield* Effect.promise(() => checker.getAliasedSymbol(symbol));
      const type = yield* Effect.promise(() => checker.getTypeOfSymbol(declared));
      if (type === undefined) {
        return yield* Effect.die(`TypeScript has no type for the export ${symbol.name}`);
      }
      const [signature, ...overloads] = yield* Effect.promise(() =>
        checker.getSignaturesOfType(type, SignatureKind.Call),
      );
      const hasOneCallSignature = signature !== undefined && overloads.length === 0;
      const returned = hasOneCallSignature
        ? yield* Effect.promise(() => checker.getReturnTypeOfSignature(signature))
        : undefined;
      const returnedText = returned === undefined ? undefined : yield* printed(returned);
      return [symbol.name, { type: yield* printed(type), returned: returnedText }] as const;
    }),
  );
  return new Map(entries);
}).pipe(Effect.scoped);

const inferredExport = (
  types: Effect.Success<typeof inferredTypeTexts>,
  name: string,
  part: "returned" | "type",
) => {
  const text = types.get(name)?.[part];
  return text === undefined
    ? Effect.die(`src/index.ts has no ${part === "type" ? "export" : "function"} named ${name}`)
    : Effect.succeed(text);
};

export const publicConfigDeclarations = Effect.gen(function* () {
  const types = yield* inferredTypeTexts;
  const values = yield* Effect.forEach(
    [...types.keys()]
      .filter((name) => name !== DEFAULT_EXPORT && name !== CONFIG_FUNCTION)
      .toSorted(),
    (name) =>
      inferredExport(types, name, "type").pipe(
        Effect.map((type) => `export declare const ${name}: ${type};\n`),
      ),
  );
  const configType = yield* inferredExport(types, CONFIG_FUNCTION, "returned");
  const pluginType = yield* inferredExport(types, DEFAULT_EXPORT, "type");
  return `import type { Plugin } from "@oxlint/plugins";

type Permission =
${RULE_REGISTRY.permissionNames
  .toSorted()
  .map((name) => `  | "${name}"`)
  .join("\n")};

interface Grant {
  readonly permissions?: readonly Permission[];
  readonly declaresServices?: readonly string[];
  readonly cannotImport?: readonly string[];
}

type GrantWithAField = {
  [Key in keyof Grant]-?: Required<Pick<Grant, Key>> & Grant;
}[keyof Grant];

export declare function ${CONFIG_FUNCTION}(
  permissionsByPath: Readonly<Record<string, GrantWithAField>>,
): ${configType};

${values.join("\n")}
declare const plugin: ${pluginType};
export default plugin;
`;
});

const isTurnedOn = (setting: ReturnType<typeof lintConfig>["rules"][string]) =>
  (typeof setting === "string" ? setting : setting[0]) !== "off";

export const checkRulesTheBaseConfigTurnsOn = Object.entries(lintConfig({}).rules).filter(
  ([name, setting]) => name.startsWith("sshkeda/") && isTurnedOn(setting),
).length;

const renderTestingHelpers = Effect.gen(function* () {
  const { modules, exports } = yield* installedTestingHelpers;
  const paths = yield* Effect.forEach(modules, (module) => encodeJson(module));
  const members = yield* Effect.forEach(Object.entries(exports), ([module, names]) =>
    Effect.gen(function* () {
      const key = yield* encodeJson(module);
      const values = yield* Effect.forEach(names, (name) => encodeJson(name));
      const inline = `    ${key}: [${values.join(", ")}],`;
      return inline.length <= FORMAT_CONFIG.printWidth
        ? inline
        : `    ${key}: [\n${values.map((literal) => `      ${literal},`).join("\n")}\n    ],`;
    }),
  );
  return `export const EFFECT_TESTING_HELPERS = {
  modules: [
${paths.map((module) => `    ${module},`).join("\n")}
  ],
  exports: {
${members.join("\n")}
  },
} as const;\n`;
});

export const writePublicConfigTypes = Task.make({
  name: "write public config types",
  run: Effect.gen(function* () {
    const path = yield* Path.Path;
    const fileSystem = yield* FileSystem.FileSystem;
    const testingHelpers = yield* path.fromFileUrl(
      new URL("../../src/lib/rule-registry/internal/effect-testing-helpers.ts", import.meta.url),
    );
    yield* fileSystem.writeFileString(testingHelpers, yield* renderTestingHelpers);
    const declaration = yield* path.fromFileUrl(new URL("../../src/index.d.ts", import.meta.url));
    yield* fileSystem.writeFileString(declaration, yield* publicConfigDeclarations);
  }),
});
