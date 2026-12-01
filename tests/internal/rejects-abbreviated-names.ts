import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const expandsAbbreviationsAcrossNamingStyles = Task.make({
  name: "no-abbreviations names the full word in camelCase, PascalCase and snake_case",
  run: checkRuleOutput("expandsAbbreviationsAcrossNamingStyles", [
    {
      rule: "no-abbreviations",
      valid: [
        "const message = 'hi';",
        "const userId = 1;",
        "const htmlUrl = 'a';",
        "const parseJsonHttp = (sqlText: string) => sqlText;",
        "const MAX_RETRIES = 3;",
        "const config = defineConfig({});",
        "const execution = 1;",
        "const exec = () => 1;",
        "const execOptions = {};",
        "class ExecFailed {}",
        "const strings = [''];",
      ],
      invalid: [
        withExpectedDiagnostics("const msg = 'hi';", "`msg` contains an abbreviation of message"),
        withExpectedDiagnostics(
          "const exprOptions = {};",
          "`exprOptions` contains an abbreviation of expression",
        ),
        withExpectedDiagnostics(
          "const MAX_LEN = 3;",
          "`MAX_LEN` contains an abbreviation of length",
        ),
        withExpectedDiagnostics(
          "const tmp_dir = '/tmp';",
          "`tmp_dir` contains abbreviations of temporary and directory",
        ),
        withExpectedDiagnostics(
          "const prevCwd = '.';",
          "`prevCwd` contains abbreviations of previous and working directory",
        ),
        withExpectedDiagnostics(
          "const confPath = '';",
          "`confPath` contains an abbreviation of config",
        ),
        withExpectedDiagnostics(
          "const CFG_FILE = '';",
          "`CFG_FILE` contains an abbreviation of config",
        ),
        withExpectedDiagnostics(
          "const outputDir = '';",
          "`outputDir` contains an abbreviation of directory",
        ),
        withExpectedDiagnostics(
          "const dirs = [];",
          "`dirs` contains an abbreviation of directories",
        ),
        withExpectedDiagnostics(
          "const fs = yield* FileSystem.FileSystem;",
          "`fs` contains an abbreviation of file system",
        ),
        withExpectedDiagnostics(
          "const call = (fn: () => void) => fn();",
          "`fn` contains an abbreviation of function",
        ),
        withExpectedDiagnostics(
          "const commandArgs = [];",
          "`commandArgs` contains an abbreviation of arguments",
        ),
      ],
    },
  ]),
});

export const checksOnlyDeclaredNames = Task.make({
  name: "no-abbreviations flags every name a file declares and none it only uses",
  run: checkRuleOutput("checksOnlyDeclaredNames", [
    {
      rule: "no-abbreviations",
      valid: [
        "process.env.HOME;",
        "child.stdout.pipe(sink);",
        "spawn('git', [], { cwd: root, env: environment });",
        "import { exec } from 'node:child_process';",
        "export { exec } from './run.ts';",
        "class Failed extends Error { override get msg() { return ''; } }",
        "const options = { opts: true, fn() {} };",
        "type Options = { [key: string]: number };",
      ],
      invalid: [
        withExpectedDiagnostics("function run(cb) {}", "`cb` contains an abbreviation of callback"),
        withExpectedDiagnostics(
          "const run = ({ cwd }, [first, ...rest]) => cwd;",
          "`cwd` contains an abbreviation of working directory",
        ),
        withExpectedDiagnostics(
          "for (const idx of indices) {}",
          "`idx` contains an abbreviation of index",
        ),
        withExpectedDiagnostics("try {} catch (err) {}", "`err` contains an abbreviation of error"),
        withExpectedDiagnostics(
          "type Opts = { readonly env: string; run(ctx: string): void };",
          "`Opts` contains an abbreviation of options",
          "`env` contains an abbreviation of environment",
          "`ctx` contains an abbreviation of context",
        ),
        withExpectedDiagnostics(
          "interface Req { readonly src: string }",
          "`Req` contains an abbreviation of request",
          "`src` contains an abbreviation of source",
        ),
        withExpectedDiagnostics(
          "class Store { #obj = 1; getVal() { return this.#obj; } }",
          "`obj` contains an abbreviation of object",
          "`getVal` contains an abbreviation of value",
        ),
        withExpectedDiagnostics(
          "class Store { accessor db = 1; }",
          "`db` contains an abbreviation of database",
        ),
        withExpectedDiagnostics(
          "import * as utils from './utils.ts';",
          "`utils` contains an abbreviation of utilities",
        ),
        withExpectedDiagnostics(
          "import { readFile as readStr } from 'node:fs';",
          "`readStr` contains an abbreviation of string",
        ),
        withExpectedDiagnostics(
          "const readConfig = () => 1; export { readConfig as readCfg };",
          "`readCfg` contains an abbreviation of config",
        ),
        withExpectedDiagnostics(
          "export { readFile as readStr } from 'node:fs';",
          "`readStr` contains an abbreviation of string",
        ),
        withExpectedDiagnostics(
          "export * as utils from './utilities.ts';",
          "`utils` contains an abbreviation of utilities",
        ),
        withExpectedDiagnostics(
          "const pick = <Val,>(value: Val) => value;",
          "`Val` contains an abbreviation of value",
        ),
        withExpectedDiagnostics("enum Kind { Btn }", "`Btn` contains an abbreviation of button"),
        withExpectedDiagnostics(
          "type Run = (cfg: string) => void;",
          "`cfg` contains an abbreviation of config",
        ),
      ],
    },
  ]),
});

export const namesTheFullWordOnce = Task.make({
  name: "no-abbreviations names the full word without repeating the abbreviated name",
  run: checkRuleOutput("namesTheFullWordOnce", [
    {
      rule: "no-abbreviations",
      valid: [],
      invalid: [
        withExpectedDiagnostics("const cnt = 0;", "`cnt` contains an abbreviation of count"),
        withExpectedDiagnostics(
          "const prevCwd = '.';",
          "`prevCwd` contains abbreviations of previous and working directory",
        ),
        withExpectedDiagnostics(
          "const exprOptions = {};",
          "`exprOptions` contains an abbreviation of expression",
        ),
        withExpectedDiagnostics("const args = [];", "`args` contains an abbreviation of arguments"),
      ],
    },
  ]),
});
