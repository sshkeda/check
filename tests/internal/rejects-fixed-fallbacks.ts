import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput, OXLINT_PASSED } from "../shared/check-output.ts";
import { lintConfigSource } from "../shared/checked-project.ts";

const IMPORTS = ["Clock", "Effect", "Option", "Stream", "pipe"] as const;

const inModule = (body: string) => {
  const imports = IMPORTS.filter((binding) =>
    binding === "pipe" ? body.includes("pipe(work") : body.includes(`${binding}.`),
  );
  return imports.length === 0
    ? `${body}\n`
    : `import { ${imports.join(", ")} } from "effect";\n\n${body}\n`;
};

const recovering = (recovery: string) =>
  inModule(
    `export const run = (work: ${recovery.startsWith("Stream.") ? "Flow" : "Work"}) => work.pipe(${recovery});`,
  );

const CASES = {
  allowed: [
    recovering('Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed([]))'),
    recovering('Effect.catchReason("PlatformError", "NotFound", () => Effect.succeedNone)'),
    recovering('Effect.catchReasons("PlatformError", { PermissionDenied: () => Effect.void })'),
    inModule(
      'export const run = (work: Work) => Effect.catchReason(work, "PlatformError", "NotFound", () => Effect.succeed(""));',
    ),
    recovering('Effect.catchTag("Missing", () => Effect.succeed([]))'),
    recovering("Effect.catchTags({ Missing: () => Effect.succeed(0), Locked: () => Effect.void })"),
    recovering('Stream.catchTag("Missing", () => Stream.empty)'),
    recovering(
      'Effect.catchTag("CommandFailed", (failure) => failure.code === 1 ? Effect.succeed(false) : Effect.fail(failure))',
    ),
    recovering(
      'Effect.catchTag("PlatformError", (error) => { if (isGone(error)) { return Effect.succeed(""); } return Effect.fail(error); })',
    ),
    recovering(
      'Effect.catchTag("PlatformError", (error) => Effect.logWarning(error).pipe(Effect.as([])))',
    ),
    recovering(
      "Effect.catch((error) => Effect.gen(function* () { yield* Effect.logError(error); return 0; }))",
    ),
    recovering(
      'Effect.catchTag("SchemaError", ({ message }) => Effect.logWarning(message).pipe(Effect.as({})))',
    ),
    recovering('Effect.catchTag("PlatformError", (error) => Effect.fail(new Other({ error })))'),
    recovering('Effect.catchTag("PlatformError", () => findArchived(target))'),
    recovering('Effect.catchTag("PlatformError", Effect.succeed)'),
    recovering('Effect.timeoutOption("1 second"), Effect.map(Option.getOrElse(() => "silent"))'),
    recovering("Effect.catchIf(isMissing, () => Effect.succeed(0))"),
    recovering("Effect.catchFilter(isMissing, () => Effect.succeed(0))"),
    recovering("Effect.catchTags({ PlatformError: () => Effect.succeed([]), ...handlers })"),
    recovering("Effect.option, Effect.map(Option.isSome)"),
    recovering("Effect.map(Option.getOrElse(() => 0))"),
    inModule(
      'export const shown = (found: Option.Option<string>) => Option.getOrElse(found, () => "");',
    ),
    inModule(
      "export const read = Effect.try({ try: () => parse(text), catch: () => new Unparsable() });",
    ),
    inModule(
      "export const read = () => { try { return parse(text); } catch (error) { return describe(error); } };",
    ),
    inModule(
      "export const read = () => { try { return parse(text); } catch (error) { log(error); return []; } };",
    ),
    inModule("export const read = () => load().catch((error: unknown) => fallbackFor(error));"),
    'import { Effect } from "other";\n\nexport const run = (work: Work) => work.pipe(Effect.catch(() => Effect.succeed([])));',
    {
      code: recovering('Effect.catchTag("PlatformError", () => Effect.succeed([]))'),
      granted: true,
    },
    inModule(
      'export const recover = (lastKnown: number) => { const cached = { value: 0 }; cached.value = lastKnown; return Effect.fail("offline").pipe(Effect.catch(() => Effect.succeed(cached))); };',
    ),
    inModule(
      "export const recover = (work: Work, names: readonly string[]) => { const seen = new Map(); for (const name of names) { seen.set(name, 1); } return work.pipe(Effect.catch(() => Effect.succeed(seen))); };",
    ),
    inModule(
      "export const recover = (work: Work, names: readonly string[]) => { const found: string[] = []; found.push(...names); return work.pipe(Effect.catch(() => Effect.succeed(found))); };",
    ),
    recovering(
      'Effect.catch(Effect.fn("recover")(function* (error) { yield* Effect.logError(error); return 0; }))',
    ),
    recovering("Effect.catch(Effect.fnUntraced(function* (error) { return describe(error); }))"),
    {
      code: recovering('Effect.catch(Effect.fn("recover")(function* () { return 0; }))'),
      granted: true,
    },
    inModule(
      "export const run = (work: Work) => Effect.matchCause(work, { onFailure: (cause) => describe(cause), onSuccess: (value) => value });",
    ),
    recovering(
      "Effect.matchCauseEffect({ onFailure: (cause) => Effect.fail(cause), onSuccess: Effect.succeed })",
    ),
  ],
  refused: [
    recovering(
      "Effect.catchTags({ PlatformError: () => Effect.succeed({}), SchemaError: () => Effect.succeed({}) })",
    ),
    recovering('Effect.catchTag("CommandFailed", () => Effect.succeedNone)'),
    recovering('Stream.catchTag("SchemaError", () => Stream.empty)'),
    recovering('Effect.catchTag("PlatformError", (error) => Effect.succeed([]))'),
    recovering('Effect.catchTag("PlatformError", ({ reason }) => Effect.succeed(0))'),
    inModule("export const read = () => { try { return parse(text); } catch { return []; } };"),
    inModule(
      "export const read = () => { try { return parse(text); } catch (error) { return null; } };",
    ),
    recovering("Effect.orElseSucceed(() => compute())"),
    recovering(
      'Effect.catchTag("Missing", (error) => Effect.fail(error), () => Effect.succeed(0))',
    ),
    recovering(
      'Effect.catchReason("PlatformError", "NotFound", (error) => Effect.fail(error), () => Effect.succeed([]))',
    ),
    recovering(
      'Effect.catchReasons("PlatformError", { NotFound: Effect.fail }, () => Effect.void)',
    ),
    recovering(
      "Effect.catchTags({ Missing: () => Effect.succeed(0) }, () => Effect.succeed(false))",
    ),
    inModule(
      'export const run = (work: Work) => Effect.catchTag(work, "PlatformError", () => Effect.succeed(""));',
    ),
    recovering('Effect.catchTag(["Missing", "PlatformError"], () => Effect.void)'),
    recovering(
      "Effect.catchTags({ PlatformError: (error) => Effect.fail(error), PlatformError: () => Effect.succeedNone })",
    ),
    recovering("Effect.catch(() => Effect.succeed(false))"),
    recovering('Effect.catch(() => Effect.succeed("unknown" as const))'),
    recovering("Effect.catchEager(() => Effect.succeed(0))"),
    inModule("export const run = (work: Work) => Effect.catchCause(work, () => Effect.void);"),
    recovering("Effect.orElse(() => Effect.succeed({}))"),
    inModule(
      "export const run = (work: Work) => Effect.match(work, { onFailure: () => 0, onSuccess: (value) => value });",
    ),
    recovering(
      "Effect.matchEffect({ onFailure: () => Effect.succeed([]), onSuccess: Effect.succeed })",
    ),
    recovering('Effect.option, Effect.map(Option.getOrElse(() => ""))'),
    inModule(
      "export const run = (work: Work) => Effect.map(Effect.option(work), Option.getOrElse(() => 0));",
    ),
    inModule(
      "export const run = (work: Work) => pipe(work, Effect.option, Effect.map(Option.getOrElse(() => [])));",
    ),
    inModule("export const read = () => load().catch(() => null);"),
    recovering(
      'Effect.catch(() => Effect.gen(function* () { yield* Effect.logWarning("missing"); return []; }))',
    ),
    recovering('Effect.catch(() => Effect.logWarning("missing").pipe(Effect.as(false)))'),
    recovering("Effect.catch(() => Effect.sync(() => []))"),
    inModule(
      "const START_OF_FILE = 0n; export const run = (work: Work) => work.pipe(Effect.catch(() => Effect.succeed(START_OF_FILE)));",
    ),
    inModule(
      "const absent = Effect.succeed(false); export const run = (work: Work) => work.pipe(Effect.catch(() => absent));",
    ),
    recovering("Effect.catch(() => Effect.succeed({ sessions: [], isReadable: false }))"),
    recovering("Effect.catch(() => Effect.succeed(Option.none()))"),
    recovering("Effect.catch(() => Effect.succeed(Date.now()))"),
    recovering("Effect.catch(() => Clock.currentTimeMillis)"),
    inModule(
      'const recover = Effect.catchTag("PlatformError", () => Effect.succeed([])); export const run = (work: Work) => work.pipe(recover);',
    ),
    { code: inModule("export const run = 1;"), granted: true },
    inModule(
      'export const recover = () => { const NOTHING_YET = 0; return Effect.fail("offline").pipe(Effect.catch(() => Effect.succeed(NOTHING_YET))); };',
    ),
    inModule(
      "const EMPTY = { sessions: [] }; export const run = (work: Work) => work.pipe(Effect.catch(() => Effect.succeed(EMPTY)));",
    ),
    recovering('Effect.catch(Effect.fn("recover")(function* () { return 0; }))'),
    recovering("Effect.catch(Effect.fn(function* (error) { return []; }))"),
    recovering('Effect.catch(Effect.fnUntraced(function* () { return ""; }))'),
    inModule(
      "export const run = (work: Work) => Effect.matchCause(work, { onFailure: () => 0, onSuccess: (value) => value });",
    ),
    recovering(
      "Effect.matchCauseEffect({ onFailure: () => Effect.succeed([]), onSuccess: Effect.succeed })",
    ),
    recovering("Effect.matchCauseEager({ onFailure: () => false, onSuccess: (value) => value })"),
    recovering(
      "Effect.matchCauseEffectEager({ onFailure: () => Effect.void, onSuccess: Effect.succeed })",
    ),
    recovering("Effect.matchEager({ onFailure: () => null, onSuccess: (value) => value })"),
  ],
} as const;

