import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const promiseCombinatorsAreRejected = Task.make({
  name: "no-promise-combinators reports Promise.all, Promise.allSettled, Promise.race and Promise.any called or used as a value, by dot, string key or optional chain, on the global Promise, through window, self, globalThis or global, a constant alias or a subclass, each destructured member once, and the Promise constructor exported by default, by name or as a constant",
  run: checkRuleOutput("promiseCombinatorsAreRejected", [
    {
      rule: "no-promise-combinators",
      valid: [],
      invalid: [
        withExpectedDiagnostics("Promise.all(work);", "Promise.all is used"),
        withExpectedDiagnostics("Promise.allSettled(work);", "Promise.allSettled is used"),
        withExpectedDiagnostics("Promise.race(work);", "Promise.race is used"),
        withExpectedDiagnostics("Promise.any(work);", "Promise.any is used"),
        withExpectedDiagnostics("const joined = [work].map(Promise.all);", "Promise.all is used"),
        withExpectedDiagnostics("const join = Promise.all;", "Promise.all is used"),
        withExpectedDiagnostics('Promise["race"](work);', "Promise.race is used"),
        withExpectedDiagnostics("Promise?.all(work);", "Promise.all is used"),
        withExpectedDiagnostics("Promise.all?.(work);", "Promise.all is used"),
        withExpectedDiagnostics("window.Promise.all(work);", "Promise.all is used"),
        withExpectedDiagnostics("self.Promise.race(work);", "Promise.race is used"),
        withExpectedDiagnostics("globalThis.Promise.any(work);", "Promise.any is used"),
        withExpectedDiagnostics(
          'global["Promise"].allSettled(work);',
          "Promise.allSettled is used",
        ),
        withExpectedDiagnostics("const Native = Promise; Native.all(work);", "Promise.all is used"),
        withExpectedDiagnostics(
          "const Native = window.Promise; Native.race(work);",
          "Promise.race is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> {} Pending.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics("const { all } = Promise; all(work);", "Promise.all is used"),
        withExpectedDiagnostics(
          "const { race: first } = window.Promise; first(work);",
          "Promise.race is used",
        ),
        withExpectedDiagnostics("export default Promise;", "the Promise constructor is exported"),
        withExpectedDiagnostics(
          "const NativePromise = Promise; export { NativePromise };",
          "the Promise constructor is exported",
        ),
        withExpectedDiagnostics(
          "export const NativePromise = Promise;",
          "the Promise constructor is exported",
        ),
      ],
    },
  ]),
});

export const otherPromiseUsesAndLookalikesPass = Task.make({
  name: "no-promise-combinators passes a local object or class named Promise, a parameter named Promise, a local window, other members of the containers, Promise.resolve, Promise.reject, Promise.withResolvers, new Promise, instanceof Promise, Promise.resolve bound to Promise, Promise in a type, Effect.all, Effect.raceFirst, Stream.race, all or race on another object, and an ambient class that extends Promise",
  run: checkRuleOutput("otherPromiseUsesAndLookalikesPass", [
    {
      rule: "no-promise-combinators",
      valid: [
        "const Promise = { all: () => 1 }; Promise.all();",
        "class Promise { static all() { return 1; } } Promise.all();",
        "const run = (Promise: { all: () => number }) => Promise.all();",
        "const window = { Promise: { all: () => 1 } }; window.Promise.all();",
        "window.fetch(url); globalThis.queueMicrotask(task);",
        "Promise.resolve(1);",
        "Promise.reject(failure);",
        "Promise.withResolvers();",
        "const pending = new Promise((resolve) => resolve(1));",
        "const isPending = value instanceof Promise;",
        "const resolve = Promise.resolve.bind(Promise);",
        "const pending: Promise<number> = later;",
        "type Constructor = typeof Promise;",
        "type Joined = ReturnType<typeof Promise.all>;",
        'import { Effect, Stream } from "effect"; Effect.all([work]); Effect.raceFirst(left, right); Stream.make(1).pipe(Stream.race(other));',
        "tasks.all(); tasks.race();",
        {
          code: "export declare class Pending extends Promise<number> {}",
          filename: "pending.d.ts",
        },
      ],
      invalid: [],
    },
  ]),
});

export const combinatorsReachedThroughSuperASubclassOrAHiddenNameAreRejected = Task.make({
  name: "no-promise-combinators reports a combinator reached through super in a static method, static property or static block of a Promise subclass, through a subclass or its child that does not define that static member at run time, through the inner name of a class expression, and through Promise or window when a type parameter or type alias has the same name",
  run: checkRuleOutput("combinatorsReachedThroughSuperASubclassOrAHiddenNameAreRejected", [
    {
      rule: "no-promise-combinators",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static join(work: Promise<number>[]) { return super.all(work); } }",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static join = (work: Promise<number>[]) => super.race(work); }",
          "Promise.race is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static { super.any(work); } }",
          "Promise.any is used",
        ),
        withExpectedDiagnostics(
          "class Base extends Promise<number> {} class Pending extends Base { static join(work: Promise<number>[]) { return super.all(work); } }",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static all(work: Promise<number>[]) { return super.all(work); } } Pending.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static join() { return 1; } } Pending.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static race = collect; } class Child extends Pending {} Child.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { declare static all: typeof collect; } Pending.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "const Pending = class Inner extends Promise<number> { static join(work: Promise<number>[]) { return Inner.all(work); } };",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "function join<Promise>(work: Iterable<Promise>) { return Promise.all(work); }",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "function join<window>(work: Iterable<number>) { return window.Promise.all(work); }",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "type Promise = number; Promise.race(work);",
          "Promise.race is used",
        ),
      ],
    },
  ]),
});

