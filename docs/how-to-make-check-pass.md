# How to Make Check Pass

Fix the cause of each failure and keep the code simple. Use a grant only for an unavoidable exception. [How to Grant a Permission](how-to-grant-a-permission.md) lists each grant.

Check may not catch every violation of these principles. Review your code against this guide.

Each rule serves one of three goals.

## Type-safe

TypeScript knows the true type of every value. Each type has one source, and data from outside the program is checked where it enters.

- Let TypeScript infer types, or derive them from values and schemas you already use. Don't create a schema only to name a type.
- Validate unchecked data with a Schema before treating it as a typed value. A type assertion doesn't validate data.
- Use the known type for data the program made or already checked. Don't decode it again or make it `unknown`.

## Observable

You can see what the program does and why it fails. Every failure has a name and goes to a caller. Risky access is visible and limited.

- Fork only in a file granted `handlesEveryFailure`. Keep the fiber of a fork that can fail and join it with `yield* Fiber.join(fiber)`.
- Wrap a Promise in `Effect.tryPromise` and `yield*` it instead of using `await`.
- Return a fixed value only for the one failure you expect, and name it, as in `Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(""))`. A fixed value from a `catchTag` on an error an installed package declares needs `fallsBackToFixedValues`.
- In a finalizer, log a failed cleanup instead of returning a fixed value, as in `Effect.catchTag("PlatformError", (error) => Effect.logWarning("cleanup failed", error))`.
- Wait for an event instead of retrying. When there is none, grant `pollsWithADeadline`, retry on a schedule such as `Schedule.spaced("100 millis")` and end the wait with a deadline such as `Effect.timeout("5 seconds")`.
- Name errors so they say what went wrong.

### Make program output clear

- Follow Git and uv's style. Say what failed, name the affected file or value and explain the cause.
- Give the reader enough context to choose a fix. Add a fix only when it takes no thought, such as a command to paste and run.
- Report each cause once. Put the main failure first, supporting details below it and internal debugging details in the trace.
- Preserve useful messages from underlying tools, including error codes and exact names.
- Write short, full sentences. Use periods instead of semicolons between sentences.

## Predictable

The code has one shape. Values do not change after they are made. Names stay true when the code changes.

- Design for the current requirement as if you were starting fresh. Delete code the new design doesn't need.
- Use what Effect, Bun or a dependency already provides.
- Write each fact or decision once and derive the rest from it.
- Give each value a name that says what it holds.
- Keep code near the files that use it. Extract shared code when other files need it.
- Read a fact from where a tool states it, such as an error's fields or an exit code, not from text written for people.
- Write a module path as `new URL("worker.ts", import.meta.url)`, so Task can follow it. Don't build it from `import.meta.path` or `import.meta.dir`.
- Write a job that moves through stages as one tagged union, with one case per stage.
- Make Effect state with its effectful constructor, as in `yield* Ref.make(0)` or `yield* Deferred.make<string>()`.
- Hold state that lives as long as the process in a service, and build its layer at the program start.
- Provide each layer where the program starts: in a task's `run`, or in the call that starts the program, such as `BunRuntime.runMain`.
- In a test, provide each case's fakes, such as `TestClock.layer()`, in the `run` of its `Task.make`. A helper may provide only when its result is the whole `run`.
- A provide anywhere inside that `run` passes, even on one step.

## Decide if a rule is worth it

When the user corrects a mistake, consider a rule or a test that prevents it. A rule is worth building when all of these are true:

1. It serves one of the three goals.
2. It removes a way to be wrong and does not add one.
3. One correct way stays.
4. It catches a real problem. Run it on real projects to confirm.

A change that loosens a rule adds a way. Make it only when the rule rejects code that already meets the goal.