const FIXTURE_TYPES = `type Work = import("effect").Effect.Effect<
  string,
  | import("effect/PlatformError").PlatformError
  | import("@sshkeda/task/errors").CommandFailed
  | import("effect/Schema").SchemaError
  | { readonly _tag: "Locked" }
  | { readonly _tag: "Missing" }
>;
type Flow = import("effect/Stream").Stream<string, import("effect/Schema").SchemaError | { readonly _tag: "Missing" }>;
declare const work: Work;
declare const text: string;
declare const target: string;
declare const handlers: { readonly Missing: () => import("effect").Effect.Effect<string> };
declare function compute(): number;
declare function describe(error: unknown): string;
declare function fallbackFor(error: unknown): string;
declare function findArchived(target: string): import("effect").Effect.Effect<string>;
declare function isGone(error: unknown): boolean;
declare function isMissing(error: unknown): boolean;
declare function load(): Promise<string>;
declare function log(error: unknown): void;
declare function parse(text: string): string;
declare class Other extends Error {
  constructor(options: { readonly error: unknown });
}
declare class Unparsable extends Error {}
`;

const TYPED_CATCHES = `const schema = { catch: (fallback: string | (() => string)) => fallback };
export const literal = schema.catch("schema fallback");
export const callback = schema["catch"](() => "schema callback");
export const load = (promise: Promise<string>) => promise.catch(() => "promise fallback");
`;

