import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { nestedCheckFiles } from "../shared/nested-check-files.ts";

export const placesSharedFilesByTheirUsers = Task.make({
  name: "Check reports shared files used only by one module part and counts transitive users",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("shared-files-used-by-one-child-module-are-reported", {
          "src/index.ts": [
            'import { both } from "./shared/mixed.ts";',
            'import { FOLDED } from "./shared/folded.ts";',
            'import { RUN } from "./tasks/index.ts";',
            'import { RULE } from "./rules/index.ts";',
            "export const MAIN = [both, FOLDED, RUN, RULE];",
            "",
          ].join("\n"),
          "src/shared/mixed.ts": "export const both = 1;\n",
          "src/shared/folded.ts": "export const FOLDED = 1;\nexport const HELPER = 2;\n",
          "src/shared/user.ts":
            'import { HELPER } from "./folded.ts";\nexport const HELPED = HELPER;\n',
          "src/tasks/index.ts": [
            'import { HELPED } from "../shared/user.ts";',
            'import { INNER } from "./inner/index.ts";',
            "export const RUN = [HELPED, INNER];",
            "",
          ].join("\n"),
          "src/tasks/inner/index.ts":
            'import { both } from "../../shared/mixed.ts";\nexport const INNER = both;\n',
          "src/rules/index.ts":
            'import { HELPED } from "../shared/user.ts";\nexport const RULE = HELPED;\n',
        }),
        ...nestedCheckFiles("shared-files-used-by-one-child-module-are-reported-2", {
          "src/index.ts": [
            'import { both } from "./shared/mixed.ts";',
            'import { RUN } from "./tasks/index.ts";',
            "export const MAIN = [both, RUN];",
            "",
          ].join("\n"),
          "src/shared/mixed.ts":
            "export const forTasks = 1;\nexport const alsoForTasks = 2;\nexport const both = 3;\n",
          "src/shared/moved.ts": "export const ONLY = 1;\nexport const ALSO = 2;\n",
          "src/tasks/index.ts": [
            'import { forTasks } from "../shared/mixed.ts";',
            'import { ONLY } from "../shared/moved.ts";',
            'import { INNER } from "./inner/index.ts";',
            "export const RUN = [forTasks, ONLY, INNER];",
            "",
          ].join("\n"),
          "src/tasks/inner/index.ts": [
            'import { ALSO } from "../../shared/moved.ts";',
            'import { alsoForTasks } from "../../shared/mixed.ts";',
            "export const INNER = [ALSO, alsoForTasks];",
            "",
          ].join("\n"),
        }),
        ...nestedCheckFiles("only-internal-shared-directories-fold", {
          "src/index.ts":
            'import { SHARED } from "./shared/index.ts";\nexport const MAIN = SHARED;\n',
          "src/shared/index.ts":
            'import { FEATURE } from "./feature/index.ts";\nexport const SHARED = FEATURE;\n',
          "src/shared/util.ts": "export const UTIL = 1;\n",
          "src/shared/feature/index.ts":
            'import { UTIL } from "../util.ts";\nexport const FEATURE = UTIL;\n',
        }),
        ...nestedCheckFiles("a-shared-file-used-only-by-worker-file-in-submodule-has-one-user", {
          "src/index.ts": [
            "export const MAIN = 1;",
            'export const ROUTES = new Worker(new URL("./routes/index.ts", import.meta.url));',
            "",
          ].join("\n"),
          "src/routes/index.ts":
            'import { HELPER } from "../shared/helper.ts";\nexport const ROUTE = HELPER;\n',
          "src/shared/helper.ts": "export const HELPER = 1;\n",
        }),
        ...nestedCheckFiles("shared-files-need-two-users", {
          "src/index.ts": [
            'import { READ } from "./read/index.ts";',
            'import { WRITE } from "./write/index.ts";',
            'import { SELF } from "./shared/self.ts";',
            'import { WITH_CHILD } from "./shared/with-child.ts";',
            "export const MAIN = [READ, WRITE, SELF, WITH_CHILD];",
            "",
          ].join("\n"),
          "src/shared/two.ts": "export const TWO = 1;\n",
          "src/shared/one.ts": "export const ONE = 1;\n",
          "src/shared/self.ts": "export const SELF = 1;\n",
          "src/shared/with-child.ts": "export const WITH_CHILD = 1;\n",
          "src/shared/through.ts":
            'import { DEEP } from "./deep.ts";\nexport const THROUGH = DEEP;\n',
          "src/shared/deep.ts": "export const DEEP = 1;\n",
          "src/shared/nothing.ts": "export const NOTHING = 1;\n",
          "src/shared/relay.ts":
            'import { INNER } from "./inner.ts";\nexport const RELAY = INNER;\n',
          "src/shared/inner.ts": "export const INNER = 1;\n",
          "src/shared/tested.ts": "export const TESTED = 1;\n",
          "src/read/index.ts": [
            'import { TWO } from "../shared/two.ts";',
            'import { ONE } from "../shared/one.ts";',
            'import { THROUGH } from "../shared/through.ts";',
            'import { WITH_CHILD } from "../shared/with-child.ts";',
            'import { RELAY } from "../shared/relay.ts";',
            'import { NESTED } from "./nested/index.ts";',
            "export const READ = [TWO, ONE, THROUGH, WITH_CHILD, RELAY, NESTED];",
            "",
          ].join("\n"),
          "src/read/nested/index.ts": [
            'import { CHILD } from "./child/index.ts";',
            'import { ALONE } from "./shared/alone.ts";',
            "export const NESTED = [CHILD, ALONE];",
            "",
          ].join("\n"),
          "src/read/nested/child/index.ts":
            'import { PAIR } from "../shared/pair.ts";\nexport const CHILD = PAIR;\n',
          "src/read/nested/shared/pair.ts":
            'import { ALONE } from "./alone.ts";\nexport const PAIR = ALONE;\n',
          "src/read/nested/shared/alone.ts": "export const ALONE = 1;\n",
          "src/write/index.ts": [
            'import { TWO } from "../shared/two.ts";',
            'import { THROUGH } from "../shared/through.ts";',
            "export const WRITE = [TWO, THROUGH];",
            "",
          ].join("\n"),
          "scripts/ci.ts":
            'import * as tested from "../tests/tested.ts";\nexport const CI = [tested];\n',
          "tests/tested.ts":
            'import { TESTED } from "../src/shared/tested.ts";\nexport const TESTS = TESTED;\n',
        }),
        ...nestedCheckFiles("loose-files-used-through-shared-count-its-users", {
          "src/index.ts": [
            'import { SPREAD } from "./shared/spread.ts";',
            'import { ALONE } from "./shared/alone.ts";',
            'import { PART } from "./part/index.ts";',
            "export const MAIN = [SPREAD, ALONE, PART];",
            "",
          ].join("\n"),
          "src/part/index.ts":
            'import { SPREAD } from "../shared/spread.ts";\nexport const PART = SPREAD;\n',
          "src/shared/spread.ts":
            'import { WIDE } from "../wide.ts";\nexport const SPREAD = WIDE;\n',
          "src/shared/alone.ts":
            'import { NARROW } from "../narrow.ts";\nexport const ALONE = NARROW;\n',
          "src/wide.ts": "export const WIDE = 1;\n",
          "src/narrow.ts": "export const NARROW = 1;\n",
        }),
        ...nestedCheckFiles("shared-files-name-one-part-that-uses-them", {
          "src/index.ts": [
            'import { RUN } from "./main/index.ts";',
            "export const MAIN = RUN;",
            "",
          ].join("\n"),
          "src/main/index.ts": [
            'import { WORKERS } from "./workers/index.ts";',
            'import { OTHER } from "./other/index.ts";',
            "export const RUN = [WORKERS, OTHER];",
            "",
          ].join("\n"),
          "src/main/other/index.ts": "export const OTHER = 1;\n",
          "src/main/shared/state.ts": "export const STATE = 1;\n",
          "src/main/workers/index.ts": [
            'import { HANDLED } from "./shared/handle.ts";',
            'import { ONCE } from "./once/index.ts";',
            "export const WORKERS = [HANDLED, ONCE];",
            "",
          ].join("\n"),
          "src/main/workers/shared/handle.ts":
            'import { STATE } from "../../shared/state.ts";\nexport const HANDLED = STATE;\n',
          "src/main/workers/once/index.ts":
            'import { HANDLED } from "../shared/handle.ts";\nexport const ONCE = HANDLED;\n',
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/a-shared-file-used-only-by-worker-file-in-submodule-has-one-user/src/routes/index.ts:2: export-placement UnusedExport: export ROUTE is used by nothing",
        "error: [checker-queries] cases/a-shared-file-used-only-by-worker-file-in-submodule-has-one-user/src/shared/helper.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/routes/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/loose-files-used-through-shared-count-its-users/src/narrow.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-used-through-shared-count-its-users/src/shared/alone.ts: export-placement SharedFileWithOneUser: is in src/shared/, but no submodule of src/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/loose-files-used-through-shared-count-its-users/src/wide.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/only-internal-shared-directories-fold/src/shared/util.ts: export-placement SharedFileWithOneUser: is in src/shared/, but no submodule of src/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/shared-files-name-one-part-that-uses-them/src/main/shared/state.ts: export-placement SharedFileWithOneUser: is in src/main/shared/, but only src/main/workers/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/shared-files-need-two-users/src/shared/nothing.ts:1: export-placement UnusedExport: export NOTHING is used by nothing",
        "error: [checker-queries] cases/shared-files-need-two-users/src/shared/tested.ts:1: export-placement TestOnlyExport: export TESTED is used only by tests",
        "error: [checker-queries] cases/shared-files-need-two-users/src/read/nested/shared/pair.ts: export-placement SharedFileWithOneUser: is in src/read/nested/shared/, but only src/read/nested/child/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/shared-files-need-two-users/src/shared/inner.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/read/ uses it outside tests and unreached code, counting the users of src/shared/relay.ts",
        "error: [checker-queries] cases/shared-files-need-two-users/src/shared/one.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/read/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/shared-files-need-two-users/src/shared/relay.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/read/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/shared-files-need-two-users/src/shared/self.ts: export-placement SharedFileWithOneUser: is in src/shared/, but no submodule of src/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/shared-files-used-by-one-child-module-are-reported-2/src/shared/moved.ts: export-placement SharedFileWithOneUser: is in src/shared/, but only src/tasks/ uses it outside tests and unreached code",
      ],
    });
  }),
});

