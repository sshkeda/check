import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const existsFailuresAreNotRecovered = Task.make({
  name: "no-exists-recovery refuses recovering the failures of a yielded FileSystem's exists into a success, piped, data-first, after map or as, or through a destructured exists, and leaves other recoveries, other services and other exists methods alone",
  run: checkRuleOutput("existsFailuresAreNotRecovered", [
    {
      rule: "no-exists-recovery",
      valid: [
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.map((found) => !found)); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", (error) => Effect.fail(new Unreadable({ error })))); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", () => Effect.logWarning("unreadable").pipe(Effect.as(false)))); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("Missing", () => Effect.succeed(false))); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.flatMap(read), Effect.catchTag("PlatformError", () => Effect.succeed(false))); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.result); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.readFileString(file).pipe(Effect.option); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* Effect.gen(function* () { return yield* fileSystem.exists(file); }).pipe(Effect.catchTag("PlatformError", () => Effect.succeed(false))); });',
        'import { Effect } from "effect"; export const run = Effect.gen(function* () { const store = yield* Store; return yield* store.exists(key).pipe(Effect.orElseSucceed(() => false)); });',
        'import { Effect, FileSystem } from "effect"; export const check = (fileSystem) => fileSystem.exists(file).pipe(Effect.orElseSucceed(() => false));',
        'import { Effect, FileSystem } from "other"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.option); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return Option.exists(found, (value) => value).pipe(Effect.option); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; const handlers = { PlatformError: () => Effect.succeed(false) }; handlers.PlatformError = (error) => Effect.fail(error); return yield* fileSystem.exists(file).pipe(Effect.catchTags(handlers)); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", Effect.fail)); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTags({ PlatformError: () => Effect.succeed(false), ...handlers })); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTags({ PlatformError: () => Effect.succeed(false), PlatformError: (error) => Effect.fail(error) })); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent(error) { return Effect.fail(error); } return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", absent)); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } function recover(absent) { return fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", absent)); } return yield* recover(handler); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } absent = (error) => Effect.fail(error); return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", absent)); });',
        'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } { const absent = (error) => Effect.fail(error); return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", absent)); } });',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } return yield* fileSystem.exists("f").pipe(Effect.catchTag("PlatformError", absent)); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; const checked = fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", absent)); function absent() { return Effect.succeed(false); } return yield* checked; });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } const recover = absent; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", recover)); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", absent)); }); function absent() { return Effect.succeed(false); }',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } return yield* fileSystem.exists(file).pipe(Effect.catchTags({ PlatformError: absent })); });',
          "Effect.catchTags turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.succeed(false); } return yield* Effect.catch(fileSystem.exists(file), absent); });',
          "Effect.catch turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; function absent() { return Effect.void; } return yield* fileSystem.exists(file).pipe(Effect.catchCause(absent)); });',
          "Effect.catchCause turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", Effect.succeed)); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; const absent = Effect.succeed(false); return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", () => absent)); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; const recover = Effect.catch(() => Effect.succeed(false)); return yield* recover(fileSystem.exists(file)); });',
          "Effect.catch turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* (yield* FileSystem.FileSystem).exists(file).pipe(Effect.option); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", () => Effect.succeedNone)); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTags({ ...handlers, PlatformError: () => Effect.succeed(false) })); });',
          "Effect.catchTags turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem } from "effect"; const TAG = "PlatformError"; const absent = () => Effect.succeed(false); const recover = Effect.catchTag(TAG, absent); export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(recover); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* Effect.catch(() => Effect.succeed(false))(fileSystem.exists(file)); });',
          "Effect.catch turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag("PlatformError", () => Effect.succeed(false))); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.map((found) => !found), Effect.catchTag("PlatformError", () => Effect.succeed(true))); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTag(["PlatformError", "Other"], () => { return Effect.succeed(false); })); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchTags({ PlatformError: () => Effect.succeed(false) })); });',
          "Effect.catchTags turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* Effect.catchTag(fileSystem.exists(file), "PlatformError", () => Effect.succeed(false)); });',
          "Effect.catchTag turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catch(() => Effect.succeed(false))); });',
          "Effect.catch turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.catchCause(() => Effect.void)); });',
          "Effect.catchCause turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.orElseSucceed(() => false)); });',
          "Effect.orElseSucceed turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* Effect.orElseSucceed(fileSystem.exists(file), () => false); });',
          "Effect.orElseSucceed turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.option); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* Effect.option(Effect.as(fileSystem.exists(file), true)); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* pipe(fileSystem.exists(file), Effect.map((found) => !found), Effect.option); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem, pipe } from "effect"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem.FileSystem; return yield* fileSystem.exists(file).pipe(Effect.map((found) => !found)).pipe(Effect.option); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect, FileSystem } from "effect"; export const run = Effect.gen(function* () { const { exists } = yield* FileSystem.FileSystem; return yield* exists(file).pipe(Effect.option); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; import { FileSystem } from "effect/FileSystem"; export const run = Effect.gen(function* () { const fileSystem = yield* FileSystem; return yield* fileSystem.exists(file).pipe(Effect.option); });',
          "Effect.option turns a real failure of exists into an answer; exists already answers false for a missing path",
        ),
      ],
    },
  ]),
});
