import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect } from "effect";

import { checkOutput } from "../shared/check-output.ts";
import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const getOrElseCanRecoverOneNamedFailure = Task.make({
  name: "Result.getOrElse can recover a named failure and rethrow the other failures unchanged",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/recover.ts": `import { Result, Schema } from "effect";

const isRangeError = Schema.is(Schema.instanceOf(RangeError));
export const recover = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (!isRangeError(failure)) {
      throw failure;
    }
    return 0;
  });
export const discard = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (!isRangeError(failure)) {
      throw new TypeError("Unknown failure");
    }
    return 0;
  });
`,
      },
    });
    expect(
      output.diagnostics.filter((line) => line.includes("sshkeda(no-unnamed-recovery)")),
    ).toEqual([
      "error: [oxlint] src/recover.ts:12:3: sshkeda(no-unnamed-recovery): Result.getOrElse handles failures it does not name",
    ]);
  }),
});

export const getOrElseCanRecoverANamedFailureInEitherBranchOrder = Task.make({
  name: "Result.getOrElse can recover a named failure in the branch its test enters, and still refuses a handler where any path returns for a failure it does not name",
  run: Effect.gen(function* () {
    const output = yield* checkOutput({
      selectors: ["oxlint"],
      files: {
        "src/recover.ts": `import { Result, Schema } from "effect";

const isRangeError = Schema.is(Schema.instanceOf(RangeError));
export const recover = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (isRangeError(failure)) {
      return 0;
    }
    throw failure;
  });
export const recoverWithElse = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (isRangeError(failure)) {
      return 0;
    } else {
      throw failure;
    }
  });
export const fallThrough = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (isRangeError(failure)) {
      failure.message = "range";
    }
    return 0;
  });
export const endWithoutRethrow = (result: Result.Result<number | undefined, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (isRangeError(failure)) {
      return 0;
    }
  });
export const rethrowAnotherFailure = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (isRangeError(failure)) {
      return 0;
    }
    throw new TypeError("Unknown failure");
  });
export const negatedWithElse = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    if (!isRangeError(failure)) {
      return 1;
    } else {
      throw failure;
    }
  });
export const rethrowWithoutANamedTest = (result: Result.Result<number, unknown>) =>
  Result.getOrElse(result, (failure) => {
    throw failure;
  });