const DIAGNOSTICS = [
  "error: [oxlint] ToolExited: oxlint exited with code 1",
  "error: [oxlint] src/case-11.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-17.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catchIf handles failures it does not name",
  "error: [oxlint] src/case-18.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catchFilter handles failures it does not name",
  "error: [oxlint] src/case-20.ts:3:46: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name",
  "error: [oxlint] src/case-26.ts:1:41: sshkeda(no-unknown-boundaries): parameter error is typed unknown",
  "error: [oxlint] src/case-29.ts:3:78: unicorn(no-immediate-mutation): Do not assign a property immediately after initializing an object literal.",
  "error: [oxlint] src/case-29.ts:3:139: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-30.ts:3:158: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-31.ts:3:96: unicorn(no-immediate-mutation): Do not call `push()` immediately after initializing an array.",
  "error: [oxlint] src/case-31.ts:3:135: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-32.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-33.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-33.ts:3:59: sshkeda(no-untraced-functions): Effect.fnUntraced is banned",
  "error: [oxlint] src/case-33.ts:3:77: eslint(require-yield): This generator function does not have `yield`",
  "error: [oxlint] src/case-34.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-34.ts:3:80: eslint(require-yield): This generator function does not have `yield`",
  "error: [oxlint] src/case-35.ts:3:36: sshkeda(no-unnamed-recovery): Effect.matchCause handles failures it does not name",
  "error: [oxlint] src/case-36.ts:3:46: sshkeda(no-unnamed-recovery): Effect.matchCauseEffect handles failures it does not name",
  "error: [oxlint] src/case-37.ts:3:86: sshkeda(no-fixed-fallbacks): Effect.catchTags answers PlatformError with the fixed value {} and never reads the failure",
  "error: [oxlint] src/case-37.ts:3:125: sshkeda(no-fixed-fallbacks): Effect.catchTags answers SchemaError with the fixed value {} and never reads the failure",
  "error: [oxlint] src/case-38.ts:3:85: sshkeda(no-fixed-fallbacks): Effect.catchTag answers CommandFailed with the fixed value Effect.succeedNone and never reads the failure",
  "error: [oxlint] src/case-39.ts:3:83: sshkeda(no-fixed-fallbacks): Stream.catchTag answers SchemaError with the fixed value Stream.empty and never reads the failure",
  "error: [oxlint] src/case-40.ts:3:80: eslint(no-unused-vars): Parameter 'error' is declared but never used.",
  "error: [oxlint] src/case-40.ts:3:90: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-41.ts:3:82: eslint(no-unused-vars): Parameter 'reason' is declared but never used.",
  "error: [oxlint] src/case-41.ts:3:95: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-42.ts:1:72: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-43.ts:1:64: eslint(no-unused-vars): Catch parameter 'error' is caught but never used.",
  "error: [oxlint] src/case-43.ts:1:80: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value null and never reads the failure",
  "error: [oxlint] src/case-44.ts:3:46: sshkeda(no-unnamed-recovery): Effect.orElseSucceed handles failures it does not name",
  "error: [oxlint] src/case-44.ts:3:73: sshkeda(no-fixed-fallbacks): Effect.orElseSucceed answers every failure with the fixed value compute() and never reads the failure",
  "error: [oxlint] src/case-45.ts:3:46: sshkeda(no-unnamed-fallbacks): Effect.catchTag is given a fallback for failures it does not name",
  "error: [oxlint] src/case-45.ts:3:110: sshkeda(no-fixed-fallbacks): Effect.catchTag answers the failures it does not name with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-46.ts:3:46: sshkeda(no-unnamed-fallbacks): Effect.catchReason is given a fallback for failures it does not name",
  "error: [oxlint] src/case-46.ts:3:131: sshkeda(no-fixed-fallbacks): Effect.catchReason answers the failures it does not name with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-47.ts:3:46: sshkeda(no-unnamed-fallbacks): Effect.catchReasons is given a fallback for failures it does not name",
  "error: [oxlint] src/case-47.ts:3:116: sshkeda(no-fixed-fallbacks): Effect.catchReasons answers the failures it does not name with the fixed value Effect.void and never reads the failure",
  "error: [oxlint] src/case-48.ts:3:46: sshkeda(no-unnamed-fallbacks): Effect.catchTags is given a fallback for failures it does not name",
  "error: [oxlint] src/case-48.ts:3:107: sshkeda(no-fixed-fallbacks): Effect.catchTags answers the failures it does not name with the fixed value false and never reads the failure",
  'error: [oxlint] src/case-49.ts:3:81: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value "" and never reads the failure',
  "error: [oxlint] src/case-50.ts:3:98: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value Effect.void and never reads the failure",
  "error: [oxlint] src/case-51.ts:3:65: eslint(no-dupe-keys): Duplicate key 'PlatformError'",
  "error: [oxlint] src/case-51.ts:3:132: sshkeda(no-fixed-fallbacks): Effect.catchTags answers PlatformError with the fixed value Effect.succeedNone and never reads the failure",
  "error: [oxlint] src/case-52.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-52.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure",
  "error: [oxlint] src/case-53.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  'error: [oxlint] src/case-53.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value "unknown" and never reads the failure',
  "error: [oxlint] src/case-54.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catchEager handles failures it does not name",
  "error: [oxlint] src/case-54.ts:3:70: sshkeda(no-fixed-fallbacks): Effect.catchEager answers every failure with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-55.ts:3:36: sshkeda(no-unnamed-recovery): Effect.catchCause handles failures it does not name",
  "error: [oxlint] src/case-55.ts:3:66: sshkeda(no-fixed-fallbacks): Effect.catchCause answers every cause with the fixed value Effect.void and never reads the failure",
  'error: [oxlint] src/case-56.ts:3:46: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (_: Effect<string, CommandFailed | PlatformError | SchemaError | { readonly _tag: "Locked"; } | { readonly _tag: "Missing"; }, never>) => never.',
  "error: [oxlint] src/case-56.ts:3:46: typescript(no-unsafe-call): Unsafe call of a(n) `error` type typed value.",
  'error: [oxlint] src/case-56.ts:3:53: import(namespace): "orElse" not found in imported namespace "./Effect.js".',
  "error: [oxlint] src/case-56.ts:3:66: sshkeda(no-fixed-fallbacks): Effect.orElse answers every failure with the fixed value {} and never reads the failure",
  "error: [oxlint] src/case-57.ts:3:36: sshkeda(no-unnamed-recovery): Effect.match handles failures it does not name",
  "error: [oxlint] src/case-57.ts:3:74: sshkeda(no-fixed-fallbacks): Effect.match answers every failure with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-58.ts:3:46: sshkeda(no-unnamed-recovery): Effect.matchEffect handles failures it does not name",
  "error: [oxlint] src/case-58.ts:3:84: sshkeda(no-fixed-fallbacks): Effect.matchEffect answers every failure with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-59.ts:3:46: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name",
  'error: [oxlint] src/case-59.ts:3:95: sshkeda(no-fixed-fallbacks): Effect.option answers every failure with the fixed value "" and never reads the failure',
  "error: [oxlint] src/case-60.ts:3:47: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name",
  "error: [oxlint] src/case-60.ts:3:91: sshkeda(no-fixed-fallbacks): Effect.option answers every failure with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-61.ts:3:47: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name",
  "error: [oxlint] src/case-61.ts:3:96: sshkeda(no-fixed-fallbacks): Effect.option answers every failure with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-62.ts:1:46: sshkeda(no-fixed-fallbacks): catch answers every rejection with the fixed value null and never reads the failure",
  "error: [oxlint] src/case-63.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-63.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-64.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-64.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure",
  "error: [oxlint] src/case-65.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-65.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-66.ts:3:72: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-66.ts:3:91: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value START_OF_FILE and never reads the failure",
  "error: [oxlint] src/case-67.ts:3:84: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-67.ts:3:103: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure",
  "error: [oxlint] src/case-68.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-68.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value { sessions: [], isReadable: false } and never reads the failure",
  "error: [oxlint] src/case-69.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-69.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value Option.none() and never reads the failure",
  "error: [oxlint] src/case-70.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-70.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value Date.now() and never reads the failure",
  "error: [oxlint] src/case-70.ts:3:80: eslint(no-restricted-properties): 'Date.now' is restricted from being used.",
  "error: [oxlint] src/case-71.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-71.ts:3:65: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value Clock.currentTimeMillis and never reads the failure",
  "error: [oxlint] src/case-72.ts:3:56: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-73.ts:1:1: sshkeda(no-fixed-fallbacks): this file is granted fallsBackToFixedValues, but uses nothing fallsBackToFixedValues allows",
  "error: [oxlint] src/case-73.ts:1:14: sshkeda(no-loose-literal-constants): const run is not in CAPITAL_SNAKE_CASE",
  "error: [oxlint] src/case-74.ts:3:90: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-74.ts:3:109: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value NOTHING_YET and never reads the failure",
  "error: [oxlint] src/case-75.ts:3:7: sshkeda(no-loose-literal-constants): const EMPTY does not end in as const",
  "error: [oxlint] src/case-75.ts:3:78: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-75.ts:3:97: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value EMPTY and never reads the failure",
  "error: [oxlint] src/case-76.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-76.ts:3:80: eslint(require-yield): This generator function does not have `yield`",
  "error: [oxlint] src/case-76.ts:3:102: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-77.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-77.ts:3:69: eslint(require-yield): This generator function does not have `yield`",
  "error: [oxlint] src/case-77.ts:3:80: eslint(no-unused-vars): Parameter 'error' is declared but never used.",
  "error: [oxlint] src/case-77.ts:3:96: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-78.ts:3:46: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name",
  "error: [oxlint] src/case-78.ts:3:59: sshkeda(no-untraced-functions): Effect.fnUntraced is banned",
  "error: [oxlint] src/case-78.ts:3:77: eslint(require-yield): This generator function does not have `yield`",
  'error: [oxlint] src/case-78.ts:3:99: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value "" and never reads the failure',
  "error: [oxlint] src/case-79.ts:3:36: sshkeda(no-unnamed-recovery): Effect.matchCause handles failures it does not name",
  "error: [oxlint] src/case-79.ts:3:79: sshkeda(no-fixed-fallbacks): Effect.matchCause answers every cause with the fixed value 0 and never reads the failure",
  "error: [oxlint] src/case-80.ts:3:46: sshkeda(no-unnamed-recovery): Effect.matchCauseEffect handles failures it does not name",
  "error: [oxlint] src/case-80.ts:3:89: sshkeda(no-fixed-fallbacks): Effect.matchCauseEffect answers every cause with the fixed value [] and never reads the failure",
  "error: [oxlint] src/case-81.ts:3:46: sshkeda(no-unnamed-recovery): Effect.matchCauseEager handles failures it does not name",
  "error: [oxlint] src/case-81.ts:3:88: sshkeda(no-fixed-fallbacks): Effect.matchCauseEager answers every cause with the fixed value false and never reads the failure",
  "error: [oxlint] src/case-82.ts:3:46: sshkeda(no-unnamed-recovery): Effect.matchCauseEffectEager handles failures it does not name",
  "error: [oxlint] src/case-82.ts:3:94: sshkeda(no-fixed-fallbacks): Effect.matchCauseEffectEager answers every cause with the fixed value Effect.void and never reads the failure",
  "error: [oxlint] src/case-83.ts:3:46: sshkeda(no-unnamed-recovery): Effect.matchEager handles failures it does not name",
  "error: [oxlint] src/case-83.ts:3:83: sshkeda(no-fixed-fallbacks): Effect.matchEager answers every failure with the fixed value null and never reads the failure",
  'error: [oxlint] src/typed-catches.ts:3:32: typescript(dot-notation): ["catch"] is better written in dot notation.',
  'error: [oxlint] src/typed-catches.ts:4:71: sshkeda(no-fixed-fallbacks): catch answers every rejection with the fixed value "promise fallback" and never reads the failure',
] as const;

