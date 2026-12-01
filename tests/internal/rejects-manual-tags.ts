import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const rejectsHandwrittenTagObjects = Task.make({
  name: "no-manual-tag flags hand-written _tag objects",
  run: checkRuleOutput("rejectsHandwrittenTagObjects", [
    {
      rule: "no-manual-tag",
      valid: [
        "const ok = restored._tag === 'Success';",
        "switch (event._tag) { default: break; }",
        "const want = Want.make({ id, name });",
        "const tagged = { tag: 'Want' };",
        "type Want = { readonly _tag: 'Want' };",
        "const matched = Match.when({ _tag: 'Want' }, (want) => want.id);",
        "const refined = Match.not({ _tag: 'Done' }, (event) => event);",
        "import { PlatformError } from 'effect'; PlatformError.systemError({ _tag: 'NotFound', module: 'ChildProcess', method: 'spawn' });",
        "import * as Platform from 'effect/PlatformError'; Platform.systemError({ _tag: 'Unknown', module: 'FileSystem', method: 'open' });",
        "import { systemError as fail } from 'effect/PlatformError'; fail({ _tag: 'NotFound', module: 'FileSystem', method: 'open' });",
        "import * as Library from 'effect'; Library.PlatformError.systemError({ _tag: 'NotFound', module: 'Path', method: 'join' });",
      ],
      invalid: [
        withExpectedDiagnostics("emit({ _tag: 'Want', id, name });", "`_tag` is written by hand"),
        withExpectedDiagnostics("const done = { '_tag': 'Done' };", "`_tag` is written by hand"),
        withExpectedDiagnostics("const done = { ['_tag']: 'Done' };", "`_tag` is written by hand"),
        withExpectedDiagnostics(
          "const nested = { inner: { _tag: 'Inner' } };",
          "`_tag` is written by hand",
        ),
        withExpectedDiagnostics(
          "const systemError = (options) => options; systemError({ _tag: 'NotFound', module: 'FileSystem', method: 'open' });",
          "`_tag` is written by hand",
        ),
        withExpectedDiagnostics(
          "import { PlatformError } from 'other'; PlatformError.systemError({ _tag: 'NotFound' });",
          "`_tag` is written by hand",
        ),
        withExpectedDiagnostics(
          "import { PlatformError } from 'effect'; PlatformError.systemError({ module: 'FileSystem', cause: { _tag: 'Nested' } });",
          "`_tag` is written by hand",
        ),
        withExpectedDiagnostics(
          "import { PlatformError } from 'effect'; PlatformError.badArgument({ _tag: 'NotFound', module: 'FileSystem', method: 'open' });",
          "`_tag` is written by hand",
        ),
        withExpectedDiagnostics(
          "import { PlatformError } from 'effect'; const options = { _tag: 'NotFound', module: 'FileSystem', method: 'open' }; PlatformError.systemError(options);",
          "`_tag` is written by hand",
        ),
      ],
    },
  ]),
});

export const rejectsTagComparisons = Task.make({
  name: "no-tag-branching flags comparisons on _tag, read through optional chaining too",
  run: checkRuleOutput("rejectsTagComparisons", [
    {
      rule: "no-tag-branching",
      valid: [
        "const ok = Exit.isSuccess(restored);",
        "const same = event.tag === 'Want';",
        "const tag = event._tag;",
      ],
      invalid: [
        withExpectedDiagnostics("const ok = restored._tag === 'Success';", "`_tag` is compared"),
        withExpectedDiagnostics("const ok = 'Success' !== restored._tag;", "`_tag` is compared"),
        withExpectedDiagnostics("const ok = restored['_tag'] == 'Success';", "`_tag` is compared"),
        withExpectedDiagnostics("const ok = restored?._tag === 'Success';", "`_tag` is compared"),
        withExpectedDiagnostics(
          "const ok = restored?.['_tag'] !== 'Success';",
          "`_tag` is compared",
        ),
      ],
    },
  ]),
});

