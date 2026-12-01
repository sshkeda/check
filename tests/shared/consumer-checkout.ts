import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Path } from "effect";

import { STRICT_COMPILER_OPTIONS } from "./check-output.ts";
import { FORMAT_CONFIG_TEXT, linkNodeModulesWithCheck, writtenFiles } from "./checked-project.ts";
import { encodeIndentedJson } from "./indented-json.ts";

export const consumerCheckout = (
  directory: string,
  packageName: string,
  sources: Readonly<Record<string, string>> = { "src/index.ts": 'export const VALUE = "valid";\n' },
) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const options = { cwd: directory };
    yield* linkNodeModulesWithCheck(directory);
    yield* fileSystem.writeFileString(
      path.join(directory, ".gitignore"),
      "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
    );
    yield* fileSystem.writeFileString(
      path.join(directory, "oxlint.config.ts"),
      `import { lintConfig } from "@sshkeda/check";\nexport default lintConfig({});\n`,
    );
    yield* fileSystem.writeFileString(path.join(directory, "oxfmt.config.ts"), FORMAT_CONFIG_TEXT);
    yield* fileSystem.writeFileString(
      path.join(directory, "package.json"),
      `${yield* encodeIndentedJson({ name: packageName, type: "module", main: "./src/index.ts" })}\n`,
    );
    yield* fileSystem.writeFileString(
      path.join(directory, "tsconfig.json"),
      `${yield* encodeIndentedJson({ compilerOptions: { strict: true, types: [], ...STRICT_COMPILER_OPTIONS, noEmit: true }, files: ["src/index.ts"] })}\n`,
    );
    yield* writtenFiles(directory, sources);
    yield* Task.exec("git", ["init", "--quiet"], options);
    yield* Task.exec("bun", ["fmt", "."], options);
  });
