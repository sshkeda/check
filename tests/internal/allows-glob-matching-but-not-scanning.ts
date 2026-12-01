import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const reportsGlobScansAtTheMember = Task.make({
  name: "Check reports Bun Glob disk access at the member location",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/glob.ts": `new Bun.Glob("*.ts").scan(".");
const pattern = new Bun.Glob("*.ts");
export const listed = pattern.scanSync(".");
export const matches = pattern.match("input.ts");
`,
      },
    });
    expect(diagnostics.filter((line) => line.includes("sshkeda(no-glob-scan)"))).toEqual([
      "error: [oxlint] src/glob.ts:1:1: sshkeda(no-glob-scan): Bun.Glob.scan reads the disk outside Effect's FileSystem service",
      "error: [oxlint] src/glob.ts:3:23: sshkeda(no-glob-scan): Bun.Glob.scanSync reads the disk outside Effect's FileSystem service",
    ]);
  }),
});

export const allowsGlobMatchingButNotScanning = Task.make({
  name: "no-glob-scan allows Bun.Glob string matching and rejects directory scanning, and finishes on a variable initialized from itself",
  run: checkRuleOutput("allowsGlobMatchingButNotScanning", [
    {
      rule: "no-glob-scan",
      valid: [
        'new Bun.Glob("**/*.ts").match("src/index.ts");',
        'const pattern = new Bun.Glob("**/*.ts"); pattern.match("src/index.ts");',
        'import { Glob } from "bun"; new Glob("*.ts").match("a.ts");',
        'const Bun = { Glob: class { scan() {} } }; new Bun.Glob("*").scan();',
        "class Glob { scan() {} } new Glob().scan();",
        'import { Glob } from "other"; new Glob("*").scan();',
        "const reader = { scan: () => [] }; reader.scan();",
        'import { FileSystem } from "effect"; FileSystem.glob;',
        "const glob = glob; glob.scan();",
        "const first = second; const second = first; first.scan();",
      ],
      invalid: [
        withExpectedDiagnostics(
          'new Bun.Glob("**/*.ts").scan(".");',
          "Bun.Glob.scan reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'new Bun.Glob("**/*.ts").scanSync(".");',
          "Bun.Glob.scanSync reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'const pattern = new Bun.Glob("**/*.ts"); pattern.scan(".");',
          "Bun.Glob.scan reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'import { Glob } from "bun"; const pattern = new Glob("*.ts"); pattern.scanSync(".");',
          "Bun.Glob.scanSync reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'import { Glob as Matcher } from "bun"; new Matcher("*.ts").scan(".");',
          "Bun.Glob.scan reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'import * as BunModule from "bun"; new BunModule.Glob("*.ts").scan(".");',
          "Bun.Glob.scan reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'import BunDefault from "bun"; new BunDefault.Glob("*.ts").scan(".");',
          "Bun.Glob.scan reads the disk outside Effect's FileSystem service",
        ),
        withExpectedDiagnostics(
          'new Bun.Glob("*.ts")["scan"](".");',
          "Bun.Glob.scan reads the disk outside Effect's FileSystem service",
        ),
      ],
    },
  ]),
});
