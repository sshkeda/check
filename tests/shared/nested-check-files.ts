import type { Schema } from "effect";

import { lintConfigSource } from "./checked-project.ts";

export const nestedCheckFiles = (
  name: string,
  files: Readonly<Record<string, Schema.Json>>,
  options: {
    readonly compilerOptions?: Readonly<Record<string, Schema.Json>>;
    readonly include?: readonly string[];
    readonly lintConfig?: string;
  } = {},
) =>
  Object.fromEntries(
    Object.entries({
      "package.json": { name, type: "module", main: "./src/index.ts" },
      "tsconfig.json": {
        extends: "../../tsconfig.json",
        compilerOptions: options.compilerOptions ?? {},
        include: options.include ?? ["**/*.ts", "**/*.tsx"],
        exclude: ["node_modules", "oxlint.config.ts", "oxfmt.config.ts"],
      },
      "oxlint.config.ts": lintConfigSource(options.lintConfig ?? "{}"),
      ...files,
    }).map(([file, content]) => [`cases/${name}/${file}`, content]),
  );
