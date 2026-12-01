import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const rejectsRetiredWordsInDeclaredNames = Task.make({
  name: "no-retired-words reports fingerprint, folder, settings, finding and problem in the names a file chooses",
  run: checkRuleOutput("rejectsRetiredWordsInDeclaredNames", [
    {
      rule: "no-retired-words",
      valid: [
        "const hash = 1;",
        "const violations = [];",
        "const directory = '.';",
        "const options = {};",
        "report.findings;",
        "const report = { settings: [] };",
        'import { findings } from "other";',
        'import { Settings as Configured } from "other";',
        "const problematic = 1;",
        "const digest = 1;",
        "const diagnostics = [];",
        "const { settings } = editor;",
        "const { settings = {} } = editor;",
        "class Panel implements Editor { settings = {}; getSettings() { return 1; } }",
        "class Panel extends Base { override getSettings() { return 1; } }",
        "type Settings = editor.Settings;",
        'type Settings = import("editor").Settings;',
      ],
      invalid: [
        withExpectedDiagnostics(
          "const fileFingerprints = [];",
          "`fileFingerprints` uses the retired word fingerprints",
        ),
        withExpectedDiagnostics(
          "const outputFolder = '.';",
          "`outputFolder` uses the retired word folder",
        ),
        withExpectedDiagnostics(
          "const settings = {};",
          "`settings` uses the retired word settings",
        ),
        withExpectedDiagnostics(
          "function check(findings: Array<string>) {}",
          "`findings` uses the retired word findings",
        ),
        withExpectedDiagnostics(
          "class ProblemReport {}",
          "`ProblemReport` uses the retired word problem",
        ),
        withExpectedDiagnostics(
          "interface Report { readonly findings: Array<string> }",
          "`findings` uses the retired word findings",
        ),
        withExpectedDiagnostics(
          "const MAX_FINDINGS = 3;",
          "`MAX_FINDINGS` uses the retired word findings",
        ),
        withExpectedDiagnostics(
          "const { settings: editorSettings } = editor;",
          "`editorSettings` uses the retired word settings",
        ),
        withExpectedDiagnostics(
          'import { join as folderJoin } from "node:path";',
          "`folderJoin` uses the retired word folder",
        ),
        withExpectedDiagnostics(
          "export interface Editor { getSettings(): number } class Panel implements Editor { getSettings() { return 1; } }",
          "`getSettings` uses the retired word settings",
        ),
        withExpectedDiagnostics(
          "interface Editor { readonly settings: object } class Panel implements Editor { settings = {}; folderName = ''; }",
          "`settings` uses the retired word settings",
          "`folderName` uses the retired word folder",
        ),
        withExpectedDiagnostics(
          "class Panel { getSettings() { return 1; } }",
          "`getSettings` uses the retired word settings",
        ),
        withExpectedDiagnostics(
          "type Settings = Record<string, string>;",
          "`Settings` uses the retired word settings",
        ),
      ],
    },
  ]),
});

export const rejectsRetiredWordsInFileNames = Task.make({
  name: "no-retired-words reports a retired word in the linted file's own name and leaves directories to the layout check",
  run: checkRuleOutput("rejectsRetiredWordsInFileNames", [
    {
      rule: "no-retired-words",
      valid: [
        { code: "export const HASH = 1;", filename: "src/lib/file-hashes.ts" },
        { code: "export const HASH = 1;", filename: "src/folders/report.ts" },
        { code: "export const HASH = 1;", filename: "src/lib/content-digest.ts" },
      ],
      invalid: [
        {
          code: "export const HASH = 1;",
          filename: "src/lib/settings.ts",
          errors: ["file name settings.ts uses the retired word settings"],
        },
        {
          code: "export const HASH = 1;",
          filename: "src/lib/folder-scan.ts",
          errors: ["file name folder-scan.ts uses the retired word folder"],
        },
      ],
    },
  ]),
});