const CASE_NUMBER_DIGITS = 2;

export const fixedFallbacksAreRefused = Task.make({
  name: "check reports fixed fallbacks and leaves named, failure-reading and granted recoveries alone",
  run: Effect.gen(function* () {
    const cases = [...CASES.allowed, ...CASES.refused].map((sample, index) => ({
      file: `src/case-${String(index + 1).padStart(CASE_NUMBER_DIGITS, "0")}.ts`,
      code: typeof sample === "string" ? sample : sample.code,
      granted: typeof sample !== "string" && "granted" in sample,
    }));
    const grants = cases
      .filter(({ granted }) => granted)
      .map(({ file }) => `  "${file}": { permissions: ["fallsBackToFixedValues"] },`);
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ...Object.fromEntries(cases.map(({ file, code }) => [file, code])),
        "src/fixture-globals.d.ts": FIXTURE_TYPES,
        "src/typed-catches.ts": TYPED_CATCHES,
        "node_modules/other/package.json": '{ "name": "other", "types": "index.d.ts" }',
        "node_modules/other/index.d.ts": 'export { Effect } from "effect";',
        "oxlint.config.ts": `import { lintConfig } from "@sshkeda/check";

export default lintConfig({
  "src/fixture-globals.d.ts": { permissions: ["isGeneratedByATool"] },
${grants.join("\n")}
});
`,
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
      diagnostics: [...DIAGNOSTICS],
    });
  }),
});

