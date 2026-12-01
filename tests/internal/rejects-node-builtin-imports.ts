import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const rejectsNodeBuiltins = Task.make({
  name: "each Node built-in with an Effect replacement has its own rule, which also owns a literal import() of it, while import = stays with no-require-imports and re-exports with no-re-exports, and node:os allows an import of only its constants",
  run: checkRuleOutput("rejectsNodeBuiltins", [
    {
      rule: "no-node-path",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "node:fs";',
        'import { Worker } from "node:worker_threads";',
        'import { readFileSync } from "node:fs";',
        'import { readFile } from "fs/promises";',
        'import path = require("node:path");',
        'export { join } from "node:path";',
        'export * from "node:path";',
        'const loaded = import("node:fs");',
        "const load = (specifier) => import(specifier);",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import * as path from "node:path";',
          "importing node:path is banned",
        ),
        withExpectedDiagnostics(
          'const loaded = import("node:path");',
          "importing node:path is banned",
        ),
        withExpectedDiagnostics(
          'const loaded = import("path/posix");',
          "importing path/posix is banned",
        ),
        withExpectedDiagnostics('import { join } from "bun:path";', "importing bun:path is banned"),
        withExpectedDiagnostics(
          'import { posix } from "bun:path/posix";',
          "importing bun:path/posix is banned",
        ),
      ],
    },
    {
      rule: "no-node-crypto",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "node:fs";',
        'import { Worker } from "node:worker_threads";',
        'import { readFileSync } from "node:fs";',
        'import { readFile } from "fs/promises";',
        'import path = require("node:path");',
        'export { join } from "node:path";',
        'export * from "node:path";',
        'const loaded = import("node:fs");',
        "const load = (specifier) => import(specifier);",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { createHash } from "node:crypto";',
          "importing node:crypto is banned",
        ),
        withExpectedDiagnostics(
          'import { createHash } from "bun:crypto";',
          "importing bun:crypto is banned",
        ),
      ],
    },
    {
      rule: "no-node-os",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "node:fs";',
        'import { Worker } from "node:worker_threads";',
        'import { readFileSync } from "node:fs";',
        'import { readFile } from "fs/promises";',
        'import path = require("node:path");',
        'export { join } from "node:path";',
        'export * from "node:path";',
        'const loaded = import("node:fs");',
        "const load = (specifier) => import(specifier);",
        'import { constants } from "node:os";',
        'import { constants as osConstants } from "os";',
        'import { constants } from "bun:os";',
        'import { constants, type CpuInfo } from "node:os";',
        'import { type NetworkInterfaceInfo, constants as osConstants } from "bun:os";',
      ],
      invalid: [
        withExpectedDiagnostics('import { tmpdir } from "node:os";', "importing node:os is banned"),
        withExpectedDiagnostics(
          'import { constants, tmpdir } from "node:os";',
          "importing node:os is banned",
        ),
        withExpectedDiagnostics('import * as os from "node:os";', "importing node:os is banned"),
        withExpectedDiagnostics('import os from "node:os";', "importing node:os is banned"),
        withExpectedDiagnostics(
          'import { constants as osConstants, homedir } from "bun:os";',
          "importing bun:os is banned",
        ),
        withExpectedDiagnostics(
          'import { type CpuInfo, tmpdir } from "node:os";',
          "importing node:os is banned",
        ),
        withExpectedDiagnostics('const loaded = import("node:os");', "importing node:os is banned"),
      ],
    },
    {
      rule: "no-node-timers",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "node:fs";',
        'import { Worker } from "node:worker_threads";',
        'import { readFileSync } from "node:fs";',
        'import { readFile } from "fs/promises";',
        'import path = require("node:path");',
        'export { join } from "node:path";',
        'export * from "node:path";',
        'const loaded = import("node:fs");',
        "const load = (specifier) => import(specifier);",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { setTimeout } from "node:timers/promises";',
          "importing node:timers/promises is banned",
        ),
        withExpectedDiagnostics(
          'import { performance } from "node:perf_hooks";',
          "importing node:perf_hooks is banned",
        ),
      ],
    },
    {
      rule: "no-node-http",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "node:fs";',
        'import { Worker } from "node:worker_threads";',
        'import { readFileSync } from "node:fs";',
        'import { readFile } from "fs/promises";',
        'import path = require("node:path");',
        'export { join } from "node:path";',
        'export * from "node:path";',
        'const loaded = import("node:fs");',
        "const load = (specifier) => import(specifier);",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { request } from "node:https";',
          "importing node:https is banned",
        ),
      ],
    },
    {
      rule: "no-node-stream",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "node:fs";',
        'import { Worker } from "node:worker_threads";',
        'import { readFileSync } from "node:fs";',
        'import { readFile } from "fs/promises";',
        'import path = require("node:path");',
        'export { join } from "node:path";',
        'export * from "node:path";',
        'const loaded = import("node:fs");',
        "const load = (specifier) => import(specifier);",
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Readable } from "node:stream";',
          "importing node:stream is banned",
        ),
      ],
    },
  ]),
});