`,
      },
    });
    expect(
      output.diagnostics.filter((line) => line.includes("sshkeda(no-unnamed-recovery)")),
    ).toEqual([
      "error: [oxlint] src/recover.ts:20:3: sshkeda(no-unnamed-recovery): Result.getOrElse handles failures it does not name",
      "error: [oxlint] src/recover.ts:27:3: sshkeda(no-unnamed-recovery): Result.getOrElse handles failures it does not name",
      "error: [oxlint] src/recover.ts:33:3: sshkeda(no-unnamed-recovery): Result.getOrElse handles failures it does not name",
      "error: [oxlint] src/recover.ts:40:3: sshkeda(no-unnamed-recovery): Result.getOrElse handles failures it does not name",
      "error: [oxlint] src/recover.ts:48:3: sshkeda(no-unnamed-recovery): Result.getOrElse handles failures it does not name",
    ]);
  }),
});

export const unnamedRecoveriesNeedAGrant = Task.make({
  name: "no-unnamed-recovery refuses every operation that turns a failure it does not name into a success, a boolean or a value, in Effect, Stream, Channel, Layer, Sink, Fiber and Pull, whatever the handler returns and however it is imported, wrapped or aliased, and leaves recovery by name, mapping, tapping, observing and other modules alone",
  run: checkRuleOutput("unnamedRecoveriesNeedAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Effect } from "effect"; work.pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)));',
        'import { Effect } from "effect"; work.pipe(Effect.catchTags({ NotFound: () => Effect.void }));',
        'import { Effect } from "effect"; work.pipe(Effect.catchReason("Failure", "NotFound", () => Effect.void));',
        'import { Effect } from "effect"; work.pipe(Effect.mapError((error) => new Wrapped({ error })));',
        'import { Effect } from "effect"; work.pipe(Effect.tapError(report), Effect.tapCause(report), Effect.tapDefect(report));',
        'import { Effect } from "effect"; work.pipe(Effect.onExit(report), Effect.ensuring(cleanup), Effect.onError(report));',
        'import { Effect } from "effect"; work.pipe(Effect.timeout("1 second"), Effect.retry(policy));',
        'import { Fiber } from "effect"; export const joined = (fiber) => Fiber.join(fiber);',
        'import { Stream } from "effect"; work.pipe(Stream.catchTag("NotFound", () => Stream.empty));',
        'import { Effect } from "other"; work.pipe(Effect.catch(() => Effect.void), Effect.exit);',
        'import type { Effect } from "effect"; type Outcome = typeof Effect.exit;',
        'import { type exit } from "effect/Effect"; type Outcome = typeof exit;',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.catch((error) => Effect.fail(error)));',
          "Effect.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const succeeded = Effect.isSuccess(work);',
          "Effect.isSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { isFailure } from "effect/Effect"; export const failed = work.pipe(isFailure);',
          "Effect.isFailure handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = () => Stream.empty; export const recovered = Stream.fail("failure").pipe(Stream.catch(() => recover()));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const recovered = Stream.fail("failure").pipe(Stream.catch(() => { const fallback = Stream.empty; return fallback; }));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = () => Stream.empty; export const recovered = Stream.fail("failure").pipe(Stream.catch((error) => (error.length > 0 ? recover() : Stream.fail(error))));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.matchEffect({ onFailure: () => Effect.succeed(0), onSuccess: Effect.succeed }));',
          "Effect.matchEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.matchCauseEffect({ onFailure: () => Effect.void, onSuccess: () => Effect.void }));',
          "Effect.matchCauseEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const outcome = Effect.exit(work);',
          "Effect.exit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.runPromiseExit(work);',
          "Effect.runPromiseExit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect.ignore);',
          "Effect.ignore handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.partition(items, check);',
          "Effect.partition handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.race(first, second);',
          "Effect.race handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Fiber } from "effect"; export const awaited = (fiber) => Fiber.await(fiber);',
          "Fiber.await handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Pull } from "effect"; Pull.matchEffect(pull, handlers);',
          "Pull.matchEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; const live = make.pipe(Layer.catchCause(() => fallback));',
          "Layer.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Sink } from "effect"; const sink = make.pipe(Sink.orElse(() => fallback));',
          "Sink.orElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; work.pipe(Channel.catchIf(isMissing, recover));',
          "Channel.catchIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { exit as outcome } from "effect/Effect"; const settled = outcome(work);',
          "Effect.exit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import * as Effect from "effect/Effect"; work.pipe(Effect.result);',
          "Effect.result handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import * as Library from "effect"; work.pipe(Library.Effect.sandbox);',
          "Effect.sandbox handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; work.pipe(Effect["match"]({ onFailure: () => 0, onSuccess: () => 1 }));',
          "Effect.match handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const hidden = Effect.exit satisfies typeof Effect.exit;',
          "Effect.exit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { catch as recover, empty, fail } from "effect/Stream"; const hidden = recover satisfies typeof recover; export const recovered = fail("failure").pipe(hidden(() => empty));',
          "Stream.catch handles failures it does not name",
        ),
      ],
    },
  ]),
});

export const unnamedRecoveriesInStreamsChannelsLayersAndSinks = Task.make({
  name: "no-unnamed-recovery refuses catch-alls and predicate recoveries in Stream, Channel, Layer and Sink, imported directly, by namespace or spread into a call",
  run: checkRuleOutput("unnamedRecoveriesInStreamsChannelsLayersAndSinks", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Stream } from "effect"; work.pipe(Stream.catchTags({ NotFound: () => Stream.empty }));',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe(Stream.catch(() => Stream.empty));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = () => Stream.empty; export const recovered = Stream.fail("failure").pipe(Stream.catch(() => recover()));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const recovered = Stream.fail("failure").pipe(Stream.catch(() => { const fallback = Stream.empty; return fallback; }));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = () => Stream.empty; export const recovered = Stream.fail("failure").pipe(Stream.catch((error) => (error.length > 0 ? recover() : Stream.fail(error))));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recover = () => Stream.empty; export const recovered = Stream.fail("failure").pipe(Stream.catch(recover));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; const recovery = { recover: Stream.catch };',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const recover = () => Effect.void; export const recovered = Effect.fail("failure").pipe(Effect.catch(() => recover()));',
          "Effect.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { catch as recover, empty, fail } from "effect/Stream"; const hidden = recover satisfies typeof recover; export const recovered = fail("failure").pipe(hidden(() => empty));',
          "Stream.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { catchCause } from "effect/Stream"; work.pipe(catchCause(...handlers));',
          "Stream.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe(Stream.catchDefect(() => Stream.empty));',
          "Stream.catchDefect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; work.pipe(Stream.catchIf(isMissing, () => Stream.empty));',
          "Stream.catchIf handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; work.pipe(Channel.catch(() => Channel.empty));',
          "Channel.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import * as Channel from "effect/Channel"; work.pipe(Channel.catchCauseFilter(isMissing, recover));',
          "Channel.catchCauseFilter handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; const live = make.pipe(Layer.catch(() => fallback));',
          "Layer.catch handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Layer } from "effect"; const live = make.pipe(Layer.catchCause(() => fallback));',
          "Layer.catchCause handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Sink } from "effect"; const sink = make.pipe(Sink.orElse(() => fallback));',
          "Sink.orElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { catch as recover } from "effect/Sink"; export const sink = make.pipe(recover(() => fallback));',
          "Sink.catch handles failures it does not name",
        ),
      ],
    },
  ]),
});

export const failuresAsResultsNeedAGrant = Task.make({
  name: "no-failures-as-results refuses Effect.all collecting failures as results and Effect.all given options it can't read, and leaves the default mode, other options and other modules alone",
  run: checkRuleOutput("failuresAsResultsNeedAGrant", [
    {
      rule: "no-failures-as-results",
      valid: [
        'import { Effect } from "effect"; Effect.all(works);',
        'import { Effect } from "effect"; Effect.all(works, { concurrency: "unbounded", discard: true });',
        'import { Effect } from "effect"; Effect.all(works, { mode: "default" });',
        'import { Effect } from "effect"; Effect.all(works, { ["concurrency"]: 2, "discard": true });',
        'import { all } from "effect/Effect"; all(works, { concurrency: 2 });',
        'import { Effect } from "other"; Effect.all(works, { mode: "result" });',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.all(works, { mode: "result" });',
          "Effect.all turns each failure into a result",
        ),
        withExpectedDiagnostics(
          'import { all } from "effect/Effect"; all(works, { concurrency: 2, mode });',
          "Effect.all turns each failure into a result",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.all(works, options);',
          "Effect.all is given options that are not written inline",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; Effect.all(works, { ...options });',
          "Effect.all is given options that are not written inline",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; const MODE = "mode"; export const recovered = Effect.all([Effect.fail("failure")], { [MODE]: "result" }).pipe(Effect.asVoid);',
          "Effect.all is given options that are not written inline",
        ),
      ],
    },
  ]),
});

export const failureBearingValuesNeedAGrant = Task.make({
  name: "no-unnamed-recovery refuses operations that turn a failure into an outcome value or replace a Result failure, and allows first-to-finish races and explicit outcome branches",
  run: checkRuleOutput("failureBearingValuesNeedAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Effect } from "effect"; export const raced = Effect.raceFirst(Effect.fail("failure"), Effect.void);',
        'import { Effect } from "effect"; export const raced = Effect.raceAllFirst([Effect.fail("failure"), Effect.void]);',
        'import { Option } from "effect"; export const value = Option.getOrElse(Option.none(), () => "fallback");',
        'import { Result } from "effect"; export const chosen = (result) => Result.match(result, { onFailure: () => "fallback", onSuccess: () => "ok" });',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Result } from "effect"; export const success = (result) => Result.getSuccess(result);',
          "Result.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect"; export const recovered = (result) => Result.orElse(result, () => Result.succeed("fallback"));',
          "Result.orElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { getOrElse } from "effect/Result"; export const recovered = (result) => getOrElse(result, () => "fallback");',
          "Result.getOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const program = Effect.fail("failure").pipe(Effect.exit, Effect.asVoid);',
          "Effect.exit handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const program = Effect.result(Effect.fail("failure")).pipe(Effect.asVoid);',
          "Effect.result handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const program = Effect.fail("failure").pipe(Effect.matchEffect({ onFailure: () => Effect.void, onSuccess: () => Effect.void }));',
          "Effect.matchEffect handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const program = Effect.fail("failure").pipe(Effect.match({ onFailure: () => "fallback", onSuccess: () => "value" }));',
          "Effect.match handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Result } from "effect"; export const program = Effect.fail("failure").pipe(Effect.result, Effect.map((result) => Result.getOrElse(result, () => "fallback")));',
          "Effect.result handles failures it does not name",
          "Result.getOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const program = Stream.fail("failure").pipe(Stream.result, Stream.runDrain);',
          "Stream.result handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const program = Effect.fail("failure").pipe(Effect.flip, Effect.asVoid);',
          "Effect.flip handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Schedule } from "effect"; export const recovered = Effect.fail("failure").pipe(Effect.repeatOrElse(Schedule.recurs(0), () => Effect.succeed(0)));',
          "Effect.repeatOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const raced = Effect.race(Effect.fail("failure"), Effect.void);',
          "Effect.race handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const raced = Effect.raceAll([Effect.fail("failure"), Effect.void]);',
          "Effect.raceAll handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const streamed = Stream.race(Stream.fail("failure"), Stream.make("fallback")).pipe(Stream.runDrain);',
          "Stream.race handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const streamed = Stream.raceAll(Stream.fail("failure"), Stream.make("fallback"));',
          "Stream.raceAll handles failures it does not name",
        ),
      ],
    },
  ]),
});

export const synchronousRecoveriesNeedAGrant = Task.make({
  name: "synchronous recovery rules follow Effect imports and honor handlesEveryFailure",
  run: checkRuleOutput("synchronousRecoveriesNeedAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        `const local = {
  getOrElse: () => "fallback",
  getOrNull: () => null,
  getOrUndefined: () => "value",
  getSuccess: () => "success",
  orElse: () => "other",
  liftThrowable: () => "value",
};
export const values = [
  local.getOrElse(), local.getOrNull(), local.getOrUndefined(),
  local.getSuccess(), local.orElse(), local.liftThrowable(),
];`,
        {
          code: 'import { Result } from "effect";\n\nexport const value = Result.getOrNull(Result.fail("failure"));',
          grant: { permissions: ["handlesEveryFailure"] },
        },
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Result } from "effect";\n\nexport const value = Result.getOrNull(Result.fail("failure"));',
          "Result.getOrNull handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Result } from "effect";\n\nexport const value = (result: Result.Result<string, string>) => Result.getOrUndefined(result);',
          "Result.getOrUndefined handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Exit } from "effect";\n\nexport const value = Exit.getSuccess(Exit.fail("failure"));',
          "Exit.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Option, Result } from "effect";\n\nexport const value = Option.getSuccess(Result.fail("failure"));',
          "Option.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Option } from "effect";\n\nexport const read = Option.liftThrowable((url: string) => new URL(url));',
          "Option.liftThrowable handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { liftThrowable as lift } from "effect/UndefinedOr";\n\nexport const read = lift((url: string) => new URL(url));',
          "UndefinedOr.liftThrowable handles failures it does not name",
        ),
      ],
    },
  ]),
});

export const timeoutsPassWithoutAGrant = Task.make({
  name: "no-unnamed-recovery leaves timeouts alone, since they handle only the deadline and keep every failure",
  run: checkRuleOutput("timeoutsPassWithoutAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Effect } from "effect"; export const bounded = (work) => work.pipe(Effect.timeout("1 second"));',
        'import { Effect } from "effect"; export const bounded = (work) => work.pipe(Effect.timeoutOption("1 second"));',
        'import { Effect } from "effect"; export const bounded = (work) => Effect.timeoutOrElse(work, { duration: "1 second", orElse: () => Effect.void });',
        'import { Stream } from "effect"; export const bounded = (stream) => stream.pipe(Stream.timeoutOrElse({ duration: "1 second", orElse: () => Stream.empty }));',
        'import { timeoutOption } from "effect/Effect"; export const bounded = (work) => timeoutOption(work, "1 second");',
      ],
      invalid: [],
    },
  ]),
});

export const failuresStoredOrObservedNeedAGrant = Task.make({
  name: "no-unnamed-recovery refuses every operation that runs work and stores or hands over its outcome, so a failure ends up in a Deferred, a Queue, a PubSub, an observer or a polled Exit instead of failing the caller, including a fiber's or runtime's outcome members read through a typed receiver or destructured",
  run: checkRuleOutput("failuresStoredOrObservedNeedAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Deferred, Effect } from "effect"; export const settled = (deferred) => Effect.flatMap(Deferred.await(deferred), Effect.succeed);',
        'import { Deferred } from "effect"; export const finished = (deferred) => Deferred.succeed(deferred, 1);',
        'import { Queue } from "effect"; export const next = (queue) => Queue.take(queue);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Deferred, Effect } from "effect"; export const recovered = Effect.gen(function* () { const deferred = yield* Deferred.make(); return yield* Deferred.complete(deferred, Effect.fail("failure")); });',
          "Deferred.complete handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Deferred, Effect } from "effect"; export const recovered = Effect.gen(function* () { const deferred = yield* Deferred.make(); return yield* Deferred.into(Effect.fail("failure"), deferred); });',
          "Deferred.into handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Queue } from "effect"; export const recovered = Effect.gen(function* () { const queue = yield* Queue.unbounded(); return yield* Queue.into(Effect.fail("failure"), queue); });',
          "Queue.into handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Queue, Stream } from "effect"; export const recovered = Effect.gen(function* () { const queue = yield* Queue.unbounded(); yield* Stream.runIntoQueue(Stream.fail("failure"), queue); });',
          "Stream.runIntoQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel } from "effect"; export const fed = (channel, queue) => Channel.runIntoQueue(channel, queue);',
          "Channel.runIntoQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const queued = (stream) => Stream.toQueue(stream, { capacity: 1 });',
          "Stream.toQueue handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const published = (stream, pubsub) => Stream.runIntoPubSub(stream, pubsub);',
          "Stream.runIntoPubSub handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Queue } from "effect"; export const polled = (queue) => Queue.poll(queue);',
          "Queue.poll handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { takeUnsafe } from "effect/Queue"; export const taken = (queue) => takeUnsafe(queue);',
          "Queue.takeUnsafe handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Exit, Result } from "effect"; export const recovered = Effect.gen(function* () { const fiber = yield* Effect.forkChild(Effect.fail("failure")); const exit = yield* Effect.callback((resume) => { fiber.addObserver((value) => { resume(Effect.succeed(value)); }); }); return Result.match(Exit.filterValue(exit), { onFailure: () => "fallback", onSuccess: () => "ok" }); });',
          "Effect.forkChild handles failures it does not name",
          "addObserver handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Exit, Option } from "effect"; export const recovered = Effect.gen(function* () { const fiber = yield* Effect.forkChild(Effect.fail("failure")); yield* Effect.yieldNow; const exit = fiber.pollUnsafe(); return exit === undefined ? "pending" : Option.getOrElse(Exit.getSuccess(exit), () => "fallback"); });',
          "Effect.forkChild handles failures it does not name",
          "pollUnsafe handles failures it does not name",
          "Exit.getSuccess handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const observed = (record) => { const { addObserver } = Effect.runFork(work); return addObserver(record); };',
          "addObserver handles failures it does not name",
          "Effect.runFork handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const settled = (record) => Effect.runCallback(work, { onExit: record });',
          "Effect.runCallback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          "export const settled = (runtime, work) => runtime.runPromiseExit(work);",
        ),
        withExpectedDiagnostics(
          'export const settled = (runtime, work) => runtime["runSyncExit"](work);',
        ),
      ],
    },
  ]),
});

export const failuresLeavingTheCallerNeedAGrant = Task.make({
  name: "no-unnamed-recovery refuses forking work, whose failure no longer fails the caller, and every runner that hands a failure to JavaScript as a rejection, a throw or an observed fiber, including a runtime's runner members and the fiber collections' runners, and leaves observers of work that still fails its caller alone",
  run: checkRuleOutput("failuresLeavingTheCallerNeedAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Deferred, Effect } from "effect"; export const signalled = (done, work) => work.pipe(Effect.onExit((exit) => Deferred.succeed(done, exit)));',
        'import { Deferred, Effect } from "effect"; export const signalled = (done, work) => work.pipe(Effect.tapCause(() => Deferred.succeed(done, "fallback")));',
        'import { Effect } from "effect"; export const stopped = (work) => work.pipe(Effect.ensuring(Effect.log("stopped")));',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Deferred, Effect, Exit, Result } from "effect"; export const recovered = Effect.gen(function* () { const done = yield* Deferred.make(); yield* Effect.forkChild(Effect.fail("failure").pipe(Effect.onExit((exit) => Deferred.succeed(done, exit)))); const exit = yield* Deferred.await(done); return Result.getOrElse(Exit.filterValue(exit), () => "fallback"); });',
          "Effect.forkChild handles failures it does not name",
          "Result.getOrElse handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Deferred, Effect } from "effect"; export const recovered = Effect.gen(function* () { const done = yield* Deferred.make(); yield* Effect.forkChild(Effect.fail("failure").pipe(Effect.tapCause(() => Deferred.succeed(done, "fallback")))); return yield* Deferred.await(done); });',
          "Effect.forkChild handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const background = (work) => work.pipe(Effect.forkScoped);',
          "Effect.forkScoped handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { forkIn } from "effect/Effect"; export const background = (work, scope) => forkIn(work, scope);',
          "Effect.forkIn handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const recover = () => Effect.runPromise(Effect.fail("failure")).catch(() => "fallback");',
          "Effect.runPromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const recovered = Effect.promise(() => Effect.runPromise(Effect.fail("failure")).catch(() => "fallback"));',
          "Effect.runPromise handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const recover = () => { try { return Effect.runSync(Effect.fail("failure")); } catch { return "fallback"; } };',
          "Effect.runSync handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect } from "effect"; export const started = (context, work) => [Effect.runForkWith(context)(work), Effect.runPromiseWith(context)(work), Effect.runSyncWith(context)(work)];',
          "Effect.runForkWith handles failures it does not name",
          "Effect.runPromiseWith handles failures it does not name",
          "Effect.runSyncWith handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'export const recover = (runtime, work) => runtime.runPromise(work).catch(() => "fallback");',
        ),
        withExpectedDiagnostics(
          'export const recover = (runtime, work) => { const { runSync } = runtime; try { return runSync(work); } catch { return "fallback"; } };',
        ),
        withExpectedDiagnostics("export const started = (runtime, work) => runtime.runFork(work);"),
        withExpectedDiagnostics(
          'import { FiberSet } from "effect"; export const background = (set, work) => FiberSet.run(set, work);',
          "FiberSet.run handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { FiberMap, FiberHandle } from "effect"; export const runners = (map, handle) => [FiberMap.runtime(map), FiberHandle.runtimePromise(handle)];',
          "FiberMap.runtime handles failures it does not name",
          "FiberHandle.runtimePromise handles failures it does not name",
        ),
      ],
    },
  ]),
});

export const workRunApartFromItsCallerNeedsAGrant = Task.make({
  name: "no-unnamed-recovery refuses every operation that runs work apart from its caller, so the work's failure reaches the caller only if nothing ends the run first: stream and channel callbacks, pools that acquire in the background, conversions of a stream into a JavaScript iterable or readable stream, and main runners, however a runner is imported or reached, and leaves observers of work that still fails its caller alone",
  run: checkRuleOutput("workRunApartFromItsCallerNeedsAGrant", [
    {
      rule: "no-unnamed-recovery",
      valid: [
        'import { Effect } from "effect"; export const observed = (report) => Effect.fail("failure").pipe(Effect.onExit(report), Effect.tapCause(report), Effect.tapError(report), Effect.ensuring(Effect.void));',
        'import { Layer } from "effect"; export const launched = (layer) => Layer.launch(layer);',
        'import { Stream } from "effect"; export const read = (iterable, onError) => Stream.fromAsyncIterable(iterable, onError);',
      ],
      invalid: [
        withExpectedDiagnostics(
          'import { Effect, Queue, Stream } from "effect"; export const recovered = Stream.callback((queue) => Stream.runForEach(Stream.fail("failure"), (value) => Queue.offer(queue, value)).pipe(Effect.tapCause(() => Queue.end(queue)))).pipe(Stream.runCollect);',
          "Stream.callback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Channel, Effect, Queue } from "effect"; export const recovered = Channel.callback((queue) => Effect.fail("failure").pipe(Effect.tapCause(() => Queue.end(queue)))).pipe(Channel.runCollect);',
          "Channel.callback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Queue, Stream } from "effect"; export const recovered = Stream.callback((queue) => Effect.fail("failure").pipe(Effect.ensuring(Queue.end(queue)))).pipe(Stream.runCollect);',
          "Stream.callback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Effect, Queue, Stream } from "effect"; export const recovered = Stream.callback((queue) => Effect.gen(function* () { yield* Queue.end(queue); return yield* Effect.fail("failure"); })).pipe(Stream.runCollect);',
          "Stream.callback handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { callbackArray } from "effect/Channel"; export const bridged = (register) => callbackArray(register);',
          "Channel.callbackArray handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Deferred, Effect, Pool } from "effect"; export const recovered = Effect.scoped(Effect.gen(function* () { const done = yield* Deferred.make(); yield* Pool.make({ acquire: Effect.fail("failure").pipe(Effect.tapCause(() => Deferred.succeed(done, "fallback"))), size: 1 }); return yield* Deferred.await(done); }));',
          "Pool.make handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Deferred, Effect, Pool } from "effect"; export const recovered = Effect.scoped(Effect.gen(function* () { const done = yield* Deferred.make(); yield* Pool.makeWithTTL({ acquire: Effect.fail("failure").pipe(Effect.ensuring(Deferred.succeed(done, "fallback"))), min: 1, max: 1, timeToLive: "1 second" }); return yield* Deferred.await(done); }));',
          "Pool.makeWithTTL handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { BunRuntime } from "@effect/platform-bun"; import { Effect } from "effect"; export const recovered = Effect.callback((resume) => { BunRuntime.runMain(Effect.fail("failure"), { disableErrorReporting: true, teardown: (_exit, onExit) => { resume(Effect.succeed("fallback")); onExit(0); } }); });',
          "runMain handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { runMain as start } from "@effect/platform-node/NodeRuntime"; export const started = (program) => start(program);',
          "runMain from @effect/platform-node/NodeRuntime handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { BunRuntime } from "@effect/platform-bun"; const { runMain } = BunRuntime; export const started = (program) => runMain(program);',
          "runMain handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Runtime } from "effect"; export const runMain = Runtime.makeRunMain(({ fiber }) => fiber);',
          "Runtime.makeRunMain handles failures it does not name",
        ),
        withExpectedDiagnostics(
          'import { Stream } from "effect"; export const iterated = (stream) => [Stream.toAsyncIterable(stream), Stream.toReadableStream(stream)];',
          "Stream.toAsyncIterable handles failures it does not name",
          "Stream.toReadableStream handles failures it does not name",
        ),
      ],
    },
  ]),
});