const COMMAND_FALLBACK = `import type { CommandFailed } from "@sshkeda/task/errors";
import { Effect } from "effect";

export const run = (command: Effect.Effect<void, CommandFailed>) =>
  command.pipe(Effect.catchTag("CommandFailed", () => Effect.void));
`;

const COMMAND_ERROR_SOURCE = `import { Schema } from "effect";

export class CommandFailed extends Schema.TaggedError<CommandFailed>()("CommandFailed", {
  command: Schema.String,
}) {}
`;

export const taskErrorsAreRecognizedInTheirOwnPackage = Task.make({
  name: "fixed fallbacks recognize CommandFailed in the installed package and in a self-reference, and spare a different package's error",
  run: Effect.gen(function* () {
    const declaration = "src/lib/errors/internal/errors.ts";
    const expected = {
      status: 1,
      tasks: { ...OXLINT_PASSED.tasks, oxlint: "failed" },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/recover.ts:5:55: sshkeda(no-fixed-fallbacks): Effect.catchTag answers CommandFailed with the fixed value Effect.void and never reads the failure",
      ],
    };
    const installed = yield* checkOutput({
      selectors: ["oxlint"],
      files: { "src/recover.ts": COMMAND_FALLBACK },
    });
    expect(installed).toEqual(expected);

    const selfReference = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "package.json": {
          name: "@sshkeda/task",
          type: "module",
          exports: { "./errors": `./${declaration}` },
        },
        [declaration]: COMMAND_ERROR_SOURCE,
        "src/recover.ts": COMMAND_FALLBACK,
      },
    });
    expect(selfReference).toEqual(expected);

    const local = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        [declaration]: COMMAND_ERROR_SOURCE,
        "src/recover.ts": COMMAND_FALLBACK.replace(
          "@sshkeda/task/errors",
          "./lib/errors/internal/errors.ts",
        ),
      },
    });
    expect(local).toEqual(OXLINT_PASSED);
  }),
});