export const placesLooseFilesByTheirEnclosingModule = Task.make({
  name: "Check places loose files, including files in lib or files without used exports",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("loose-files-used-only-under-submodule-are-outside-layout", {
          "src/index.ts":
            'import { RUN } from "./area/index.ts";\nimport { JOB } from "./job/index.ts";\nexport const MAIN = [RUN, JOB];\n',
          "src/job/index.ts": 'import { STEP } from "../step.ts";\nexport const JOB = STEP;\n',
          "src/step.ts": "export const STEP = 1;\n",
          "src/area/index.ts": [
            'import { A } from "./part/index.ts";',
            'import { HELPER } from "../helper.ts";',
            "export const RUN = [A, HELPER];",
            "",
          ].join("\n"),
          "src/area/part/index.ts": [
            'import { HELPER } from "../../helper.ts";',
            'import { FLAT } from "../../flat-helper.ts";',
            "export const A = [HELPER, FLAT];",
            "",
          ].join("\n"),
          "src/helper.ts": "export const HELPER = 1;\n",
          "src/flat-helper.ts": "export const FLAT = 1;\n",
        }),
        ...nestedCheckFiles("loose-files-in-module-are-outside-layout", {
          "src/index.ts": [
            'import { FLAT_MODULE } from "./flat-module/index.ts";',
            'import { RULE } from "./rules/rule.ts";',
            'import { WORDS } from "./shared/words.ts";',
            'import { A } from "./only-shared/a.ts";',
            'import { RUNNER } from "./module-child/runner.ts";',
            'import { FLAT } from "./flat/a.ts";',
            'import { HELPER } from "./helper.ts";',
            'import { SPLIT } from "./split/index.ts";',
            "export const MAIN = [FLAT_MODULE, RULE, WORDS, A, RUNNER, FLAT, HELPER, ASSET, SPLIT];",
            "",
          ].join("\n"),
          "src/assets.d.ts": "declare const ASSET: number;\n",
          "src/helper.ts": "export const HELPER = 1;\n",
          "src/flat-module/index.ts":
            'import { INNER_HELPER } from "./helper.ts";\nexport const FLAT_MODULE = INNER_HELPER;\n',
          "src/flat-module/helper.ts": "export const INNER_HELPER = 1;\n",
          "src/rules/rule.ts":
            'import { WORDS } from "../shared/words.ts";\nexport const RULE = WORDS;\n',
          "src/shared/words.ts": "export const WORDS = 1;\n",
          "src/only-shared/a.ts": 'import { B } from "./shared/b.ts";\nexport const A = B;\n',
          "src/only-shared/shared/b.ts": "export const B = 1;\n",
          "src/module-child/runner.ts":
            'import { INNER } from "./inner/index.ts";\nexport const RUNNER = INNER;\n',
          "src/module-child/inner/index.ts": "export const INNER = 1;\n",
          "src/flat/a.ts": 'import { FLAT_B } from "./b.ts";\nexport const FLAT = FLAT_B;\n',
          "src/flat/b.ts": "export const FLAT_B = 1;\n",
          "src/split/index.ts": [
            'import { PART } from "./part/index.ts";',
            'import { BOTH } from "./both.ts";',
            "export const SPLIT = [PART, BOTH];",
            "",
          ].join("\n"),
          "src/split/both.ts": "export const BOTH = 1;\n",
          "src/split/part/index.ts":
            'import { BOTH } from "../both.ts";\nexport const PART = BOTH;\n',
          "scripts/ci.ts": 'import { TOOL } from "./shared/tool.ts";\nexport const CI = TOOL;\n',
          "scripts/shared/tool.ts": "export const TOOL = 1;\n",
        }),
        ...nestedCheckFiles("loose-files-without-used-exports-are-still-outside-layout", {
          "src/index.ts": [
            'import "./area/index.ts";',
            'import "./flat/side-effect.ts";',
            'import "./sides/side.ts";',
            "export const MAIN = 1;",
            "",
          ].join("\n"),
          "src/area/index.ts": 'import "./side-effect.ts";\n',
          "src/area/side-effect.ts": "const SIDE_EFFECT = 1;\n",
          "src/area/unused.ts": "export const UNUSED = 1;\n",
          "src/area/ambient.d.ts": "declare const AMBIENT: number;\n",
          "src/flat/side-effect.ts": "const FLAT_SIDE_EFFECT = 1;\n",
          "src/sides/side.ts": 'import "./inner/leaf.ts";\n',
          "src/sides/inner/leaf.ts": "const LEAF = 1;\n",
        }),
        ...nestedCheckFiles("modules-in-library-directories-are-placed-like-any-module", {
          "src/index.ts": [
            'import { RUN } from "./lib/tasks/index.ts";',
            'import { LOOSE } from "./lib/loose.ts";',
            "export const MAIN = [RUN, LOOSE];",
            "",
          ].join("\n"),
          "src/lib/loose.ts": "export const LOOSE = 1;\n",
          "src/lib/tasks/index.ts": [
            'import { LAYOUT } from "./lib/layout/index.ts";',
            'import { CHECK } from "./lib/check/index.ts";',
            "export const RUN = [LAYOUT, CHECK];",
            "",
          ].join("\n"),
          "src/lib/tasks/shared/both.ts": "export const BOTH = 1;\n",
          "src/lib/tasks/shared/one.ts": "export const ONE = 1;\n",
          "src/lib/tasks/lib/layout/index.ts": [
            'import { BOTH } from "../../shared/both.ts";',
            'import { ONE } from "../../shared/one.ts";',
            "export const LAYOUT = [BOTH, ONE];",
            "",
          ].join("\n"),
          "src/lib/tasks/lib/check/index.ts":
            'import { BOTH } from "../../shared/both.ts";\nexport const CHECK = BOTH;\n',
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/scripts/shared/tool.ts: export-placement SharedFileWithOneUser: is in scripts/shared/, but no submodule of scripts/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/flat-module/helper.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/flat-module/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/flat/a.ts: export-placement FileOutsideModuleLayout: sits in src/flat/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/flat/b.ts: export-placement FileOutsideModuleLayout: sits in src/flat/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/helper.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/module-child/runner.ts: export-placement FileOutsideModuleLayout: sits in src/module-child/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/only-shared/a.ts: export-placement FileOutsideModuleLayout: sits in src/only-shared/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/only-shared/shared/b.ts: export-placement FileOutsideModuleLayout: sits in src/only-shared/shared/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/rules/rule.ts: export-placement FileOutsideModuleLayout: sits in src/rules/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/shared/words.ts: export-placement SharedFileWithOneUser: is in src/shared/, but no submodule of src/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/loose-files-in-module-are-outside-layout/src/split/both.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/split/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-used-only-under-submodule-are-outside-layout/src/flat-helper.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-used-only-under-submodule-are-outside-layout/src/helper.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-used-only-under-submodule-are-outside-layout/src/step.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-without-used-exports-are-still-outside-layout/src/area/unused.ts:1: export-placement UnusedExport: export UNUSED is used by nothing",
        "error: [checker-queries] cases/loose-files-without-used-exports-are-still-outside-layout/src/area/side-effect.ts: export-placement FileOutsideModuleLayout: sits directly in the module src/area/, not in its internal/ or shared/",
        "error: [checker-queries] cases/loose-files-without-used-exports-are-still-outside-layout/src/flat/side-effect.ts: export-placement FileOutsideModuleLayout: sits in src/flat/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-without-used-exports-are-still-outside-layout/src/sides/inner/leaf.ts: export-placement FileOutsideModuleLayout: sits in src/sides/inner/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/loose-files-without-used-exports-are-still-outside-layout/src/sides/side.ts: export-placement FileOutsideModuleLayout: sits in src/sides/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/modules-in-library-directories-are-placed-like-any-module/src/lib/loose.ts: export-placement FileOutsideModuleLayout: sits in src/lib/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/modules-in-library-directories-are-placed-like-any-module/src/lib/tasks/shared/one.ts: export-placement SharedFileWithOneUser: is in src/lib/tasks/shared/, but only src/lib/tasks/lib/layout/ uses it outside tests and unreached code",
      ],
    });
  }),
});