export const ownStaticMembersAndInstanceSuperPass = Task.make({
  name: "no-promise-combinators passes super in an instance method of a Promise subclass, a static method, static property or static accessor that a Promise subclass defines for itself, the same member reached through a child class or through super from a child, and that member destructured from the subclass",
  run: checkRuleOutput("ownStaticMembersAndInstanceSuperPass", [
    {
      rule: "no-promise-combinators",
      valid: [
        "class Pending extends Promise<number> { join(work: Promise<number>[]) { return super.all(work); } }",
        "class Pending extends Promise<number> { static all(work: Promise<number>[]) { return collect(work); } } Pending.all(work);",
        "class Pending extends Promise<number> { static race = (work: Promise<number>[]) => collect(work); } Pending.race(work);",
        "class Pending extends Promise<number> { static get any() { return collect; } } Pending.any(work);",
        'class Pending extends Promise<number> { static ["allSettled"] = collect; } Pending.allSettled(work);',
        "class Pending extends Promise<number> { static all(work: Promise<number>[]) { return collect(work); } } class Child extends Pending {} Child.all(work);",
        "class Base extends Promise<number> { static all(work: Promise<number>[]) { return collect(work); } } class Pending extends Base { static join(work: Promise<number>[]) { return super.all(work); } }",
        "class Pending extends Promise<number> { static all = collect; } const { all } = Pending; all(work);",
      ],
      invalid: [],
    },
  ]),
});

export const eachExportedBindingIsResolvedByItself = Task.make({
  name: "no-promise-combinators reports a destructured export that binds the Promise constructor, reports a destructured and exported combinator once as a combinator, and passes a destructured export of another member and a type-only export of a constant alias",
  run: checkRuleOutput("eachExportedBindingIsResolvedByItself", [
    {
      rule: "no-promise-combinators",
      valid: [
        "export const { name: promiseName } = Promise;",
        "const NativePromise = Promise; export type { NativePromise };",
        "const NativePromise = Promise; export { type NativePromise };",
      ],
      invalid: [
        withExpectedDiagnostics(
          "export const { Promise: NativePromise } = window;",
          "the Promise constructor is exported",
        ),
        withExpectedDiagnostics("export const { all } = Promise;", "Promise.all is used"),
      ],
    },
  ]),
});

export const destructuringOutsideADeclarationIsRejected = Task.make({
  name: "no-promise-combinators reports a combinator destructured from Promise once in a default parameter, in an assignment and with a default value",
  run: checkRuleOutput("destructuringOutsideADeclarationIsRejected", [
    {
      rule: "no-promise-combinators",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          "function join({ all } = Promise) { return all.call(Promise, []); }",
          "Promise.all is used",
        ),
        withExpectedDiagnostics("let join; ({ all: join } = Promise);", "Promise.all is used"),
        withExpectedDiagnostics(
          "const { race = collect } = Promise; race(work);",
          "Promise.race is used",
        ),
      ],
    },
  ]),
});

export const combinatorsReachedThroughAConstantKeyOrANestedPatternAreRejected = Task.make({
  name: "no-promise-combinators reports a combinator destructured by a constant computed key or from Promise nested in a container pattern, once even with a default, including a default subclass that defines that member, and through a subclass whose own statics have a symbol key, also through a container, or a constant key that folds to another name",
  run: checkRuleOutput("combinatorsReachedThroughAConstantKeyOrANestedPatternAreRejected", [
    {
      rule: "no-promise-combinators",
      valid: [],
      invalid: [
        withExpectedDiagnostics(
          'const key = "all"; const { [key]: join } = Promise; join.call(Promise, [1]);',
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "const { Promise: { all: join } } = globalThis;",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "const { Promise: { race } = {} } = window;",
          "Promise.race is used",
        ),
        withExpectedDiagnostics(
          "const { Promise: { all } = Promise } = window;",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static get [Symbol.species]() { return Promise; } } Pending.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          "class Pending extends Promise<number> { static get [globalThis.Symbol.species]() { return Promise; } } Pending.all(work);",
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          `const metadata = "metadata"; class Pending extends Promise<number> { static [\`\${metadata}Label\`]() { return "pending"; } } Pending.all([1]);`,
          "Promise.all is used",
        ),
        withExpectedDiagnostics(
          'class Pending extends Promise<number> { static ["ra" + "ce" + 1]() { return 1; } } Pending.race([1]);',
          "Promise.race is used",
        ),
        withExpectedDiagnostics(
          'class Custom extends Promise<number> { static all(): never { throw new Error("unsupported"); } } const { Promise: { all } = Custom } = globalThis;',
          "Promise.all is used",
        ),
      ],
    },
  ]),
});

export const aSubclassWithAnUnresolvedStaticKeyPasses = Task.make({
  name: "no-promise-combinators passes a combinator called on a Promise subclass that defines it under a constant key that folds to its name, or defines a static member whose computed key it cannot resolve, since that member may be the combinator",
  run: checkRuleOutput("aSubclassWithAnUnresolvedStaticKeyPasses", [
    {
      rule: "no-promise-combinators",
      valid: [
        'class Pending extends Promise<number> { static ["ra" + "ce"]() { return 1; } } Pending.race([1]);',
        `const prefix = "a"; class Pending extends Promise<number> { static [\`\${prefix}ll\`] = collect; } Pending.all(work);`,
        "class Pending extends Promise<number> { static [name] = collect; } class Child extends Pending {} Child.all(work);",
      ],
      invalid: [],
    },
  ]),
});