const DEPENDENCY_ERRORS = `import type { ContainerError, WebSocketClosed } from "cloud-kit";
import { Effect } from "effect";
import type { LocalFailure } from "./errors.ts";

export const start = (container: Effect.Effect<void, ContainerError>) => container.pipe(Effect.catchTag("ContainerError", () => Effect.void));
export const listen = (socket: Effect.Effect<void, WebSocketClosed>) => socket.pipe(Effect.catchTag("WebSocketClosed", () => Effect.void));
export const own = (work: Effect.Effect<void, LocalFailure>) => work.pipe(Effect.catchTag("LocalFailure", () => Effect.void));
`;

export const dependencyErrorsAreRecognizedByTheirPackage = Task.make({
  name: "fixed fallbacks check an error declared by any installed package, whatever its class is named, leave the project's own errors alone, and count a fallsBackToFixedValues grant as used by a dependency's error",
  run: Effect.gen(function* () {
    const dependency = {
      "node_modules/cloud-kit/package.json": '{ "name": "cloud-kit", "types": "index.d.ts" }',
      "node_modules/cloud-kit/index.d.ts":
        'export declare class ContainerError { readonly _tag: "ContainerError"; }\nexport declare class WebSocketClosed { readonly _tag: "WebSocketClosed"; }\n',
      "src/errors.ts":
        'import { Schema } from "effect";\n\nexport class LocalFailure extends Schema.TaggedError<LocalFailure>()("LocalFailure", {}) {}\n',
    };
    const reported = yield* checkOutput({
      selectors: ["oxlint"],
      files: { ...dependency, "src/recover.ts": DEPENDENCY_ERRORS },
    });
    expect(reported).toEqual({
      status: 1,
      tasks: { ...OXLINT_PASSED.tasks, oxlint: "failed" },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/recover.ts:5:129: sshkeda(no-fixed-fallbacks): Effect.catchTag answers ContainerError with the fixed value Effect.void and never reads the failure",
        "error: [oxlint] src/recover.ts:6:126: sshkeda(no-fixed-fallbacks): Effect.catchTag answers WebSocketClosed with the fixed value Effect.void and never reads the failure",
      ],
    });
    const granted = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        ...dependency,
        "src/recover.ts": DEPENDENCY_ERRORS,
        "oxlint.config.ts": lintConfigSource(
          '{ "src/recover.ts": { permissions: ["fallsBackToFixedValues"] } }',
        ),
      },
    });
    expect(granted).toEqual(OXLINT_PASSED);
  }),
});