export const rejectsTagSwitches = Task.make({
  name: "no-tag-branching flags switches on _tag, read through optional chaining too",
  run: checkRuleOutput("rejectsTagSwitches", [
    {
      rule: "no-tag-branching",
      valid: ["switch (event.kind) { case 'a': break; }"],
      invalid: [
        withExpectedDiagnostics(
          "switch (event._tag) { case 'Want': break; case 'Done': break; }",
          "`_tag` is switched on",
        ),
        withExpectedDiagnostics(
          "switch (event?._tag) { case 'Want': break; case 'Done': break; }",
          "`_tag` is switched on",
        ),
      ],
    },
  ]),
});

export const recommendsCatchTagForTaggedErrors = Task.make({
  name: "no-tag-branching points _tag branching inside Effect.catch at catchTag",
  run: checkRuleOutput("recommendsCatchTagForTaggedErrors", [
    {
      rule: "no-tag-branching",
      valid: [
        "const handled = program.pipe(Effect.catchTag('Failed', () => Effect.void));",
        "const handled = program.pipe(Effect.catch(() => Effect.void));",
      ],
      invalid: [
        withExpectedDiagnostics(
          "const handled = program.pipe(Effect.catch((error) => error._tag === 'Failed' ? Effect.void : Effect.fail(error)));",
          "`_tag` is branched on inside an Effect catch",
        ),
        withExpectedDiagnostics(
          "const handled = Effect.catchCause(program, (error) => { switch (error._tag) { default: return Effect.void; } });",
          "`_tag` is branched on inside an Effect catch",
        ),
        withExpectedDiagnostics(
          "const handled = program.pipe(Effect.mapError((error) => error._tag === 'Failed'));",
          "`_tag` is compared",
        ),
      ],
    },
  ]),
});

export const rejectsTagComparisonCalls = Task.make({
  name: "no-tag-branching flags _tag compared with Object.is or looked up with includes",
  run: checkRuleOutput("rejectsTagComparisonCalls", [
    {
      rule: "no-tag-branching",
      valid: [
        "const same = Object.is(left, right);",
        "const listed = KINDS.includes(event.kind);",
        "const Object = { is: (left, right) => left }; const same = Object.is(event._tag, 'Want');",
        "const read = [event._tag].map(String);",
      ],
      invalid: [
        withExpectedDiagnostics(
          "const same = Object.is(event._tag, 'Want');",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const same = Object.is('Want', event['_tag']);",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const listed = ['Want', 'Done'].includes(event._tag);",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics("const listed = TAGS.includes(event._tag);", "`_tag` is compared"),
      ],
    },
  ]),
});

export const rejectsBranchingOnDestructuredTags = Task.make({
  name: "no-tag-branching flags comparisons and switches on a _tag destructured into a binding, while other destructured names and reassigned bindings pass",
  run: checkRuleOutput("rejectsBranchingOnDestructuredTags", [
    {
      rule: "no-tag-branching",
      valid: [
        "const { kind } = event; const ok = kind === 'Want';",
        "let { _tag } = event; _tag = other; const ok = _tag === 'Want';",
        "const read = ({ _tag }) => describe(_tag);",
        "const _tag = event.kind; const ok = _tag === 'Want';",
      ],
      invalid: [
        withExpectedDiagnostics(
          "const { _tag } = event; const ok = _tag === 'Want';",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const { _tag: tag } = event; const ok = 'Want' !== tag;",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const isWant = ({ _tag }) => _tag === 'Want';",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const { _tag: tag = 'Idle' } = event; const ok = tag === 'Want';",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const { ['_tag']: tag } = event; switch (tag) { case 'Want': break; }",
          "`_tag` is switched on",
        ),
        withExpectedDiagnostics(
          "const { _tag } = event; const same = Object.is(_tag, 'Want');",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const { _tag: tag } = event; const listed = TAGS.includes(tag);",
          "`_tag` is compared",
        ),
        withExpectedDiagnostics(
          "const handled = Effect.catch(program, ({ _tag }) => _tag === 'Failed' ? Effect.void : Effect.die(_tag));",
          "`_tag` is branched on inside an Effect catch",
        ),
      ],
    },
  ]),
});