export const recognizesModuleIndexesAndSubdivisions = Task.make({
  name: "Check distinguishes module indexes, hidden directories and test subdivisions",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("directories-without-index-outside-modules-keep-their-layout", {
          "package.json":
            '{ "name": "placement", "type": "module", "main": "./tools/cli/index.ts" }\n',
          "tools/cli/index.ts": [
            'import { LOOSE } from "../loose.ts";',
            'import { PLAIN } from "./plain/a.ts";',
            "export const CLI = [LOOSE, PLAIN];",
            "",
          ].join("\n"),
          "tools/cli/plain/a.ts": "export const PLAIN = 1;\n",
          "tools/loose.ts":
            'import { HELP } from "./shared/help.ts";\nexport const LOOSE = HELP;\n',
          "tools/shared/help.ts": "export const HELP = 1;\n",
        }),
        ...nestedCheckFiles("files-beside-subdirectories-outside-modules-are-reported", {
          "src/index.ts": "export const MAIN = 1;\n",
          "scripts/ci.ts": [
            'import { RUN } from "../tools/run.ts";',
            'import { TOOL } from "./shared/tool.ts";',
            "export const CI = [RUN, TOOL];",
            "",
          ].join("\n"),
          "scripts/shared/tool.ts": "export const TOOL = 1;\n",
          "tools/run.ts": [
            'import { HELP } from "./help.ts";',
            'import { MAKE } from "./gen/make.ts";',
            "export const RUN = [HELP, MAKE];",
            "",
          ].join("\n"),
          "tools/help.ts": "export const HELP = 1;\n",
          "tools/gen/make.ts":
            'import { FORMAT } from "../shared/format.ts";\nexport const MAKE = FORMAT;\n',
          "tools/shared/format.ts": "export const FORMAT = 1;\n",
        }),
        ...nestedCheckFiles("an-index-in-shared-does-not-make-module", {
          "src/index.ts": [
            'import { SHARED } from "./shared/index.ts";',
            'import { SPREAD } from "./shared/spread.ts";',
            'import { PART } from "./part/index.ts";',
            "export const MAIN = [SHARED, SPREAD, PART];",
            "",
          ].join("\n"),
          "src/shared/index.ts": "export const SHARED = 1;\n",
          "src/shared/spread.ts": "export const SPREAD = 1;\n",
          "src/part/index.ts":
            'import { SPREAD } from "../shared/spread.ts";\nexport const PART = SPREAD;\n',
        }),
        ...nestedCheckFiles("an-index-nested-in-internal-or-shared-makes-no-module", {
          "src/index.ts": 'import { A } from "./a/index.ts";\nexport const MAIN = A;\n',
          "src/a/index.ts": [
            'import { SUB } from "./internal/sub/index.ts";',
            'import { WIDE } from "./shared/sub/index.ts";',
            'import { PART } from "./part/index.ts";',
            'import { DEEP } from "./internal/x/shared/y/index.ts";',
            "export const A = [SUB, WIDE, PART, DEEP];",
            "",
          ].join("\n"),
          "src/a/internal/sub/index.ts":
            'import { BESIDE } from "./beside.ts";\nexport const SUB = BESIDE;\n',
          "src/a/internal/sub/beside.ts": "export const BESIDE = 1;\n",
          "src/a/shared/sub/index.ts":
            'import { NEAR } from "./near.ts";\nexport const WIDE = NEAR;\n',
          "src/a/shared/sub/near.ts": "export const NEAR = 1;\n",
          "src/a/part/index.ts":
            'import { WIDE } from "../shared/sub/index.ts";\nexport const PART = WIDE;\n',
          "src/a/internal/x/shared/y/index.ts": "export const DEEP = 1;\n",
        }),
        ...nestedCheckFiles("hidden-source-directories-subdivide-their-parents", {
          "src/index.ts": 'import { RUN } from "../tools/run.ts";\nexport const MAIN = RUN;\n',
          "tools/run.ts":
            'import { STUB } from "./.generated/stub.ts";\nexport const RUN = STUB;\n',
          "tools/.generated/stub.ts":
            'import { DEEP } from "./nested/deep.ts";\nexport const STUB = DEEP;\n',
          "tools/.generated/nested/deep.ts": "export const DEEP = 1;\n",
        }),
        ...nestedCheckFiles("test-named-directories-are-never-subdivided", {
          "src/index.ts":
            'import { CASE } from "./suite/tests/case.ts";\nexport const MAIN = CASE;\n',
          "src/suite/tests/case.ts":
            'import { DATA } from "./fixtures/data.ts";\nexport const CASE = DATA;\n',
          "src/suite/tests/fixtures/data.ts": "export const DATA = 1;\n",
        }),
        ...nestedCheckFiles("__tests__-subdivide", {
          "src/index.ts":
            'import { CASE } from "./suite/__tests__/case.ts";\nexport const MAIN = CASE;\n',
          "src/suite/__tests__/case.ts":
            'import { DATA } from "./fixtures/data.ts";\nexport const CASE = DATA;\n',
          "src/suite/__tests__/fixtures/data.ts": "export const DATA = 1;\n",
        }),
        ...nestedCheckFiles("test-subdivide", {
          "src/index.ts":
            'import { CASE } from "./suite/test/case.ts";\nexport const MAIN = CASE;\n',
          "src/suite/test/case.ts":
            'import { DATA } from "./fixtures/data.ts";\nexport const CASE = DATA;\n',
          "src/suite/test/fixtures/data.ts": "export const DATA = 1;\n",
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/__tests__-subdivide/src/index.ts:1: import-boundaries PlainDirectoryImported: imports src/suite/__tests__/case.ts, inside src/suite/__tests__/, which only src/suite/ may import",
        "error: [checker-queries] cases/__tests__-subdivide/src/suite/__tests__/case.ts: export-placement FileOutsideModuleLayout: sits in src/suite/__tests__/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/__tests__-subdivide/src/suite/__tests__/fixtures/data.ts: export-placement FileOutsideModuleLayout: sits in src/suite/__tests__/fixtures/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/directories-without-index-outside-modules-keep-their-layout/tools/cli/plain/a.ts: export-placement FileOutsideModuleLayout: sits in tools/cli/plain/, which is inside the module tools/cli/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/directories-without-index-outside-modules-keep-their-layout/tools/loose.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
        "error: [checker-queries] cases/files-beside-subdirectories-outside-modules-are-reported/scripts/shared/tool.ts: export-placement SharedFileWithOneUser: is in scripts/shared/, but no submodule of scripts/ uses it outside tests and unreached code",
        "error: [checker-queries] cases/files-beside-subdirectories-outside-modules-are-reported/tools/help.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
        "error: [checker-queries] cases/files-beside-subdirectories-outside-modules-are-reported/tools/run.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
        "error: [checker-queries] cases/hidden-source-directories-subdivide-their-parents/tools/.generated/stub.ts: export-placement FileBesideSubdirectories: sits directly in tools/.generated/, which has subdirectories that hold code",
        "error: [checker-queries] cases/hidden-source-directories-subdivide-their-parents/tools/run.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
        "error: [checker-queries] cases/test-named-directories-are-never-subdivided/src/index.ts:1: import-boundaries PlainDirectoryImported: imports src/suite/tests/case.ts, inside src/suite/tests/, which only src/suite/ may import",
        "error: [checker-queries] cases/test-named-directories-are-never-subdivided/src/suite/tests/case.ts: export-placement FileOutsideModuleLayout: sits in src/suite/tests/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/test-named-directories-are-never-subdivided/src/suite/tests/fixtures/data.ts: export-placement FileOutsideModuleLayout: sits in src/suite/tests/fixtures/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/test-subdivide/src/index.ts:1: import-boundaries PlainDirectoryImported: imports src/suite/test/case.ts, inside src/suite/test/, which only src/suite/ may import",
        "error: [checker-queries] cases/test-subdivide/src/suite/test/case.ts: export-placement FileOutsideModuleLayout: sits in src/suite/test/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
        "error: [checker-queries] cases/test-subdivide/src/suite/test/fixtures/data.ts: export-placement FileOutsideModuleLayout: sits in src/suite/test/fixtures/, which is inside the module src/ but is not its internal/, its shared/ or a module in its lib/",
      ],
    });
  }),
});