const RPC_FALLBACKS = `import { Deferred, Effect } from "effect";
import type { RpcClientError } from "effect/rpc";

export const notify = (
  connection: Deferred.Deferred<string>,
  call: (supervisor: string) => Effect.Effect<void, RpcClientError.RpcClientError>,
) => Deferred.await(connection).pipe(
  Effect.flatMap(call),
  Effect.catchTag("RpcClientError", () => Effect.void),
);

export const sweep = (
  connection: Deferred.Deferred<() => Effect.Effect<readonly string[], RpcClientError.RpcClientError>>,
) => Deferred.await(connection).pipe(
  Effect.flatMap((remoteSweep) => remoteSweep()),
  Effect.catchTag("RpcClientError", () => Effect.succeed([])),
  Effect.asVoid,
);
`;

const DECODE_FALLBACK = `import { Effect, pipe, Schema } from "effect";

const decodePending = Schema.decodeUnknownEffect(Schema.UndefinedOr(Schema.Boolean));

export const isPending = (stored: Effect.Effect<unknown>) => pipe(
  stored,
  Effect.flatMap(decodePending),
  Effect.map((pending) => pending === true),
  Effect.catchTag("SchemaError", () => Effect.succeed(true)),
);
`;

export const fixedFallbacksFollowErrorsIntroducedInAPipe = Task.make({
  name: "fixed fallbacks report RPC and decode errors introduced by an earlier pipe step and recognize grants for them",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/decode.ts": DECODE_FALLBACK,
        "src/decode-granted.ts": DECODE_FALLBACK,
        "src/rpc.ts": RPC_FALLBACKS,
        "src/rpc-granted.ts": RPC_FALLBACKS,
        "oxlint.config.ts": lintConfigSource(`{
  "src/decode-granted.ts": { permissions: ["fallsBackToFixedValues"] },
  "src/rpc-granted.ts": { permissions: ["fallsBackToFixedValues"] },
}`),
      },
    });
    expect(output).toEqual({
      status: 1,
      tasks: { ...OXLINT_PASSED.tasks, oxlint: "failed" },
      diagnostics: [
        "error: [oxlint] ToolExited: oxlint exited with code 1",
        "error: [oxlint] src/decode.ts:9:40: sshkeda(no-fixed-fallbacks): Effect.catchTag answers SchemaError with the fixed value true and never reads the failure",
        "error: [oxlint] src/rpc.ts:9:43: sshkeda(no-fixed-fallbacks): Effect.catchTag answers RpcClientError with the fixed value Effect.void and never reads the failure",
        "error: [oxlint] src/rpc.ts:16:43: sshkeda(no-fixed-fallbacks): Effect.catchTag answers RpcClientError with the fixed value [] and never reads the failure",
      ],
    });
  }),
});

