import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { FORMAT_CONFIG_TEXT, makeProject } from "../shared/checked-project.ts";
import { INSTALLED_DENO_TYPE_FILES } from "../shared/installed-deno-types.ts";

export const reportsDenoAndBunSyncFileAccess = Task.make({
  name: "check reports the synchronous file calls of Deno and Bun by their installed declarations, and leaves look-alike members, stdin reads and subprocess calls to their own rules",
  run: Effect.gen(function* () {
    const project = yield* makeProject(
      { target: "ES2024", ...STRICT_COMPILER_OPTIONS, types: ["bun", "deno"] },
      {
        ".gitignore": "node_modules\noxlint.config.ts\noxfmt.config.ts\n",
        "oxfmt.config.ts": FORMAT_CONFIG_TEXT,
        ...INSTALLED_DENO_TYPE_FILES,
        "src/serve-static.ts": `const { lstatSync, readTextFile } = Deno;
export const isDirectory = (path: string) => lstatSync(path).isDirectory;
export const text = (path: string) => Deno.readTextFileSync(path);
export const made = () => Deno.mkdirSync("out");
export const later = (path: string) => readTextFile(path);
export const mapped = (path: string) => Bun.mmap(path);
export const typed = (bytes: Uint8Array) => Deno.stdin.readSync(bytes);
export const spawned = () => Deno.spawnAndWaitSync("ls");
`,
        "src/look-alike.ts": `const files = {
  lstatSync: (path: string) => path.length,
  readTextFileSync: (path: string) => path,
  mmap: (path: string) => path,
};
export const sizes = [files.lstatSync("a"), files.readTextFileSync("b"), files.mmap("c")];
`,
      },
      undefined,
      { exclude: ["node_modules", "oxlint.config.ts", "oxfmt.config.ts"] },
    );
    const { diagnostics } = yield* checkOutput({
      ...project,
      selectors: ["oxlint", "checker-queries"],
      groupDiagnosticsByTask: true,
    });
    expect(
      diagnostics.filter((line) => /sshkeda\(no-sync-file-access\)|SyncCall:/u.test(line)),
    ).toEqual([
      "error: [checker-queries] src/serve-static.ts:8: declared-uses SyncCall: spawnAndWaitSync runs synchronously",
      "error: [oxlint] src/serve-static.ts:1:9: sshkeda(no-sync-file-access): lstatSync reaches the file system synchronously",
      "error: [oxlint] src/serve-static.ts:3:39: sshkeda(no-sync-file-access): readTextFileSync reaches the file system synchronously",
      "error: [oxlint] src/serve-static.ts:4:27: sshkeda(no-sync-file-access): mkdirSync reaches the file system synchronously",
      "error: [oxlint] src/serve-static.ts:6:41: sshkeda(no-sync-file-access): mmap reaches the file system synchronously",
    ]);
  }).pipe(Effect.scoped),
});
