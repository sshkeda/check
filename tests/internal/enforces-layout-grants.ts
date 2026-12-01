import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { layoutOf } from "../shared/layout-project.ts";

export const checkEnforcesLayoutGrants = Task.make({
  name: "check applies exact directory, file, service, boundary and Bun patch grants",
  run: Effect.gen(function* () {
    const output = yield* layoutOf({
      "ungranted-directories": {
        paths: [
          ".local-packages/check.tgz",
          ".local-packages/provenance.json",
          ".github/workflows/ci.yml",
          ".claude/settings.json",
          "src/.cache/data.json",
          "src/cache/data.json",
          ".github/.private/value.json",
          ".github-other/value.json",
          "vendor/acme.json",
          "vendor/.private/value.json",
          "vendor-copy/value.json",
          ".gitignore",
        ],
      },
      "some-directories-granted": {
        paths: [
          ".local-packages/check.tgz",
          ".local-packages/provenance.json",
          ".github/workflows/ci.yml",
          ".claude/settings.json",
          "src/.cache/data.json",
          "src/cache/data.json",
          ".github/.private/value.json",
          ".github-other/value.json",
          "vendor/acme.json",
          "vendor/.private/value.json",
          "vendor-copy/value.json",
          ".gitignore",
        ],
        grants:
          '{".local-packages": {"permissions": ["isAnUnlistedDirectory"]}, ".github": {"permissions": ["isAnUnlistedDirectory"]}, ".claude": {"permissions": ["isAnUnlistedDirectory"]}, "vendor": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "all-directories-granted": {
        paths: [
          ".local-packages/check.tgz",
          ".local-packages/provenance.json",
          ".github/workflows/ci.yml",
          ".claude/settings.json",
          "src/.cache/data.json",
          "src/cache/data.json",
          ".github/.private/value.json",
          ".github-other/value.json",
          "vendor/acme.json",
          "vendor/.private/value.json",
          "vendor-copy/value.json",
          ".gitignore",
        ],
        grants:
          '{".local-packages": {"permissions": ["isAnUnlistedDirectory"]}, ".github": {"permissions": ["isAnUnlistedDirectory"]}, ".claude": {"permissions": ["isAnUnlistedDirectory"]}, ".github-other": {"permissions": ["isAnUnlistedDirectory"]}, "vendor": {"permissions": ["isAnUnlistedDirectory"]}, "vendor-copy": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "directory-grant-only": {
        paths: [".github/PULL_REQUEST_TEMPLATE.md", ".github/actions/run.ts"],
        grants: '{".github": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "directory-and-document-grants": {
        paths: [".github/PULL_REQUEST_TEMPLATE.md", ".github/actions/run.ts"],
        grants:
          '{".github": {"permissions": ["isAnUnlistedDirectory"]}, ".github/PULL_REQUEST_TEMPLATE.md": {"permissions": ["hasAnUnlistedFileType"]}}',
      },
      "directory-with-file-permission": {
        paths: [".github/actions/run.ts"],
        grants: '{".github": {"permissions": ["isAnUnlistedDirectory", "writesToTheTerminal"]}}',
      },
      "directory-with-service-grant": {
        paths: [".github/actions/run.ts"],
        grants:
          '{".github": {"permissions": ["isAnUnlistedDirectory"], "declaresServices": ["Store"]}}',
      },
      "directory-grants-on-files": {
        paths: ["src/index.ts", ".env"],
        grants:
          '{"src": {"permissions": ["isAnUnlistedDirectory"]}, "src/index.ts": {"permissions": ["isAnUnlistedDirectory"]}, ".env": {"permissions": ["isAnUnlistedDirectory"]}, ".missing": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "standard-directories": {
        paths: [
          "src/index.ts",
          "src/auth/login.ts",
          "src/auth/internal/token.ts",
          "scripts/ci.ts",
          "scripts/tests/fixtures/sample.json",
          "docs/guide.md",
          "docs/runbooks/deploy.md",
        ],
      },
      "nested-directory-grant": {
        paths: ["vendor/library/data.json"],
        grants: '{"vendor/library": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "ungranted-package-parent": {
        paths: [],
        files: {
          "packages/app/package.json": {
            name: "nested",
          },
          "packages/library/package.json": {
            name: "nested",
          },
        },
      },
      "granted-package-parent": {
        paths: [],
        grants: '{"packages": {"permissions": ["isAnUnlistedDirectory"]}}',
        files: {
          "packages/app/package.json": {
            name: "nested",
          },
          "packages/library/package.json": {
            name: "nested",
          },
        },
      },
      "runnable-scripts": {
        paths: ["scripts/ci.ts", "scripts/publish.ts", "scripts/shared/utils.ts", "tests/ci.ts"],
      },
      "permissions-for-missing-files": {
        paths: ["scripts/ci.ts"],
        grants:
          '{"README.md": {"permissions": ["hasAnUnlistedFileType"]}, "docs/gone.md": {"permissions": ["hasAnUnlistedFileType"]}, "gone.md": {"permissions": ["hasAnUnlistedFileType"]}, "scripts/bench.ts": {"declaresServices": ["Store"]}, "src/gone.ts": {"declaresServices": ["Store"]}}',
      },
      "repeated-source-boundary": {
        paths: ["src/web/index.ts", "src/cli/index.ts", "scripts/ci.ts"],
        grants:
          '{"src": {"cannotImport": ["scripts"]}, "src/web": {"cannotImport": ["scripts/ci.ts", "src/cli"]}}',
      },
      "documents-granted": {
        paths: [
          "README.md",
          "docs/code-review.md",
          "docs/reviews/naming.md",
          "notes.md",
          "packages/app/README.md",
        ],
        grants:
          '{"notes.md": {"permissions": ["hasAnUnlistedFileType"]}, "packages/app/README.md": {"permissions": ["hasAnUnlistedFileType"]}, "packages": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "redundant-markdown-grants": {
        paths: ["README.md", "docs/code-review.md", "docs/reviews/naming.md"],
        grants:
          '{"README.md": {"permissions": ["hasAnUnlistedFileType"]}, "docs/code-review.md": {"permissions": ["hasAnUnlistedFileType"]}, "docs/reviews/naming.md": {"permissions": ["hasAnUnlistedFileType"]}}',
      },
      "ungranted-documents": {
        paths: [
          "code-review.md",
          "permissions.md",
          "notes.markdown",
          "src/guide.md",
          "docs/notes.markdown",
        ],
        grants: '{"code-review.md": {"permissions": ["hasAnUnlistedFileType"]}}',
      },
      "patches-without-grants": {
        paths: [".patches/effect@4.0.5.patch", "patches/is-number.patch", "README.md"],
        files: {
          "package.json": {
            name: "patches-without-grants",
            patchedDependencies: {
              "effect@4.0.5": ".patches/effect@4.0.5.patch",
              "is-number": "./patches/is-number.patch",
            },
          },
        },
        grants:
          '{"README.md": {"permissions": ["hasAnUnlistedFileType"]}, ".patches/effect@4.0.5.patch": {"declaresServices": ["Store"]}}',
      },
      "granted-patch-names": {
        paths: [
          ".patches/effect@4.0.5.patch",
          ".patches/@effect%2Fplatform-node-shared@4.0.5.patch",
          "patches/is-number.patch",
        ],
        files: {
          "package.json": {
            name: "granted-patch-names",
            patchedDependencies: {
              "effect@4.0.5": ".patches/effect@4.0.5.patch",
              "@effect/platform-node-shared@4.0.5":
                "./.patches/@effect%2Fplatform-node-shared@4.0.5.patch",
              "is-number": "patches/is-number.patch",
            },
          },
        },
        grants:
          '{".patches/effect@4.0.5.patch": {"permissions": ["patchesADependency"]}, ".patches/@effect%2Fplatform-node-shared@4.0.5.patch": {"permissions": ["patchesADependency"]}, "patches/is-number.patch": {"permissions": ["patchesADependency"]}}',
      },
      "no-patches": {
        paths: ["README.md"],
        files: {
          "package.json": {
            name: "unpatched",
          },
        },
        grants: '{"README.md": {"permissions": ["hasAnUnlistedFileType"]}}',
      },
      "unlisted-patch-grants": {
        paths: [".patches/effect@4.0.5.patch", ".patches/effect@4.0.4.patch", "src/index.ts"],
        files: {
          "package.json": {
            name: "unlisted-patch-grants",
            patchedDependencies: {
              "effect@4.0.5": ".patches/effect@4.0.5.patch",
            },
          },
        },
        grants:
          '{".patches/effect@4.0.5.patch": {"permissions": ["patchesADependency"]}, ".patches/effect@4.0.4.patch": {"permissions": ["patchesADependency"]}, "src/index.ts": {"permissions": ["patchesADependency"]}}',
      },
      "patch-grant-without-patches": {
        paths: [".patches/effect@4.0.5.patch"],
        files: {
          "package.json": {
            name: "patch-grant-without-patches",
          },
        },
        grants: '{".patches/effect@4.0.5.patch": {"permissions": ["patchesADependency"]}}',
      },
      "wrong-patch-manifest-shape": {
        paths: [],
        files: {
          "package.json": {
            name: "wrong-patch-manifest-shape",
            patchedDependencies: [".patches/effect@4.0.5.patch"],
          },
        },
      },
      "forbidden-patches-without-grants": {
        paths: [".patches/layout.patch"],
        files: {
          "package.json": {
            name: "forbidden-patches-without-grants",
            patchedDependencies: {
              "@sshkeda/check": ".patches/layout.patch",
              "@sshkeda/check@0.34.1": ".patches/layout.patch",
              "@sshkeda/check@^0.34.0": ".patches/layout.patch",
              "@sshkeda/check@1.0.0-canary.1": ".patches/layout.patch",
              "@sshkeda/check@*": ".patches/layout.patch",
              "@sshkeda/check@latest": ".patches/layout.patch",
              "@sshkeda/task": ".patches/layout.patch",
              "@sshkeda/task@0.34.1": ".patches/layout.patch",
              "@sshkeda/task@^0.34.0": ".patches/layout.patch",
              "@sshkeda/task@1.0.0-canary.1": ".patches/layout.patch",
              "@sshkeda/task@*": ".patches/layout.patch",
              "@sshkeda/task@latest": ".patches/layout.patch",
            },
          },
        },
        grants: '{".patches": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "forbidden-patches-with-grants": {
        paths: [".patches/layout.patch"],
        files: {
          "package.json": {
            name: "forbidden-patches-with-grants",
            patchedDependencies: {
              "@sshkeda/check": ".patches/layout.patch",
              "@sshkeda/check@0.34.1": ".patches/layout.patch",
              "@sshkeda/check@^0.34.0": ".patches/layout.patch",
              "@sshkeda/check@1.0.0-canary.1": ".patches/layout.patch",
              "@sshkeda/check@*": ".patches/layout.patch",
              "@sshkeda/check@latest": ".patches/layout.patch",
              "@sshkeda/task": ".patches/layout.patch",
              "@sshkeda/task@0.34.1": ".patches/layout.patch",
              "@sshkeda/task@^0.34.0": ".patches/layout.patch",
              "@sshkeda/task@1.0.0-canary.1": ".patches/layout.patch",
              "@sshkeda/task@*": ".patches/layout.patch",
              "@sshkeda/task@latest": ".patches/layout.patch",
            },
          },
        },
        grants: '{".patches/layout.patch": {"permissions": ["patchesADependency"]}}',
      },
      "similar-package-patches-without-grants": {
        paths: [".patches/layout.patch"],
        files: {
          "package.json": {
            name: "similar-package-patches-without-grants",
            patchedDependencies: {
              "@sshkeda/check-extra": ".patches/layout.patch",
              "@sshkeda/task-extra@1.0.0": ".patches/layout.patch",
              "@other/check": ".patches/layout.patch",
              check: ".patches/layout.patch",
            },
          },
        },
        grants: '{".patches": {"permissions": ["isAnUnlistedDirectory"]}}',
      },
      "similar-package-patches-with-grants": {
        paths: [".patches/layout.patch"],
        files: {
          "package.json": {
            name: "similar-package-patches-with-grants",
            patchedDependencies: {
              "@sshkeda/check-extra": ".patches/layout.patch",
              "@sshkeda/task-extra@1.0.0": ".patches/layout.patch",
              "@other/check": ".patches/layout.patch",
              check: ".patches/layout.patch",
            },
          },
        },
        grants: '{".patches/layout.patch": {"permissions": ["patchesADependency"]}}',
      },
      "plain-patch-key": {
        paths: ["patches/is-odd@3.0.1.patch"],
        files: {
          "package.json": {
            name: "plain-patch-key",
            patchedDependencies: {
              "is-odd@3.0.1": "patches/is-odd@3.0.1.patch",
            },
          },
        },
        grants: '{"patches/is-odd@3.0.1.patch": {"permissions": ["patchesADependency"]}}',
      },
      "scoped-patch-key": {
        paths: ["patches/@sindresorhus%2Fis@7.0.0.patch"],
        files: {
          "package.json": {
            name: "scoped-patch-key",
            patchedDependencies: {
              "@sindresorhus/is@7.0.0": "patches/@sindresorhus%2Fis@7.0.0.patch",
            },
          },
        },
        grants:
          '{"patches/@sindresorhus%2Fis@7.0.0.patch": {"permissions": ["patchesADependency"]}}',
      },
      "url-patch-key": {
        paths: ["patches/pkg@https%3A%2F%2Fregistry.example.com%2Fpkg.tgz#sha.patch"],
        files: {
          "package.json": {
            name: "url-patch-key",
            patchedDependencies: {
              "pkg@https://user:token@registry.example.com/pkg.tgz?signature=x#sha":
                "patches/pkg@https%3A%2F%2Fregistry.example.com%2Fpkg.tgz#sha.patch",
            },
          },
        },
        grants:
          '{"patches/pkg@https%3A%2F%2Fregistry.example.com%2Fpkg.tgz#sha.patch": {"permissions": ["patchesADependency"]}}',
      },
      "github-patch-key": {
        paths: ["patches/pkg@github%3Auser%2Frepo#a1b2.patch"],
        files: {
          "package.json": {
            name: "github-patch-key",
            patchedDependencies: {
              "pkg@github:user/repo#a1b2": "patches/pkg@github%3Auser%2Frepo#a1b2.patch",
            },
          },
        },
        grants:
          '{"patches/pkg@github%3Auser%2Frepo#a1b2.patch": {"permissions": ["patchesADependency"]}}',
      },
      "root-file-grant": {
        files: {
          "notes.md": "# Notes\n",
          "src/notes.md": "# Notes\n",
        },
        grants: '{ "notes.md": { permissions: ["hasAnUnlistedFileType"] } }',
      },
      "service-on-yaml": {
        files: {
          ".github/workflows/build.yml": "name: build\n",
          "src/index.ts":
            'import { Context } from "effect";\nexport class Store extends Context.Service<Store>()("Store") {}\n',
        },
        grants:
          '{\n  ".github": { permissions: ["isAnUnlistedDirectory"] },\n  ".github/workflows/build.yml": { permissions: ["hasAnUnlistedFileType"], declaresServices: ["Store"] },\n  "src/index.ts": { declaresServices: ["Store"] },\n}',
      },
      "service-on-typescript": {
        files: {
          ".github/workflows/build.yml": "name: build\n",
          "src/index.ts":
            'import { Context } from "effect";\nexport class Store extends Context.Service<Store>()("Store") {}\n',
        },
        grants:
          '{\n  ".github": { permissions: ["isAnUnlistedDirectory"] },\n  ".github/workflows/build.yml": { permissions: ["hasAnUnlistedFileType"] },\n  "src/index.ts": { declaresServices: ["Store"] },\n}',
      },
      "no-configured-patch-grants": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"effect@4.1.0":"patches/effect@4.1.0.patch","@effect/sql-sqlite-bun@4.1.0":"patches/@effect%2Fsql-sqlite-bun@4.1.0.patch"}}',
          "patches/effect@4.1.0.patch": "",
          "patches/@effect%2Fsql-sqlite-bun@4.1.0.patch": "",
        },
      },
      "configured-patch-grants": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"effect@4.1.0":"patches/effect@4.1.0.patch","@effect/sql-sqlite-bun@4.1.0":"patches/@effect%2Fsql-sqlite-bun@4.1.0.patch"}}',
          "patches/effect@4.1.0.patch": "",
          "patches/@effect%2Fsql-sqlite-bun@4.1.0.patch": "",
        },
        grants:
          '{\n  "patches/effect@4.1.0.patch": { permissions: ["patchesADependency"] },\n  "patches/@effect%2Fsql-sqlite-bun@4.1.0.patch": { permissions: ["patchesADependency"] },\n}',
      },
      "patch-permission-on-a-directory": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"effect@4.1.0":"patches/effect@4.1.0.patch","@effect/sql-sqlite-bun@4.1.0":"patches/@effect%2Fsql-sqlite-bun@4.1.0.patch"}}',
          "patches/effect@4.1.0.patch": "",
          "patches/@effect%2Fsql-sqlite-bun@4.1.0.patch": "",
        },
        grants: '{ patches: { permissions: ["patchesADependency"] } }',
      },
      "arbitrary-patch-name": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"effect@4.1.0":"patches/NOT_A_BUN_FILENAME.patch"}}',
          "patches/NOT_A_BUN_FILENAME.patch": "",
        },
        grants: '{ "patches/NOT_A_BUN_FILENAME.patch": { permissions: ["patchesADependency"] } }',
      },
      "wrong-patch-version": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"effect@4.1.0":"patches/effect@4.0.5.patch"}}',
          "patches/effect@4.0.5.patch": "",
        },
        grants: '{ "patches/effect@4.0.5.patch": { permissions: ["patchesADependency"] } }',
      },
      "wrong-scope-encoding": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"@effect/sql-sqlite-bun@4.1.0":"patches/@effect@sql-sqlite-bun@4.1.0.patch"}}',
          "patches/@effect@sql-sqlite-bun@4.1.0.patch": "",
        },
        grants:
          '{ "patches/@effect@sql-sqlite-bun@4.1.0.patch": { permissions: ["patchesADependency"] } }',
      },
      "different-patch-package": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"@effect/sql-sqlite-bun@4.1.0":"patches/effect@4.1.0.patch"}}',
          "patches/effect@4.1.0.patch": "",
        },
        grants: '{ "patches/effect@4.1.0.patch": { permissions: ["patchesADependency"] } }',
      },
      "shared-forbidden-patch-file": {
        files: {
          "package.json":
            '{"name":"patched","patchedDependencies":{"@sshkeda/check@0.34.1":".patches/layout.patch","@sshkeda/task":".patches/layout.patch"}}',
          ".patches/layout.patch": "",
        },
        grants:
          '{ ".patches": { permissions: ["isAnUnlistedDirectory"] }, ".patches/layout.patch": { permissions: ["patchesADependency"] } }',
      },
      "missing-boundary-paths": {
        files: {
          "src/index.ts": "export const MAIN = 1;\n",
          "src/lib/store/index.ts": "export const SQL = 1;\n",
          "scripts/ci.ts": 'import { build } from "./shared/build.ts";\n\nexport default build;\n',
          "scripts/shared/helper.ts": "export const HELPER = 1;\n",
        },
        grants:
          '{\n  src: { cannotImport: ["src/gone", "lib/gone.ts"] },\n  "src/index.ts": { cannotImport: ["src/lib/store/index.ts"] },\n  "src/lib/store": { permissions: ["usesSqlDatabases"] },\n  "src/lib/worker": { cannotImport: ["src/lib/store"] },\n}',
      },
      "tool-owned-dotfiles": {
        files: {
          ".vscode/settings.json": "{}\n",
          ".claude/settings.json": "{}\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
        grants:
          '{ ".vscode": { permissions: ["isAnUnlistedDirectory"] }, ".claude": { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "ungranted-tool-directories": {
        files: {
          ".github/ISSUE_TEMPLATE/CI.yml": "name: ci\n",
          ".claude/settings.json": "{}\n",
          ".local-packages/check.tgz": "archive fixture\n",
          "vendor/acme.json": "{}\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
      },
      "granted-tool-directories": {
        files: {
          ".github/ISSUE_TEMPLATE/CI.yml": "name: ci\n",
          ".claude/settings.json": "{}\n",
          ".local-packages/check.tgz": "archive fixture\n",
          "vendor/acme.json": "{}\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
        grants:
          '{ ".github": { permissions: ["isAnUnlistedDirectory"] }, ".claude": { permissions: ["isAnUnlistedDirectory"] }, ".local-packages": { permissions: ["isAnUnlistedDirectory"] }, vendor: { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "ungranted-dot-directory": {
        files: {
          "src/index.ts": "export const MAIN = 1;\n",
          ".local-packages/.library/package.json": '{ "name": "library" }\n',
          ".local-packages/.library/index.ts": "export const LIBRARY = 1;\n",
        },
      },
      "granted-dot-directory": {
        files: {
          "src/index.ts": "export const MAIN = 1;\n",
          ".local-packages/.library/package.json": '{ "name": "library" }\n',
          ".local-packages/.library/index.ts": "export const LIBRARY = 1;\n",
        },
        grants: '{ ".local-packages": { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "ungranted-vendor-directory": {
        files: {
          "src/index.ts": "export const MAIN = 1;\n",
          "vendor/.library/package.json": '{ "name": "library" }\n',
          "vendor/.library/index.ts": "export const LIBRARY = 1;\n",
        },
      },
      "granted-vendor-directory": {
        files: {
          "src/index.ts": "export const MAIN = 1;\n",
          "vendor/.library/package.json": '{ "name": "library" }\n',
          "vendor/.library/index.ts": "export const LIBRARY = 1;\n",
        },
        grants: '{ "vendor": { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "granted-workflow-directory": {
        files: {
          ".github/workflows/publish.yml": "name: publish\non: push\njobs: {}\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
        grants:
          '{ ".github": { permissions: ["isAnUnlistedDirectory"] }, ".github/workflows/publish.yml": { permissions: ["hasAnUnlistedFileType"] } }',
      },
      "ungranted-module-shaped-tool-directory": {
        files: {
          "vendor/acme/lib/internal/index.ts": "export const ACME = 1;\n",
          "vendor/acme/lib/internal/parse/read-acme.ts": "export const READ = 1;\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
      },
      "granted-module-shaped-tool-directory": {
        files: {
          "vendor/acme/lib/internal/index.ts": "export const ACME = 1;\n",
          "vendor/acme/lib/internal/parse/read-acme.ts": "export const READ = 1;\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
        grants: '{ vendor: { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "ungranted-workflow-directory": {
        files: {
          ".github/workflows/publish.yml": "name: publish\non: push\njobs: {}\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
        grants: '{ ".github/workflows/publish.yml": { permissions: ["hasAnUnlistedFileType"] } }',
      },
      "grant-elsewhere": {
        files: {
          ".github/workflows/publish.yml": "name: publish\non: push\njobs: {}\n",
          "src/index.ts": "export const MAIN = 1;\n",
          "src/shared/load-fixtures.ts": "export const FIXTURES = 1;\n",
          "src/shared/fixtures/data/a.json": "{}\n",
        },
        grants:
          '{ ".github": { permissions: ["isAnUnlistedDirectory"] }, ".github/workflows/publish.yml": { permissions: ["hasAnUnlistedFileType"] }, "src/shared/fixtures": { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "granted-standard-directory": {
        files: {
          "src/lib/a/index.ts": "export const A = 1;\n",
        },
        grants: '{ src: { permissions: ["isAnUnlistedDirectory"] } }',
      },
      "ignored-dot-directory": {
        files: {
          ".gitignore": "node_modules\n.cache/\n",
          ".cache/result.json": "{}\n",
          ".tool.md/config.json": "{}\n",
          "src/index.ts": "export const MAIN = 1;\n",
        },
        grants: '{ ".tool.md": { permissions: ["isAnUnlistedDirectory"] } }',
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        layout: "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [layout] cases/all-directories-granted/src/.cache: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/.cache/",
        "error: [layout] cases/all-directories-granted/src/cache: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/cache/",
        "error: [layout] cases/arbitrary-patch-name/patches/NOT_A_BUN_FILENAME.patch: NotKebabCase: NOT_A_BUN_FILENAME.patch is not kebab-case",
        "error: [layout] cases/different-patch-package/patches/effect@4.1.0.patch: NotKebabCase: effect@4.1.0.patch is not kebab-case",
        "error: [layout] cases/directory-and-document-grants/.github/PULL_REQUEST_TEMPLATE.md: NotKebabCase: PULL_REQUEST_TEMPLATE.md is not kebab-case",
        "error: [layout] cases/directory-grant-only/.github/PULL_REQUEST_TEMPLATE.md: NotKebabCase: PULL_REQUEST_TEMPLATE.md is not kebab-case",
        "error: [layout] cases/directory-grant-only/.github/PULL_REQUEST_TEMPLATE.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] cases/directory-grants-on-files/oxlint.config.ts: DirectoryGrantOnFile: src/index.ts is granted isAnUnlistedDirectory, but is a file",
        "error: [layout] cases/directory-grants-on-files/oxlint.config.ts: DirectoryGrantOnFile: .env is granted isAnUnlistedDirectory, but is a file",
        "error: [layout] cases/directory-grants-on-files/oxlint.config.ts: GrantedPathMissing: .missing is listed but is not a repository file or directory",
        "error: [layout] cases/directory-with-file-permission/oxlint.config.ts: DirectoryGrantedPermissions: .github is a directory but is granted file permissions or services",
        "error: [layout] cases/directory-with-service-grant/oxlint.config.ts: DirectoryGrantedPermissions: .github is a directory but is granted file permissions or services",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@0.34.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@^0.34.0 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@1.0.0-canary.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@* with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@latest with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@0.34.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@^0.34.0 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@1.0.0-canary.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@* with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-with-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@latest with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@0.34.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@^0.34.0 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@1.0.0-canary.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@* with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/check@latest with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@0.34.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@^0.34.0 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@1.0.0-canary.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@* with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/forbidden-patches-without-grants/package.json: CheckOrTaskPatched: patches @sshkeda/task@latest with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/grant-elsewhere/src/shared/fixtures: DirectoryHoldsOnlyADirectory: holds only the directory data/",
        "error: [layout] cases/granted-dot-directory/.local-packages/.library/index.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] cases/granted-standard-directory/src: DirectoryHoldsOnlyADirectory: holds only the directory lib/",
        "error: [layout] cases/granted-tool-directories/.github/ISSUE_TEMPLATE/CI.yml: NotKebabCase: CI.yml is not kebab-case",
        "error: [layout] cases/granted-vendor-directory/vendor/.library/index.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] cases/missing-boundary-paths/oxlint.config.ts: CannotImportTargetMissing: src/gone is in cannotImport of src but is not a repository file or directory",
        "error: [layout] cases/missing-boundary-paths/oxlint.config.ts: CannotImportTargetMissing: lib/gone.ts is in cannotImport of src but is not a repository file or directory",
        "error: [layout] cases/missing-boundary-paths/oxlint.config.ts: DirectoryGrantedPermissions: src/lib/store is a directory but is granted file permissions or services",
        "error: [layout] cases/missing-boundary-paths/oxlint.config.ts: GrantedPathMissing: src/lib/worker is listed but is not a repository file or directory",
        "error: [layout] cases/nested-directory-grant/vendor: DirectoryHoldsOnlyADirectory: holds only the directory library/",
        "error: [layout] cases/nested-directory-grant/vendor: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/no-configured-patch-grants/patches/@effect%2Fsql-sqlite-bun@4.1.0.patch: NotKebabCase: @effect%2Fsql-sqlite-bun@4.1.0.patch is not kebab-case",
        "error: [layout] cases/no-configured-patch-grants/patches/effect@4.1.0.patch: NotKebabCase: effect@4.1.0.patch is not kebab-case",
        "error: [layout] cases/no-configured-patch-grants/patches: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/no-configured-patch-grants/package.json: PatchNotGranted: patches effect@4.1.0 with patches/effect@4.1.0.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/no-configured-patch-grants/package.json: PatchNotGranted: patches @effect/sql-sqlite-bun@4.1.0 with patches/@effect%2Fsql-sqlite-bun@4.1.0.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/no-patches/oxlint.config.ts: RedundantGrant: README.md is granted hasAnUnlistedFileType, but the root README.md needs no grant",
        "error: [layout] cases/patch-grant-without-patches/.patches/effect@4.0.5.patch: NotKebabCase: effect@4.0.5.patch is not kebab-case",
        "error: [layout] cases/patch-grant-without-patches/oxlint.config.ts: UnlistedPatchGranted: .patches/effect@4.0.5.patch is granted patchesADependency, but package.json doesn't list it in patchedDependencies",
        "error: [layout] cases/patch-permission-on-a-directory/patches/@effect%2Fsql-sqlite-bun@4.1.0.patch: NotKebabCase: @effect%2Fsql-sqlite-bun@4.1.0.patch is not kebab-case",
        "error: [layout] cases/patch-permission-on-a-directory/patches/effect@4.1.0.patch: NotKebabCase: effect@4.1.0.patch is not kebab-case",
        "error: [layout] cases/patch-permission-on-a-directory/patches: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/patch-permission-on-a-directory/oxlint.config.ts: DirectoryGrantedPermissions: patches is a directory but is granted file permissions or services",
        "error: [layout] cases/patch-permission-on-a-directory/package.json: PatchNotGranted: patches effect@4.1.0 with patches/effect@4.1.0.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/patch-permission-on-a-directory/package.json: PatchNotGranted: patches @effect/sql-sqlite-bun@4.1.0 with patches/@effect%2Fsql-sqlite-bun@4.1.0.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/patch-permission-on-a-directory/oxlint.config.ts: UnlistedPatchGranted: patches is granted patchesADependency, but package.json doesn't list it in patchedDependencies",
        "error: [layout] cases/patches-without-grants/.patches/effect@4.0.5.patch: NotKebabCase: effect@4.0.5.patch is not kebab-case",
        "error: [layout] cases/patches-without-grants/.patches: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/patches-without-grants/patches: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/patches-without-grants/oxlint.config.ts: RedundantGrant: README.md is granted hasAnUnlistedFileType, but the root README.md needs no grant",
        "error: [layout] cases/patches-without-grants/oxlint.config.ts: ServiceGrantOnUnlintedFile: .patches/effect@4.0.5.patch is granted declaresServices, but oxlint does not lint it, so it cannot declare a service",
        "error: [layout] cases/patches-without-grants/package.json: PatchNotGranted: patches effect@4.0.5 with .patches/effect@4.0.5.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/patches-without-grants/package.json: PatchNotGranted: patches is-number with patches/is-number.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/permissions-for-missing-files/oxlint.config.ts: GrantedPathMissing: README.md is listed but is not a repository file or directory",
        "error: [layout] cases/permissions-for-missing-files/oxlint.config.ts: GrantedPathMissing: docs/gone.md is listed but is not a repository file or directory",
        "error: [layout] cases/permissions-for-missing-files/oxlint.config.ts: GrantedPathMissing: gone.md is listed but is not a repository file or directory",
        "error: [layout] cases/permissions-for-missing-files/oxlint.config.ts: GrantedPathMissing: scripts/bench.ts is listed but is not a repository file or directory",
        "error: [layout] cases/permissions-for-missing-files/oxlint.config.ts: GrantedPathMissing: src/gone.ts is listed but is not a repository file or directory",
        "error: [layout] cases/redundant-markdown-grants/oxlint.config.ts: RedundantGrant: README.md is granted hasAnUnlistedFileType, but the root README.md needs no grant",
        "error: [layout] cases/redundant-markdown-grants/oxlint.config.ts: RedundantGrant: docs/code-review.md is granted hasAnUnlistedFileType, but Markdown in docs/ needs no grant",
        "error: [layout] cases/redundant-markdown-grants/oxlint.config.ts: RedundantGrant: docs/reviews/naming.md is granted hasAnUnlistedFileType, but Markdown in docs/ needs no grant",
        "error: [layout] cases/repeated-source-boundary/src/cli: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/cli/",
        "error: [layout] cases/repeated-source-boundary/src/web: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/web/",
        'error: [layout] cases/repeated-source-boundary/oxlint.config.ts: RedundantGrant: src is granted cannotImport: ["scripts"], but files in src/ cannot import scripts/',
        'error: [layout] cases/repeated-source-boundary/oxlint.config.ts: RedundantGrant: src/web is granted cannotImport: ["scripts/ci.ts"], but files in src/ cannot import scripts/',
        "error: [layout] cases/root-file-grant/src/notes.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] cases/runnable-scripts/tests/ci.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] cases/service-on-yaml/oxlint.config.ts: ServiceGrantOnUnlintedFile: .github/workflows/build.yml is granted declaresServices, but oxlint does not lint it, so it cannot declare a service",
        "error: [layout] cases/shared-forbidden-patch-file/package.json: CheckOrTaskPatched: patches @sshkeda/check@0.34.1 with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/shared-forbidden-patch-file/package.json: CheckOrTaskPatched: patches @sshkeda/task with .patches/layout.patch; patches to @sshkeda/check or @sshkeda/task are forbidden even when granted",
        "error: [layout] cases/similar-package-patches-without-grants/package.json: PatchNotGranted: patches @sshkeda/check-extra with .patches/layout.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/similar-package-patches-without-grants/package.json: PatchNotGranted: patches @sshkeda/task-extra@1.0.0 with .patches/layout.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/similar-package-patches-without-grants/package.json: PatchNotGranted: patches @other/check with .patches/layout.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/similar-package-patches-without-grants/package.json: PatchNotGranted: patches check with .patches/layout.patch, which oxlint.config.ts doesn't grant patchesADependency",
        "error: [layout] cases/some-directories-granted/src/.cache: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/.cache/",
        "error: [layout] cases/some-directories-granted/src/cache: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/cache/",
        "error: [layout] cases/some-directories-granted/.github-other: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/some-directories-granted/vendor-copy: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/standard-directories/src/auth/login.ts: SourceOutsideInternalOrShared: is a non-index source file outside internal/ or shared/",
        "error: [layout] cases/standard-directories/scripts/tests: DirectoryOutsideModuleLayout: is a directory in the module scripts/ other than internal/, shared/ or lib/. Move it to scripts/lib/tests/",
        "error: [layout] cases/standard-directories/src/auth: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/auth/",
        "error: [layout] cases/standard-directories/scripts/tests: DirectoryHoldsOnlyADirectory: holds only the directory fixtures/",
        "error: [layout] cases/ungranted-directories/src/.cache: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/.cache/",
        "error: [layout] cases/ungranted-directories/src/cache: DirectoryOutsideModuleLayout: is a directory in the module src/ other than internal/, shared/ or lib/. Move it to src/lib/cache/",
        "error: [layout] cases/ungranted-directories/.claude: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-directories/.github-other: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-directories/.github: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-directories/.local-packages: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-directories/vendor-copy: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-directories/vendor: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-documents/notes.markdown: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-documents/permissions.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-documents/src/guide.md: UngrantedDocument: is a document that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-dot-directory/.local-packages: DirectoryHoldsOnlyADirectory: holds only the directory .library/",
        "error: [layout] cases/ungranted-dot-directory/.local-packages: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-dot-directory/.local-packages/.library/index.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor/acme/lib: LibraryDirectory: is a lib/ directory that is not directly in a module",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor/acme/lib/internal: DirectoryInInternalOrShared: holds the directory vendor/acme/lib/internal/parse/",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor/acme/lib/internal/index.ts: IndexInInternalOrShared: is an index file directly in internal/",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor: DirectoryHoldsOnlyADirectory: holds only the directory acme/",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor/acme: DirectoryHoldsOnlyADirectory: holds only the directory lib/",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor/acme/lib: DirectoryHoldsOnlyADirectory: holds only the directory internal/",
        "error: [layout] cases/ungranted-module-shaped-tool-directory/vendor: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-package-parent/packages: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-tool-directories/.github/ISSUE_TEMPLATE/CI.yml: NotKebabCase: ISSUE_TEMPLATE is not kebab-case",
        "error: [layout] cases/ungranted-tool-directories/.github: DirectoryHoldsOnlyADirectory: holds only the directory ISSUE_TEMPLATE/",
        "error: [layout] cases/ungranted-tool-directories/.claude: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-tool-directories/.github: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-tool-directories/.local-packages: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-tool-directories/vendor: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-vendor-directory/vendor: DirectoryHoldsOnlyADirectory: holds only the directory .library/",
        "error: [layout] cases/ungranted-vendor-directory/vendor: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/ungranted-vendor-directory/vendor/.library/index.ts: MisplacedAtPackageRoot: is code at the package root",
        "error: [layout] cases/ungranted-workflow-directory/.github: DirectoryHoldsOnlyADirectory: holds only the directory workflows/",
        "error: [layout] cases/ungranted-workflow-directory/.github: UngrantedDirectory: is a directory outside the default layout that oxlint.config.ts does not allow",
        "error: [layout] cases/unlisted-patch-grants/.patches/effect@4.0.4.patch: NotKebabCase: effect@4.0.4.patch is not kebab-case",
        "error: [layout] cases/unlisted-patch-grants/oxlint.config.ts: UnlistedPatchGranted: .patches/effect@4.0.4.patch is granted patchesADependency, but package.json doesn't list it in patchedDependencies",
        "error: [layout] cases/unlisted-patch-grants/oxlint.config.ts: UnlistedPatchGranted: src/index.ts is granted patchesADependency, but package.json doesn't list it in patchedDependencies",
        "error: [layout] cases/wrong-patch-manifest-shape/package.json: PatchedDependenciesMalformed: has a patchedDependencies field that isn't an object of patch paths: Expected object",
        "error: [layout] cases/wrong-patch-version/patches/effect@4.0.5.patch: NotKebabCase: effect@4.0.5.patch is not kebab-case",
        "error: [layout] cases/wrong-scope-encoding/patches/@effect@sql-sqlite-bun@4.1.0.patch: NotKebabCase: @effect@sql-sqlite-bun@4.1.0.patch is not kebab-case",
      ],
    });
  }),
});