export const dependencyErrorsBehindAnUnnamedManifest = Task.make({
  name: "fixed fallbacks find the package of a dependency's error past a nested package.json with no name, as published packages such as tar ship",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "node_modules/quota-kit/package.json":
          '{ "name": "quota-kit", "type": "module", "exports": { ".": { "types": "./out/errors.d.ts", "default": "./out/errors.js" } } }',
        "node_modules/quota-kit/out/package.json": '{ "type": "module" }',
        "node_modules/quota-kit/out/errors.d.ts":
          'export declare class QuotaError { readonly _tag: "QuotaError"; }\n',
        "node_modules/quota-kit/out/errors.js":
          'export class QuotaError { _tag = "QuotaError"; }\n',
        "src/recover.ts": `import { Effect } from "effect";
import type { QuotaError } from "quota-kit";

export const work = (request: Effect.Effect<number, QuotaError>) => request.pipe(Effect.catchTag("QuotaError", () => Effect.succeed(0)));
`,
      },
    });
    expect(output.diagnostics.filter((line) => line.includes("no-fixed-fallbacks"))).toEqual([
      "error: [oxlint] src/recover.ts:4:118: sshkeda(no-fixed-fallbacks): Effect.catchTag answers QuotaError with the fixed value 0 and never reads the failure",
    ]);
  }),
});