export const nodeFileSystemStaysInNodeFileSystemFiles = Task.make({
  name: "no-node-file-system allows open from node:fs/promises and constants from node:fs only in files granted opensFileHandles, bans the rest of node:fs and node:fs/promises in every file, and leaves synchronous file access to no-sync-file-access",
  run: checkRuleOutput("nodeFileSystemStaysInNodeFileSystemFiles", [
    {
      rule: "no-node-file-system",
      valid: [
        'import { Effect } from "effect";',
        'import type { Stats } from "node:fs";',
        'import { type Stats } from "bun:fs";',
        'import { join } from "node:path";',
        'import { appendFileSync } from "node:fs";',
        'import { closeSync, fsyncSync, openSync, writeSync } from "fs";',
        'import { readFileSync } from "bun:fs";',
        'import { existsSync, statSync } from "fs";',
        'export { stat } from "node:fs/promises";',
        'export * from "node:fs";',
        {
          code: 'import { open } from "node:fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
        },
        {
          code: 'import { constants, readFileSync } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { open } from "node:fs/promises";',
          "open from node:fs/promises reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants } from "node:fs";',
          "constants from node:fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants, readFileSync } from "node:fs";',
          "constants from node:fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { stat } from "node:fs/promises";',
          "node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { stat } from "node:fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { readFile } from "fs/promises";',
          "fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { readFile } from "fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { watch } from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { watch } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { open } from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { open } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { promises } from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { promises } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { appendFileSync, readFileSync, watch } from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { appendFileSync, readFileSync, watch } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import * as fs from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import * as fs from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import fs from "fs";',
          "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import fs from "fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'const loaded = import("node:fs");',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'const loaded = import("node:fs");',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
      ],
    },
  ]),
});

export const rejectsSyncFileAccessEverywhere = Task.make({
  name: "no-sync-file-access rejects synchronous Node filesystem reads and writes through named, default and namespace imports",
  run: checkRuleOutput("rejectsSyncFileAccessEverywhere", [
    {
      rule: "no-sync-file-access",
      valid: [
        'import { readFile } from "node:fs/promises";',
        'import type { writeFileSync, readFileSync } from "node:fs";',
        "function writeFileSync() {} writeFileSync();",
        "function readFileSync() {} readFileSync();",
        'export { openSync, readdirSync } from "node:fs";',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { appendFileSync } from "node:fs";',
          "appendFileSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import { writeFileSync as write } from "fs";',
          "writeFileSync from fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import * as fs from "node:fs"; fs.writeFileSync("a", "b");',
          "writeFileSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import fs from "node:fs"; fs.writeFileSync("a", "b");',
          "writeFileSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import { default as fs } from "fs"; fs.appendFileSync("a", "b");',
          "appendFileSync from fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics('import { writeFileSync } from "fs-other";'),
        withExpectedDiagnostics('import fsExtra from "fs-other"; fsExtra.writeFileSync("a", "b");'),
        withExpectedDiagnostics("const { writeFileSync } = fileSystem;"),
        withExpectedDiagnostics(
          'import fs from "node:fs"; const { "writeFileSync": write } = fs;',
          "writeFileSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics('receiver.writeFileSync("a", "b");'),
        withExpectedDiagnostics(
          'import { readFileSync } from "node:fs";',
          "readFileSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import { existsSync as exists } from "fs";',
          "existsSync from fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import * as fs from "node:fs"; fs.statSync("a");',
          "statSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import fs from "node:fs"; fs.existsSync("a");',
          "existsSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import { default as fs } from "fs"; fs.readFileSync("a");',
          "readFileSync from fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics('import { readFileSync } from "fs-other";'),
        withExpectedDiagnostics('import fsExtra from "fs-other"; fsExtra.statSync("a");'),
        withExpectedDiagnostics('import * as fsExtra from "fs-other"; fsExtra.existsSync("a");'),
        withExpectedDiagnostics("const { readFileSync } = fileSystem;"),
        withExpectedDiagnostics('receiver.readFileSync("a");'),
        withExpectedDiagnostics(
          'import fs from "node:fs"; const { "statSync": stat } = fs;',
          "statSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics('const { "existsSync": exists } = receiver;'),
      ],
    },
  ]),
});

export const rejectsSyncFileAccessThroughFileExtras = Task.make({
  name: "no-sync-file-access reports Node declarations re-exported by fs-extra",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/default.ts":
          'import extraFiles from "fs-extra";\n\nexport const write = () => {\n  extraFiles.writeFileSync("a", "b");\n};\nexport const status = () => extraFiles.statSync("a");\n',
        "src/named.ts":
          'import { readFileSync, writeFileSync } from "fs-extra";\n\nexport const read = () => readFileSync("a");\nexport const write = () => {\n  writeFileSync("a", "b");\n};\n',
        "src/namespace.ts":
          'import * as extraFiles from "fs-extra";\n\nexport const exists = () => extraFiles.existsSync("a");\n',
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "lint-config": "passed",
        oxlint: "failed",
        "start-directory": "passed",
        "typescript-config": "passed",
      },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/default.ts:4:3: sshkeda(no-sync-file-access): writeFileSync from fs-extra reaches the file system synchronously",
        "error: [oxlint] src/default.ts:6:29: sshkeda(no-sync-file-access): statSync from fs-extra reaches the file system synchronously",
        "error: [oxlint] src/named.ts:1:10: sshkeda(no-sync-file-access): readFileSync from fs-extra reaches the file system synchronously",
        "error: [oxlint] src/named.ts:1:24: sshkeda(no-sync-file-access): writeFileSync from fs-extra reaches the file system synchronously",
        "error: [oxlint] src/namespace.ts:3:29: sshkeda(no-sync-file-access): existsSync from fs-extra reaches the file system synchronously",
      ],
    });
  }),
});