const TOOLS_SOURCES = {
  "src/index.ts": "export const MAIN = 1;\n",
  "scripts/ci.ts": 'import { RUN } from "../tools/run.ts";\nexport const CI = RUN;\n',
  "tools/run.ts": ['import { MAKE } from "./gen/make.ts";', "export const RUN = MAKE;", ""].join(
    "\n",
  ),
  "tools/gen/make.ts": "export const MAKE = 1;\n",
};

export const ignoresUnnamedManifestsForPlacement = Task.make({
  name: "Check places files near unnamed manifests and directories named package.json",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      files: {
        ...nestedCheckFiles("module-manifest", {
          ...TOOLS_SOURCES,
          "tools/package.json": '{ "type": "module" }\n',
        }),
        ...nestedCheckFiles("side-effects-manifest", {
          ...TOOLS_SOURCES,
          "tools/package.json": '{ "sideEffects": false }\n',
        }),
        ...nestedCheckFiles("manifest-directory", {
          ...TOOLS_SOURCES,
          "tools/package.json/note.txt": "\n",
        }),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "passed",
        "lint-config": "passed",
        "start-directory": "passed",
      },
      diagnostics: [
        "error: [checker-queries] cases/manifest-directory/tools/run.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
        "error: [checker-queries] cases/module-manifest/tools/run.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
        "error: [checker-queries] cases/side-effects-manifest/tools/run.ts: export-placement FileBesideSubdirectories: sits directly in tools/, which has subdirectories that hold code",
      ],
    });
  }),
});

export const rejectsNonStringPackageNamesForPlacement = Task.make({
  name: "Check reports a nested manifest with a non-string name",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["checker-queries"],
      groupDiagnosticsByTask: true,
      files: { ...TOOLS_SOURCES, "tools/package.json": '{ "name": 5 }\n' },
    });
    expect(output).toEqual({
      status: 1,
      tasks: {
        "checker-queries": "failed",
        "typescript-config": "failed",
        "lint-config": "failed",
        "start-directory": "passed",
      },
      diagnostics: [
        'error: [lint-config] tools/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
        'error: [typescript-config] tools/package.json: PackageManifestUnreadable: cannot be read as a package.json whose name, if any, is a string: Expected string at ["name"]',
      ],
    });
  }),
});
