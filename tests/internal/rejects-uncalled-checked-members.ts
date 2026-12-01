import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const checkedMembersAreCalledWhereNamed = Task.make({
  name: "no-uncalled-members reports a member whose ban is checked at its call, such as Stream.catchTag, Effect.retry, Stream.retry, Context.Service, Atomics.wait or Number.parseInt, wherever it is stored, passed, returned, exported, bound or wrapped, including by a TypeScript as, satisfies, non-null or instantiation expression, instead of called where it is named, and leaves calls, type positions, other members and lookalikes alone",
  run: checkRuleOutput("checkedMembersAreCalledWhereNamed", [
    {
      rule: "no-uncalled-members",
      valid: [
        'import { Stream } from "effect"; work.pipe(Stream.catchTag((error) => Stream.fail(error)));',
        'import { catchTag } from "effect/Stream"; work.pipe(catchTag("Missing", (cause) => Stream.failCause(cause)));',
        'import * as Effects from "effect"; work.pipe(Effects.Stream.catchTag((error) => Effects.Stream.fail(error)));',
        'import { Effect } from "effect"; work.pipe(Effect.retry(policy), Effect.timeout("1 second"));',
        'import { Effect } from "effect"; const settled = Effect.all(works, { concurrency: 2 });',
        'import { Context } from "effect"; class Store extends Context.Service<Store>()("Store") {}',
        'import { Effect } from "effect"; const work = Effect.succeed(1); const map = Effect.map;',
        'import type { Stream } from "effect"; type Recover = typeof Stream.catchTag;',
        'import { Stream } from "other"; const recover = Stream.catchTag;',
        "const parsed = Number.parseInt(text, 16);",
        'const format = new Intl.DateTimeFormat("en");',
        "const Number = { parseInt: (text: string) => text }; const read = Number.parseInt;",
        "const isFinite = Number.isFinite;",
        'import { retry } from "effect/Effect"; type Retry = typeof retry; const policy: typeof retry | undefined = undefined;',
        'import { Effect } from "effect"; type Retry = typeof Effect.retry; export type { Retry };',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recovery = { recover: Stream.catchTag }; export const recovered = Stream.fail("failure").pipe(recovery.recover(() => Stream.empty));',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const again = Stream.retry;',
          "Stream.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const identity = <Value>(value: Value) => value; const recover = identity(Stream.catchTag);',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; class Recovery extends Error { public static recover = Stream.catchTag; }',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recovery = { recover: Stream.catchTag }; export default recovery;',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = Stream.catchTag;',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const recover = Stream.catchTags;',
          "Stream.catchTags is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const run = () => Stream.catchTag;',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; Stream.catchTag.call(undefined, recover);',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const bound = Stream.catchTag.bind(undefined);',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const handlers = [Stream.catchTag];',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; apply(...[Stream.catchTag]);',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = flag ? Stream.catchTag : Stream.catchTags;',
          "Stream.catchTag is used as a value instead of being called where it is named",
          "Stream.catchTags is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = fallback ?? Stream.catchTag;',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe((0, Stream.catchTag)(() => Stream.empty));',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe(Stream.catchTag!(() => Stream.empty));',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { catchTag } from "effect/Stream"; const recover = catchTag;',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { catchTag } from "effect/Stream"; const handlers = { catchTag };',
          "Stream.catchTag is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.mapError);',
          "Effect.mapError is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const collect = Effect.all; collect(works, { mode: "result" });',
          "Effect.all is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { all } from "effect/Effect"; const collect = all satisfies typeof all;',
          "Effect.all is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const retry = Effect.retry;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const timeouts = { limit: Effect.timeout };',
          "Effect.timeout is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Context } from "effect"; const make = Context.Service;',
          "Context.Service is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { PlatformError } from "effect"; const make = PlatformError.systemError;',
          "PlatformError.systemError is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          "const wait = Atomics.wait;",
          "Atomics.wait is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          "const Format = Intl.DateTimeFormat;",
          "Intl.DateTimeFormat is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry as again } from "effect/Effect"; const hidden = again satisfies typeof again;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry as again } from "effect/Effect"; const identity = <Value>(value: Value) => value; const hidden = identity(again satisfies typeof again);',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry } from "effect/Effect"; const hidden = retry as typeof retry;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry } from "effect/Effect"; const hidden = <typeof retry>retry;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry } from "effect/Effect"; const hidden = retry!;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry } from "effect/Effect"; const hidden = retry<never>;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const hidden = Effect.retry satisfies typeof Effect.retry;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          'import { retry } from "effect/Effect"; export default retry;',
          "Effect.retry is used as a value instead of being called where it is named",
        ),
        withExpectedDiagnostics(
          "const numbers = texts.map(Number.parseInt);",
          "Number.parseInt is used as a value instead of being called where it is named",
        ),
      ],
    },
  ]),
});