export const everyAliasOfANodeBuiltinIsBannedLikeIt = Task.make({
  name: "every alias of a Node built-in a permission bans, node:X, bare X and Bun's bun:X, is banned exactly like node:X, and bun:sqlite stays Bun's own SQLite client",
  run: checkRuleOutput("everyAliasOfANodeBuiltinIsBannedLikeIt", [
    {
      rule: "no-node-file-system",
      valid: [
        {
          code: 'import { open } from "node:fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
        },
        {
          code: 'import { open } from "fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
        },
        {
          code: 'import { open } from "bun:fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
        },
        {
          code: 'import { constants } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
        },
        { code: 'import { constants } from "fs";', grant: { permissions: ["opensFileHandles"] } },
        {
          code: 'import { constants } from "bun:fs";',
          grant: { permissions: ["opensFileHandles"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { open } from "node:fs/promises";',
          "open from node:fs/promises reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { open } from "fs/promises";',
          "open from fs/promises reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { open } from "bun:fs/promises";',
          "open from bun:fs/promises reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants } from "node:fs";',
          "constants from node:fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants } from "fs";',
          "constants from fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { constants } from "bun:fs";',
          "constants from bun:fs reaches the file system directly",
        ),
        withExpectedDiagnostics(
          'import { stat } from "node:fs/promises";',
          "node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { stat } from "node:fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { stat } from "fs/promises";',
          "fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { stat } from "fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { stat } from "bun:fs/promises";',
          "bun:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { stat } from "bun:fs/promises";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "bun:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { watch } from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { watch } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { watch } from "fs";',
          "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { watch } from "fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { watch } from "bun:fs";',
          "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { watch } from "bun:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { open } from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { open } from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { open } from "fs";',
          "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { open } from "fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import { open } from "bun:fs";',
          "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import { open } from "bun:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import * as fileSystem from "node:fs";',
          "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import * as fileSystem from "node:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import * as fileSystem from "fs";',
          "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import * as fileSystem from "fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
        withExpectedDiagnostics(
          'import * as fileSystem from "bun:fs";',
          "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
        ),
        {
          code: 'import * as fileSystem from "bun:fs";',
          grant: { permissions: ["opensFileHandles"] },
          errors: [
            "this file is granted opensFileHandles, but uses nothing opensFileHandles allows",
            "bun:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles",
          ],
        },
      ],
    },
    {
      rule: "no-command-spawn",
      valid: [
        {
          code: 'import { spawn } from "node:child_process";',
          grant: { permissions: ["spawnsCommands"] },
        },
        {
          code: 'import { spawn } from "child_process";',
          grant: { permissions: ["spawnsCommands"] },
        },
        {
          code: 'import { spawn } from "bun:child_process";',
          grant: { permissions: ["spawnsCommands"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { spawn } from "node:child_process";',
          "spawn from node:child_process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { spawn } from "child_process";',
          "spawn from child_process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { spawn } from "bun:child_process";',
          "spawn from bun:child_process starts a command directly",
        ),
        withExpectedDiagnostics(
          'import { execSync } from "node:child_process";',
          "node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import { execSync } from "node:child_process";',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
        withExpectedDiagnostics(
          'import { execSync } from "child_process";',
          "child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import { execSync } from "child_process";',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
        withExpectedDiagnostics(
          'import { execSync } from "bun:child_process";',
          "bun:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
        ),
        {
          code: 'import { execSync } from "bun:child_process";',
          grant: { permissions: ["spawnsCommands"] },
          errors: [
            "this file is granted spawnsCommands, but uses nothing spawnsCommands allows",
            "bun:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands",
          ],
        },
      ],
    },
    {
      rule: "no-dynamic-import",
      valid: [
        {
          code: 'import { createRequire } from "node:module";',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { createRequire } from "module";',
          grant: { permissions: ["importsDynamically"] },
        },
        {
          code: 'import { createRequire } from "bun:module";',
          grant: { permissions: ["importsDynamically"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { createRequire } from "node:module";',
          "createRequire from node:module is banned",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "module";',
          "createRequire from module is banned",
        ),
        withExpectedDiagnostics(
          'import { createRequire } from "bun:module";',
          "createRequire from bun:module is banned",
        ),
        withExpectedDiagnostics(
          'import { Script } from "node:vm";',
          "node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        {
          code: 'import { Script } from "node:vm";',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "this file is granted importsDynamically, but uses nothing importsDynamically allows",
            "node:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        withExpectedDiagnostics(
          'import { Script } from "vm";',
          "vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        {
          code: 'import { Script } from "vm";',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "this file is granted importsDynamically, but uses nothing importsDynamically allows",
            "vm loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
        withExpectedDiagnostics(
          'import { Script } from "bun:vm";',
          "bun:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
        ),
        {
          code: 'import { Script } from "bun:vm";',
          grant: { permissions: ["importsDynamically"] },
          errors: [
            "this file is granted importsDynamically, but uses nothing importsDynamically allows",
            "bun:vm loads code in a way no file may; use import() in a file allowed importsDynamically",
          ],
        },
      ],
    },
    {
      rule: "no-config-reads",
      valid: [
        { code: 'import { env } from "node:process";', grant: { permissions: ["readsConfig"] } },
        { code: 'import { env } from "process";', grant: { permissions: ["readsConfig"] } },
        { code: 'import { env } from "bun:process";', grant: { permissions: ["readsConfig"] } },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { env } from "node:process";',
          "env from node:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { env } from "process";',
          "env from process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { env } from "bun:process";',
          "env from bun:process reads configuration",
        ),
        withExpectedDiagnostics(
          'import { parseArgs } from "node:util";',
          "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        {
          code: 'import { parseArgs } from "node:util";',
          grant: { permissions: ["readsConfig"] },
          errors: [
            "parseArgs from node:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
          ],
        },
        withExpectedDiagnostics(
          'import { parseArgs } from "util";',
          "parseArgs from util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        {
          code: 'import { parseArgs } from "util";',
          grant: { permissions: ["readsConfig"] },
          errors: [
            "parseArgs from util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
          ],
        },
        withExpectedDiagnostics(
          'import { parseArgs } from "bun:util";',
          "parseArgs from bun:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
        ),
        {
          code: 'import { parseArgs } from "bun:util";',
          grant: { permissions: ["readsConfig"] },
          errors: [
            "parseArgs from bun:util reads configuration, which no file may do; read it through Effect Config, process.env or process.argv in a file allowed readsConfig",
          ],
        },
      ],
    },
    {
      rule: "no-terminal-writes",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import { stdout } from "node:process";',
          "stdout from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        {
          code: 'import { stdout } from "node:process";',
          grant: { permissions: ["writesToTheTerminal"] },
          errors: [
            "stdout from node:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
          ],
        },
        withExpectedDiagnostics(
          'import { stdout } from "process";',
          "stdout from process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        {
          code: 'import { stdout } from "process";',
          grant: { permissions: ["writesToTheTerminal"] },
          errors: [
            "stdout from process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
          ],
        },
        withExpectedDiagnostics(
          'import { stdout } from "bun:process";',
          "stdout from bun:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
        ),
        {
          code: 'import { stdout } from "bun:process";',
          grant: { permissions: ["writesToTheTerminal"] },
          errors: [
            "stdout from bun:process writes to the terminal in a way no file may; write through the Effect Stdio service in a file allowed writesToTheTerminal",
          ],
        },
      ],
    },
    {
      rule: "no-sql-clients",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import { DatabaseSync } from "node:sqlite";',
          "node:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { DatabaseSync } from "node:sqlite";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "node:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import { DatabaseSync } from "sqlite";',
          "sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { DatabaseSync } from "sqlite";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import { DatabaseSync } from "bun:sqlite";',
          "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { DatabaseSync } from "bun:sqlite";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
        withExpectedDiagnostics(
          'import { Database } from "bun:sqlite";',
          "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
        ),
        {
          code: 'import { Database } from "bun:sqlite";',
          grant: { permissions: ["usesSqlDatabases"] },
          errors: [
            "this file is granted usesSqlDatabases, but uses nothing usesSqlDatabases allows",
            "bun:sqlite is a SQL client no file may use; use Effect SQL in a file allowed usesSqlDatabases",
          ],
        },
      ],
    },
    {
      rule: "no-sync-file-access",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'import { readFileSync } from "node:fs";',
          "readFileSync from node:fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import { readFileSync } from "fs";',
          "readFileSync from fs reaches the file system synchronously",
        ),
        withExpectedDiagnostics(
          'import { readFileSync } from "bun:fs";',
          "readFileSync from bun:fs reaches the file system synchronously",
        ),
      ],
    },
  ]),
});
