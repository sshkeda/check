import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";

export const replacementRuleCoverage = Task.make({
  name: "the retained rules cover the removed duplicate diagnostics",
  run: Effect.gen(function* () {
    const { diagnostics } = yield* checkOutput({
      selectors: ["oxlint", "type-check", "layout", "effect-tsgo", "checker-queries", "formatting"],
      groupDiagnosticsByTask: true,
      files: {
        "package.json": { name: "checked", type: "module", prettier: { singleQuote: true } },
        "src/formatting.ts": "export const MESSAGE = 'hello';\n",
        "src/internal/Bad_Name.ts": "export const NAME = 1;\n",
        "src/bindings.ts": `export const fallback = (values: readonly number[]) => {
  let fallback = 1;
  unused: {
    for (let index = 0; index < values.length; index += 1) Math.abs(values[index] ?? 0);
  }
  return fallback;
  Math.abs(fallback);
};
`,
        "src/promises.ts": `export const workTogether = async (work: () => Promise<number>) => {
  const waitedInside = Promise.all([await work(), work()]);
  const awaitedOnce = Promise.all([work()]);
  return [waitedInside, awaitedOnce];
};
`,
        "src/unsafe-state.ts": `import { Effect, Ref } from "effect";

export const saved = Effect.runSync(Ref.make(0));
`,
        "src/timed-race.ts": `import { Effect } from "effect";

export const race = (job: Effect.Effect<string>) => Effect.raceFirst(job, Effect.sleep("1 second"));
`,
        "scripts/entry.ts": `import { BunRuntime } from "@effect/platform-bun";
import { Context, Effect, Layer } from "effect";

class Value extends Context.Service<Value, string>()("Value") {}
BunRuntime.runMain(Effect.provide(Value, Layer.succeed(Value, "provided")));
`,
        "oxlint.config.ts": lintConfigSource(`{
          "src/timed-race.ts": { permissions: ["waitsOnTimers"] },
          "scripts/entry.ts": { permissions: ["handlesEveryFailure"], declaresServices: ["Value"] }
        }`),
      },
    });
    for (const retained of [
      "sshkeda(no-let)",
      "sshkeda(no-while)",
      "NotKebabCase: Bad_Name.ts",
      "TS7027",
      "TS7028",
      "sshkeda(no-promise-combinators)",
      "sshkeda(no-unnamed-recovery): Effect.runSync",
      "src/formatting.ts: UnformattedFile",
      "effect(raceFirstWithSleepToTimeout)",
      "effect(provideLayerSucceedToProvideService)",
    ]) {
      expect(diagnostics.some((message) => message.includes(retained))).toBe(true);
    }
    const removed =
      /(?:eslint\((?:prefer-const|no-unreachable|no-unused-labels)\)|typescript\(prefer-for-of\)|unicorn\((?:filename-case|no-await-in-promise-methods|no-single-promise-in-promise-methods)\)|effect\(preferUnsafeConstructor\)|PackagePrettierField):/u;
    expect(diagnostics.filter((line) => removed.test(line))).toEqual([]);
    expect(
      diagnostics.filter(
        (line) =>
          line.includes("LayerProvidedOutsideProgramStart") || line.includes("sshkeda(no-sleep)"),
      ),
    ).toEqual([]);
  }),
});
