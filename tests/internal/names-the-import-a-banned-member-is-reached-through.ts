import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Path } from "effect";

import { checkOutput, STRICT_COMPILER_OPTIONS } from "../shared/check-output.ts";
import { makeProject, writtenFiles } from "../shared/checked-project.ts";

const RE_EXPORTING_PACKAGES = {
  "fs-kit/package.json": {
    name: "fs-kit",
    type: "module",
    exports: { ".": "./index.d.ts", "./sub": "./sub.d.ts" },
  },
  "fs-kit/index.d.ts": `export { readFileSync } from "node:fs";
`,
  "fs-kit/sub.d.ts": `export { readFileSync } from "node:fs";
`,
  "effect-kit/package.json": {
    name: "effect-kit",
    type: "module",
    exports: { ".": "./index.d.ts", "./sub": "./sub.d.ts" },
  },
  "effect-kit/index.d.ts": `export { runPromise } from "effect/Effect";
`,
  "effect-kit/sub.d.ts": `export { runPromise } from "effect/Effect";
`,
  "runtime-kit/package.json": {
    name: "runtime-kit",
    type: "module",
    exports: { ".": "./index.d.ts", "./sub": "./sub.d.ts" },
  },
  "runtime-kit/index.d.ts": `export { runMain } from "@effect/platform-bun/BunRuntime";
`,
  "runtime-kit/sub.d.ts": `export { runMain } from "@effect/platform-bun/BunRuntime";
`,
} as const;

const LOCAL_FILES = {
  "src/program.ts": `import { Effect } from "effect";

export const PROGRAM = Effect.void;
`,
  "src/fs/local.ts": `export { readFileSync } from "node:fs";
`,
  "src/fs/local-star.ts": `export * from "node:fs";
`,
  "src/fs/default-source.ts": `export { default } from "node:fs";
`,
  "src/run/local.ts": `export { runPromise } from "effect/Effect";
`,
  "src/run/local-star.ts": `export * from "effect/Effect";
`,
  "src/main/local.ts": `export { runMain } from "@effect/platform-bun/BunRuntime";
`,
  "src/main/local-star.ts": `export * from "@effect/platform-bun/BunRuntime";
`,
} as const;

