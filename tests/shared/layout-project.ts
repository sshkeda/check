import { Task } from "@sshkeda/task";
import { Effect } from "effect";
import type { Schema } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "./check-output.ts";
import { lintConfigSource, makeProject } from "./checked-project.ts";

export const layoutOf = (
  cases: Readonly<
    Record<
      string,
      {
        readonly paths?: readonly string[];
        readonly files?: Readonly<Record<string, Schema.Json>>;
        readonly lintConfig?: string | null;
        readonly grants?: string;
      }
    >
  >,
  selectors: readonly string[] = ["layout"],
) =>
  Effect.gen(function* () {
    const files = Object.entries(cases).flatMap(([name, fixture]) => {
      const { paths = [], lintConfig, grants = "{}" } = fixture;
      const projectFiles = {
        ...Object.fromEntries(
          paths.map((file) => {
            const isTopLevelScript =
              file.startsWith("scripts/") && !file.slice("scripts/".length).includes("/");
            return [file, isTopLevelScript ? "export default 0;\n" : ""];
          }),
        ),
        "package.json": { name },
        ...(lintConfig === null
          ? {}
          : { "oxlint.config.ts": lintConfig ?? lintConfigSource(grants) }),
        ...fixture.files,
      };
      return Object.entries(projectFiles).map(
        ([file, contents]) => [`cases/${name}/${file}`, contents] as const,
      );
    });
    const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
      ".gitignore": "node_modules\n",
      "oxlint.config.ts": lintConfigSource('{ cases: { permissions: ["isAnUnlistedDirectory"] } }'),
      ...Object.fromEntries(files),
    });
    yield* Task.exec("git", ["config", "--local", "core.excludesFile", "/dev/null"], {
      cwd: project.directory,
    });
    return yield* checkOutput({ ...project, selectors, groupDiagnosticsByTask: true });
  }).pipe(Effect.scoped);