const FORMS = [
  {
    file: "src/fs/bare-named.ts",
    source: `import { readFileSync } from "fs";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/bare-namespace.ts",
    source: `import * as Namespace from "fs";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/default-local-named.ts",
    source: `import { default as fs } from "./default-source.ts";

export const read = () => fs.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from ./default-source.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/default-local.ts",
    source: `import fs from "./default-source.ts";

export const read = () => fs.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from ./default-source.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/hash-local-named.ts",
    source: `import { readFileSync } from "#fs-local";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from #fs-local reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/hash-local-namespace.ts",
    source: `import * as Namespace from "#fs-local";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from #fs-local reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/hash-package-named.ts",
    source: `import { readFileSync } from "#fs-package";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from #fs-package reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/hash-package-namespace.ts",
    source: `import * as Namespace from "#fs-package";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from #fs-package reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/kit-named.ts",
    source: `import { readFileSync } from "fs-kit";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from fs-kit reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/kit-namespace.ts",
    source: `import * as Namespace from "fs-kit";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from fs-kit reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/kit-sub-named.ts",
    source: `import { readFileSync } from "fs-kit/sub";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from fs-kit/sub reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/kit-sub-namespace.ts",
    source: `import * as Namespace from "fs-kit/sub";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from fs-kit/sub reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/local-destructured.ts",
    source: `import * as Namespace from "./local.ts";

const { readFileSync } = Namespace;
export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "3:9",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/local-element.ts",
    source: `import * as Namespace from "./local.ts";

export const read = () => Namespace["readFileSync"]("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/local-named.ts",
    source: `import { readFileSync } from "./local.ts";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/local-namespace.ts",
    source: `import * as Namespace from "./local.ts";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/local-renamed.ts",
    source: `import { readFileSync as Renamed } from "./local.ts";

export const read = () => Renamed("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/module-default.ts",
    source: `import fs from "node:fs";

export const read = () => fs.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from node:fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/module-destructured.ts",
    source: `import * as Namespace from "node:fs";

const { readFileSync } = Namespace;
export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "3:9",
        rule: "no-sync-file-access",
        message: "readFileSync from node:fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/module-element.ts",
    source: `import * as Namespace from "node:fs";

export const read = () => Namespace["readFileSync"]("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from node:fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/module-named.ts",
    source: `import { readFileSync } from "node:fs";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from node:fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/module-namespace.ts",
    source: `import * as Namespace from "node:fs";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from node:fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/module-renamed.ts",
    source: `import { readFileSync as Renamed } from "node:fs";

export const read = () => Renamed("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from node:fs reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/star-named.ts",
    source: `import { readFileSync } from "./local-star.ts";

export const read = () => readFileSync("x");
`,
    reports: [
      {
        at: "1:10",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local-star.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/fs/star-namespace.ts",
    source: `import * as Namespace from "./local-star.ts";

export const read = () => Namespace.readFileSync("x");
`,
    reports: [
      {
        at: "3:27",
        rule: "no-sync-file-access",
        message: "readFileSync from ./local-star.ts reaches the file system synchronously",
      },
    ],
  },
  {
    file: "src/main/bare-nested.ts",
    source: `import { BunRuntime } from "@effect/platform-bun";
import { PROGRAM } from "../program.ts";

BunRuntime.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/hash-local-named.ts",
    source: `import { runMain } from "#main-local";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from #main-local handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/hash-local-namespace.ts",
    source: `import * as Namespace from "#main-local";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from #main-local handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/hash-package-named.ts",
    source: `import { runMain } from "#main-package";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from #main-package handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/hash-package-namespace.ts",
    source: `import * as Namespace from "#main-package";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from #main-package handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/kit-named.ts",
    source: `import { runMain } from "runtime-kit";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from runtime-kit handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/kit-namespace.ts",
    source: `import * as Namespace from "runtime-kit";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from runtime-kit handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/kit-sub-named.ts",
    source: `import { runMain } from "runtime-kit/sub";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from runtime-kit/sub handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/kit-sub-namespace.ts",
    source: `import * as Namespace from "runtime-kit/sub";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from runtime-kit/sub handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/local-destructured.ts",
    source: `import * as Namespace from "./local.ts";
import { PROGRAM } from "../program.ts";

const { runMain } = Namespace;
runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:9",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/local-element.ts",
    source: `import * as Namespace from "./local.ts";
import { PROGRAM } from "../program.ts";

Namespace["runMain"](PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/local-named.ts",
    source: `import { runMain } from "./local.ts";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/local-namespace.ts",
    source: `import * as Namespace from "./local.ts";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/local-renamed.ts",
    source: `import { runMain as Renamed } from "./local.ts";
import { PROGRAM } from "../program.ts";

Renamed(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/module-destructured.ts",
    source: `import * as Namespace from "@effect/platform-bun/BunRuntime";
import { PROGRAM } from "../program.ts";

const { runMain } = Namespace;
runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:9",
        rule: "no-unnamed-recovery",
        message: "runMain from @effect/platform-bun/BunRuntime handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/module-element.ts",
    source: `import * as Namespace from "@effect/platform-bun/BunRuntime";
import { PROGRAM } from "../program.ts";

Namespace["runMain"](PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from @effect/platform-bun/BunRuntime handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/module-named.ts",
    source: `import { runMain } from "@effect/platform-bun/BunRuntime";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from @effect/platform-bun/BunRuntime handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/module-namespace.ts",
    source: `import * as Namespace from "@effect/platform-bun/BunRuntime";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from @effect/platform-bun/BunRuntime handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/module-renamed.ts",
    source: `import { runMain as Renamed } from "@effect/platform-bun/BunRuntime";
import { PROGRAM } from "../program.ts";

Renamed(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from @effect/platform-bun/BunRuntime handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/star-named.ts",
    source: `import { runMain } from "./local-star.ts";
import { PROGRAM } from "../program.ts";

runMain(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local-star.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/main/star-namespace.ts",
    source: `import * as Namespace from "./local-star.ts";
import { PROGRAM } from "../program.ts";

Namespace.runMain(PROGRAM);
`,
    reports: [
      {
        at: "4:1",
        rule: "no-unnamed-recovery",
        message: "runMain from ./local-star.ts handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/bare-nested.ts",
    source: `import { Effect } from "effect";
import { PROGRAM } from "../program.ts";

export const run = () => Effect.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "Effect.runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/hash-local-named.ts",
    source: `import { runPromise } from "#run-local";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/hash-local-namespace.ts",
    source: `import * as Namespace from "#run-local";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/hash-package-named.ts",
    source: `import { runPromise } from "#run-package";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/hash-package-namespace.ts",
    source: `import * as Namespace from "#run-package";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/kit-named.ts",
    source: `import { runPromise } from "effect-kit";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/kit-namespace.ts",
    source: `import * as Namespace from "effect-kit";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/kit-sub-named.ts",
    source: `import { runPromise } from "effect-kit/sub";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/kit-sub-namespace.ts",
    source: `import * as Namespace from "effect-kit/sub";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/local-destructured.ts",
    source: `import * as Namespace from "./local.ts";
import { PROGRAM } from "../program.ts";

const { runPromise } = Namespace;
export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:9",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/local-element.ts",
    source: `import * as Namespace from "./local.ts";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace["runPromise"](PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/local-named.ts",
    source: `import { runPromise } from "./local.ts";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/local-namespace.ts",
    source: `import * as Namespace from "./local.ts";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/local-renamed.ts",
    source: `import { runPromise as Renamed } from "./local.ts";
import { PROGRAM } from "../program.ts";

export const run = () => Renamed(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/module-destructured.ts",
    source: `import * as Namespace from "effect/Effect";
import { PROGRAM } from "../program.ts";

const { runPromise } = Namespace;
export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:9",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/module-element.ts",
    source: `import * as Namespace from "effect/Effect";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace["runPromise"](PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "Effect.runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/module-named.ts",
    source: `import { runPromise } from "effect/Effect";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "Effect.runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/module-namespace.ts",
    source: `import * as Namespace from "effect/Effect";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "Effect.runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/module-renamed.ts",
    source: `import { runPromise as Renamed } from "effect/Effect";
import { PROGRAM } from "../program.ts";

export const run = () => Renamed(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "Effect.runPromise handles failures it does not name",
      },
    ],
  },
  {
    file: "src/run/star-named.ts",
    source: `import { runPromise } from "./local-star.ts";
import { PROGRAM } from "../program.ts";

export const run = () => runPromise(PROGRAM);
`,
    reports: [
      {
        at: "1:10",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
        reportedOnlySince5: true,
      },
    ],
  },
  {
    file: "src/run/star-namespace.ts",
    source: `import * as Namespace from "./local-star.ts";
import { PROGRAM } from "../program.ts";

export const run = () => Namespace.runPromise(PROGRAM);
`,
    reports: [
      {
        at: "4:26",
        rule: "no-unnamed-recovery",
        message: "runPromise handles failures it does not name",
      },
    ],
  },
] as const;

export const namesTheImportABannedMemberIsReachedThrough = Task.make({
  name: "no-sync-file-access and no-unnamed-recovery follow a banned member re-exported through a local file or package to its declaration, and name the import it is read through as written, as 4.5.2 does",
  run: Effect.scoped(
    Effect.gen(function* () {
      const path = yield* Path.Path;
      const project = yield* makeProject(STRICT_COMPILER_OPTIONS, {
        ".gitignore": "node_modules\n",
        "package.json": {
          name: "checked",
          type: "module",
          imports: {
            "#fs-local": "./src/fs/local.ts",
            "#fs-package": "fs-kit",
            "#run-local": "./src/run/local.ts",
            "#run-package": "effect-kit",
            "#main-local": "./src/main/local.ts",
            "#main-package": "runtime-kit",
          },
        },
        ...LOCAL_FILES,
        ...Object.fromEntries(FORMS.map(({ file, source }) => [file, source])),
      });
      yield* writtenFiles(path.join(project.directory, "node_modules"), RE_EXPORTING_PACKAGES);
      const { diagnostics } = yield* checkOutput({ ...project, selectors: ["oxlint"] });
      expect(
        diagnostics.filter((line) =>
          /: sshkeda\((?:no-sync-file-access|no-unnamed-recovery)\): /u.test(line),
        ),
      ).toEqual(
        FORMS.flatMap(({ file, reports }) =>
          reports.map(
            ({ at, rule, message }) =>
              `error: [oxlint] ${file}:${at}: sshkeda(${rule}): ${message}`,
          ),
        ),
      );
    }),
  ),
});
