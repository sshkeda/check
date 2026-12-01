export const RULE_MATRIX_DIAGNOSTICS = {
  loneBlocksAreReported: `error: [oxlint] src/case-0/sample.ts:1:1: sshkeda(no-declared-values): other is declared without an implementation
error: [oxlint] src/case-0/sample.ts:2:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-0/sample.ts:3:23: eslint(no-unused-vars): Parameter 'failure' is declared but never used.
error: [oxlint] src/case-0/sample.ts:3:23: sshkeda(no-unknown-boundaries): parameter failure is typed unknown
error: [oxlint] src/case-0/sample.ts:5:11: eslint(no-shadow): 'failure' is already declared in the upper scope.
error: [oxlint] src/case-1/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:41: sshkeda(no-let): let declares total, which can be reassigned
error: [oxlint] src/case-1/sample.ts:1:68: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:3: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:58: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-11/sample.ts:1:66: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:79: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:41: eslint(no-var): Unexpected var, use let or const instead.
error: [oxlint] src/case-13/sample.ts:1:56: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:60: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:64: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:41: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-4/sample.ts:1:56: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:41: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-5/sample.ts:1:50: unicorn(consistent-function-scoping): Function \`inner\` does not capture any variables from its parent scope
error: [oxlint] src/case-5/sample.ts:1:72: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:68: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:53: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:94: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:107: sshkeda(no-while): while loops on a condition or counter that outside state must change
error: [oxlint] src/case-7/sample.ts:1:137: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:158: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/sample.ts:3:5: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:1: sshkeda(no-declared-values): other is declared without an implementation
error: [oxlint] src/case-9/sample.ts:2:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-9/sample.ts:3:23: eslint(no-unused-vars): Parameter 'failure' is declared but never used.
error: [oxlint] src/case-9/sample.ts:3:23: sshkeda(no-unknown-boundaries): parameter failure is typed unknown
error: [oxlint] src/case-9/sample.ts:5:11: eslint(no-shadow): 'failure' is already declared in the upper scope.
error: [oxlint] src/case-9/sample.ts:11:5: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.`,
  aSubclassWithAnUnresolvedStaticKeyPasses: `error: [oxlint] src/case-0/sample.ts:1:49: eslint(no-useless-concat): Unexpected string concatenation of literals.
error: [oxlint] src/case-0/sample.ts:1:49: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition .
error: [oxlint] src/case-0/sample.ts:1:80: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const prefix is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-1/sample.ts:1:61: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-1/sample.ts:1:69: typescript(explicit-member-accessibility): Missing accessibility modifier on class property .
error: [oxlint] src/case-1/sample.ts:1:97: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-2/sample.ts:1:41: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:49: typescript(explicit-member-accessibility): Missing accessibility modifier on class property .
error: [oxlint] src/case-2/sample.ts:1:49: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-2/sample.ts:1:99: typescript(no-floating-promises): Promises must be awaited, add await operator.`,
  allowsExplicitUntimedAtomicsWaits: `error: [oxlint] src/case-0/sample.ts:1:14: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-0/sample.ts:1:27: unicorn(no-useless-undefined): Do not use useless \`undefined\`.
error: [oxlint] src/case-1/sample.ts:1:14: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-2/sample.ts:1:19: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-2/sample.ts:1:32: unicorn(no-useless-undefined): Do not use useless \`undefined\`.
error: [oxlint] src/case-3/sample.ts:1:19: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-4/sample.ts:1:19: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-5/sample.ts:1:19: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-5/sample.ts:1:32: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type number | undefined.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Function 'wait' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:15: eslint(no-shadow-restricted-names): Shadowing of global properties such as \`undefined\` is not allowed.
error: [oxlint] src/case-6/sample.ts:1:52: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-6/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type number | undefined.
error: [oxlint] src/case-7/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Function 'wait' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:15: eslint(no-shadow-restricted-names): Shadowing of global properties such as \`undefined\` is not allowed.
error: [oxlint] src/case-7/sample.ts:1:53: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-7/sample.ts:1:66: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type number | undefined.`,
  allowsGlobMatchingButNotScanning: `error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'file' from 'bun' is restricted.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'nanoseconds' from 'bun' is restricted.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'serve' from 'bun' is restricted.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleep' from 'bun' is restricted.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleepSync' from 'bun' is restricted.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'write' from 'bun' is restricted.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:22: typescript(dot-notation): ["scan"] is better written in dot notation.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:29: eslint(class-methods-use-this): Expected method \`scan\` to have this.
error: [oxlint] src/case-3/sample.ts:1:29: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition scan.
error: [oxlint] src/case-3/sample.ts:1:36: eslint(no-empty-function): Unexpected empty method \`scan\`
error: [oxlint] src/case-4/sample.ts:1:14: eslint(class-methods-use-this): Expected method \`scan\` to have this.
error: [oxlint] src/case-4/sample.ts:1:14: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition scan.
error: [oxlint] src/case-4/sample.ts:1:21: eslint(no-empty-function): Unexpected empty method \`scan\`
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:31: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:31: typescript(no-unsafe-call): Unsafe construction of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:45: typescript(no-unsafe-member-access): Unsafe member access .scan on an \`error\` typed value.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-7/sample.ts:1:49: import(namespace): "glob" not found in imported namespace "./FileSystem.js".
error: [oxlint] src/case-8/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-8/sample.ts:1:14: eslint(no-use-before-define): 'glob' was used before it was defined.
error: [oxlint] src/case-8/sample.ts:1:20: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-8/sample.ts:1:25: typescript(no-unsafe-member-access): Unsafe member access .scan on an \`any\` value.
error: [oxlint] src/case-9/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-9/sample.ts:1:15: eslint(no-use-before-define): 'second' was used before it was defined.
error: [oxlint] src/case-9/sample.ts:1:29: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-9/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-9/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .scan on an \`any\` value.`,
  bunNamedImportsCountAsBunMembers: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Glob' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'Subprocess' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:36: eslint(no-unused-vars): Variable 'spawn' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:46: sshkeda(no-namespace-aliases): Runtime is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-11/sample.ts:1:23: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-12/sample.ts:1:10: eslint(no-unused-vars): Identifier '$' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:43: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-13/sample.ts:1:43: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-14/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'file' from 'bun' is restricted.
error: [oxlint] src/case-14/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'nanoseconds' from 'bun' is restricted.
error: [oxlint] src/case-14/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'serve' from 'bun' is restricted.
error: [oxlint] src/case-14/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleep' from 'bun' is restricted.
error: [oxlint] src/case-14/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleepSync' from 'bun' is restricted.
error: [oxlint] src/case-14/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'write' from 'bun' is restricted.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-16/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-2/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-2/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-2/sample.ts:1:15: eslint(no-unused-vars): Type 'Subprocess' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: sshkeda(no-re-exports): export from bun re-exports another module
error: [oxlint] src/case-6/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-8/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  capturedWritesAreRefs: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'build' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:55: eslint(no-magic-numbers): No magic number: 2
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-12/sample.ts:2:7: sshkeda(no-loose-literal-constants): const keys is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-12/sample.ts:2:70: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-13/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-13/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-14/sample.ts:2:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-15/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-15/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-15/sample.ts:2:38: eslint(no-unused-vars): Function 'increment' is declared but never used.
error: [oxlint] src/case-15/sample.ts:2:90: eslint(no-shadow): 'increment' is already declared in the upper scope.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-16/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-16/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-16/sample.ts:2:38: eslint(no-unused-vars): Function 'increment' is declared but never used.
error: [oxlint] src/case-16/sample.ts:2:77: eslint(no-shadow): 'increment' is already declared in the upper scope.
error: [oxlint] src/case-16/sample.ts:2:77: unicorn(consistent-function-scoping): Function \`increment\` does not capture any variables from its parent scope
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-17/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-17/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-17/sample.ts:2:69: eslint(no-func-assign): 'increment' is a function.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-18/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-19/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-21/sample.ts:2:72: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-22/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-22/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-23/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-23/sample.ts:2:41: eslint(no-use-before-define): 'increment' was used before it was defined.
error: [oxlint] src/case-23/sample.ts:2:53: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-24/sample.ts:2:97: eslint(no-use-before-define): 'increment' was used before it was defined.
error: [oxlint] src/case-24/sample.ts:2:109: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-25/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-25/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-25/sample.ts:2:48: eslint(no-shadow): 'increment' is already declared in the upper scope.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-26/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-26/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-27/sample.ts:2:7: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-27/sample.ts:2:29: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-3/sample.ts:2:41: eslint(no-restricted-properties): 'process.exitCode' is restricted from being used.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-31/sample.ts:2:50: sshkeda(no-loose-literal-constants): const cache has a type annotation
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:2:7: sshkeda(no-loose-literal-constants): const watching is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-32/sample.ts:3:41: eslint(require-yield): This generator function does not have \`yield\`
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:2:23: sshkeda(no-service-declarations): Context.Service declares service Counter, but oxlint.config.ts does not grant this file declaresServices: ["Counter"]
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-4/sample.ts:2:47: unicorn(consistent-function-scoping): Function \`write\` does not capture any variables from its parent scope
error: [oxlint] src/case-5/sample.ts:1:58: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:40: sshkeda(no-loose-literal-constants): const state is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-6/sample.ts:1:142: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:18: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-9/sample.ts:2:72: sshkeda(no-unnamed-recovery): Effect.runSync handles failures it does not name
error: [oxlint] src/case-9/sample.ts:2:123: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.`,
  checkedMembersAreCalledWhereNamed: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:43: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:48: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:84: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:84: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-1/sample.ts:1:91: typescript(no-unsafe-member-access): Unsafe member access .failCause on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'format' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:60: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'isFinite' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:1: typescript(consistent-type-imports): All imports in the declaration are only used as types. Use \`import type\`.
error: [oxlint] src/case-13/sample.ts:1:45: eslint(no-unused-vars): Type alias 'Retry' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:45: sshkeda(no-type-declarations): type Retry is declared
error: [oxlint] src/case-13/sample.ts:1:73: eslint(no-unused-vars): Variable 'policy' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:73: sshkeda(no-loose-literal-constants): const policy is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:1: typescript(consistent-type-imports): All imports in the declaration are only used as types. Use \`import type\`.
error: [oxlint] src/case-14/sample.ts:1:39: sshkeda(no-type-declarations): type Retry is declared
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:40: eslint(no-unused-vars): Variable 'again' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:89: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:40: eslint(no-unused-vars): Class 'Recovery' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:36: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:40: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:47: sshkeda(no-re-exports): export recover is initialized to Stream.catchTags, a member of Stream imported from effect
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:66: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Stream<unknown, unknown, unknown>.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:40: eslint(no-unused-vars): Variable 'bound' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:69: unicorn(no-useless-undefined): Do not use useless \`undefined\`.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:40: eslint(no-unused-vars): Variable 'handlers' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-26/sample.ts:1:40: unicorn(no-useless-spread): Using a spread operator here creates a new array unnecessarily.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:40: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:50: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:40: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:40: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-29/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-30/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-30/sample.ts:1:44: typescript(no-non-null-assertion): Forbidden non-null assertion.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:49: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:49: eslint(no-unused-vars): Variable 'handlers' is declared but never used.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-33/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:44: eslint(no-unused-vars): Variable 'collect' is declared but never used.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:40: eslint(no-unused-vars): Variable 'retry' is declared but never used.
error: [oxlint] src/case-37/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/sample.ts:1:40: eslint(no-unused-vars): Variable 'timeouts' is declared but never used.
error: [oxlint] src/case-38/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-38/sample.ts:1:41: eslint(no-unused-vars): Variable 'make' is declared but never used.
error: [oxlint] src/case-38/sample.ts:1:48: sshkeda(no-service-declarations): Context.Service declares service make, but oxlint.config.ts does not grant this file declaresServices: ["make"]
error: [oxlint] src/case-39/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/sample.ts:1:47: eslint(no-unused-vars): Variable 'make' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:40: eslint(no-unused-vars): Variable 'settled' is declared but never used.
error: [oxlint] src/case-40/sample.ts:1:7: eslint(no-unused-vars): Variable 'wait' is declared but never used.
error: [oxlint] src/case-41/sample.ts:1:7: eslint(no-unused-vars): Variable 'Format' is declared but never used.
error: [oxlint] src/case-42/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/sample.ts:1:55: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-43/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-43/sample.ts:1:104: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-44/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-44/sample.ts:1:46: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-44/sample.ts:1:55: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-45/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-45/sample.ts:1:46: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-45/sample.ts:1:55: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-46/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-46/sample.ts:1:46: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-46/sample.ts:1:55: typescript(no-non-null-assertion): Forbidden non-null assertion.
error: [oxlint] src/case-47/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-47/sample.ts:1:46: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-48/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/sample.ts:1:40: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-49/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-49/sample.ts:1:40: sshkeda(no-re-exports): export default re-exports retry, imported from effect/Effect
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:41: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:55: sshkeda(no-service-declarations): Context.Service declares service Store, but oxlint.config.ts does not grant this file declaresServices: ["Store"]
error: [oxlint] src/case-50/sample.ts:1:7: eslint(no-unused-vars): Variable 'numbers' is declared but never used.
error: [oxlint] src/case-50/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-50/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-50/sample.ts:1:23: typescript(no-unsafe-member-access): Unsafe member access .map on an \`error\` typed value.
error: [oxlint] src/case-50/sample.ts:1:27: sshkeda(no-unchecked-parsing): Number.parseInt parses a number without a Schema
error: [oxlint] src/case-50/sample.ts:1:27: unicorn(no-array-callback-reference): Avoid passing a function reference directly to iterator methods
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:40: eslint(no-unused-vars): Variable 'work' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:72: eslint(no-unused-vars): Variable 'map' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:44: eslint(no-unused-vars): Type alias 'Recover' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:44: sshkeda(no-type-declarations): type Recover is declared
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:39: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:39: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-8/sample.ts:1:56: typescript(no-unsafe-member-access): Unsafe member access .catchTag on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'parsed' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:32: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.`,
  checksOnlyDeclaredNames: `error: [oxlint] src/case-0/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-0/sample.ts:1:1: sshkeda(no-config-reads): process.env reads configuration
error: [oxlint] src/case-1/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:7: typescript(no-unsafe-member-access): Unsafe member access .stdout on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:12: eslint(no-unused-vars): Variable 'idx' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:28: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-11/sample.ts:1:5: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-11/sample.ts:1:15: eslint(no-unused-vars): Catch parameter 'err' is caught but never used.
error: [oxlint] src/case-11/sample.ts:1:15: unicorn(catch-error-name): The catch parameter "err" should be named "error"
error: [oxlint] src/case-11/sample.ts:1:20: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-12/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Opts' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:6: sshkeda(no-type-declarations): type Opts is declared
error: [oxlint] src/case-13/sample.ts:1:11: eslint(no-unused-vars): Interface 'Req' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:11: sshkeda(no-type-declarations): interface Req is declared
error: [oxlint] src/case-14/sample.ts:1:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:25: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition getVal.
error: [oxlint] src/case-15/sample.ts:1:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:24: typescript(explicit-member-accessibility): Missing accessibility modifier on class property db.
error: [oxlint] src/case-16/sample.ts:1:13: eslint(no-unused-vars): Identifier 'utils' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:22: eslint(no-unused-vars): Identifier 'readStr' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:37: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-19/sample.ts:1:1: sshkeda(no-re-exports): export from node:fs re-exports another module
error: [oxlint] src/case-2/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:20: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:31: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-20/sample.ts:1:1: sshkeda(no-re-exports): export * as utils from ./utilities.ts re-exports another module
error: [oxlint] src/case-21/sample.ts:1:7: eslint(no-unused-vars): Variable 'pick' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:6: eslint(no-unused-vars): Enum 'Kind' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:6: sshkeda(no-type-declarations): enum Kind is declared
error: [oxlint] src/case-23/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Run' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:6: sshkeda(no-type-declarations): type Run is declared
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'exec' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:22: sshkeda(no-command-spawn): node:child_process starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands
error: [oxlint] src/case-4/sample.ts:1:1: sshkeda(no-re-exports): export from ./run.ts re-exports another module
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Class 'Failed' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:43: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor msg.
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'options' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:36: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-7/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Options' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:6: sshkeda(no-type-declarations): type Options is declared
error: [oxlint] src/case-7/sample.ts:1:18: typescript(consistent-indexed-object-style): A record is preferred over an index signature.
error: [oxlint] src/case-8/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-8/sample.ts:1:10: eslint(no-unused-vars): Function 'run' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:14: eslint(no-unused-vars): Parameter 'cb' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:18: eslint(no-empty-function): Unexpected empty function \`run\`
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:24: eslint(no-unused-vars): Parameter 'first' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:34: eslint(no-unused-vars): Parameter 'rest' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:44: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.`,
  clockPropertiesRespectTheirBindings: `error: [oxlint] src/case-0/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Function 'read' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:26: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-0/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-0/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .uptime on an \`any\` value.
error: [oxlint] src/case-1/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-1/sample.ts:1:10: eslint(no-unused-vars): Function 'read' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:22: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-1/sample.ts:1:29: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-1/sample.ts:1:33: typescript(no-unsafe-member-access): Unsafe member access .nanoseconds on an \`any\` value.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'file' from 'bun' is restricted.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'nanoseconds' from 'bun' is restricted.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'serve' from 'bun' is restricted.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleep' from 'bun' is restricted.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleepSync' from 'bun' is restricted.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'write' from 'bun' is restricted.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:9: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-11/sample.ts:1:20: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-12/sample.ts:1:1: sshkeda(no-let): let declares read, which can be reassigned
error: [oxlint] src/case-12/sample.ts:1:5: eslint(no-unused-vars): Variable 'read' is assigned a value but never used.
error: [oxlint] src/case-12/sample.ts:1:36: sshkeda(no-namespace-aliases): Bun is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-13/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .Now on an \`error\` typed value.
error: [oxlint] src/case-14/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-14/sample.ts:1:17: sshkeda(no-namespace-aliases): Temporal is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-14/sample.ts:1:27: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:31: typescript(no-unsafe-member-access): Unsafe member access .plainDateISO on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:30: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:38: typescript(no-unsafe-member-access): Unsafe member access .uptime on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:26: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:30: typescript(no-unsafe-member-access): Unsafe member access .nanoseconds on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Function 'read' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:27: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-5/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-5/sample.ts:1:43: typescript(no-unsafe-member-access): Unsafe member access .Now on an \`any\` value.
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:29: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  clockReadsAndSleeps: `error: [oxlint] src/case-0/sample.ts:1:25: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-1/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-1/sample.ts:1:10: eslint(no-unused-vars): Function 'format' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:25: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-1/sample.ts:1:32: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-10/sample.ts:1:14: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-11/sample.ts:1:40: typescript(no-unsafe-return): Unsafe return of a value of type \`any[]\`.
error: [oxlint] src/case-11/sample.ts:1:76: eslint(no-magic-numbers): No magic number: 1000
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:71: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (interruptors: ReadonlySet<number>) => Effect<void, unknown, unknown>.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:69: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:69: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-17/sample.ts:1:7: eslint(no-unused-vars): Variable 'now' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:13: unicorn(new-for-builtins): Use \`String(new Date())\` instead of \`Date()\`
error: [oxlint] src/case-18/sample.ts:1:7: eslint(no-unused-vars): Variable 'text' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-18/sample.ts:1:14: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-18/sample.ts:1:25: unicorn(new-for-builtins): Use \`String(new Date())\` instead of \`Date()\`
error: [oxlint] src/case-19/sample.ts:1:7: eslint(no-unused-vars): Variable 'now' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-2/sample.ts:1:21: eslint(no-unused-vars): Variable 'made' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:68: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type DateTime.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:42: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:51: eslint(no-magic-numbers): No magic number: 4
error: [oxlint] src/case-27/sample.ts:1:62: eslint(no-magic-numbers): No magic number: 1000
error: [oxlint] src/case-28/sample.ts:1:19: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-28/sample.ts:1:32: eslint(no-magic-numbers): No magic number: 1000
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'parsed' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:25: eslint(no-magic-numbers): No magic number: 1700000000000
error: [oxlint] src/case-3/sample.ts:1:25: unicorn(numeric-separators-style): Invalid group length in numeric value.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:71: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (interruptors: ReadonlySet<number>) => Effect<void, unknown, unknown>.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:71: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (interruptors: ReadonlySet<number>) => Effect<void, unknown, unknown>.
error: [oxlint] src/case-4/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-4/sample.ts:1:8: typescript(no-unsafe-member-access): Unsafe member access .Date on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:35: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:44: typescript(no-unsafe-member-access): Unsafe member access .nowUnsafe on an \`error\` typed value.
error: [oxlint] src/case-7/sample.ts:1:41: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type number | Date | undefined.
error: [oxlint] src/case-8/sample.ts:1:77: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type number | Date | undefined.`,
  clockServiceSleeps: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:66: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-1/sample.ts:1:95: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-1/sample.ts:1:101: typescript(no-unsafe-member-access): Unsafe member access .sleep on an \`any\` value.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:54: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:68: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:45: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-2/sample.ts:1:63: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:63: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:45: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:67: sshkeda(no-let): let declares clock, which can be reassigned
error: [oxlint] src/case-5/sample.ts:1:99: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:32: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-6/sample.ts:1:42: eslint(no-unused-vars): Function 'run' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:56: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-6/sample.ts:1:77: typescript(no-unsafe-member-access): Unsafe member access .Clock on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:91: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-6/sample.ts:1:97: typescript(no-unsafe-member-access): Unsafe member access .sleep on an \`any\` value.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:75: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  codeGrantsNothingUsesAreReported: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:17: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:88: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-1/sample.ts:1:88: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-1/sample.ts:1:93: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-1/sample.ts:1:117: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:120: sshkeda(no-loose-literal-constants): const args is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:105: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type WritableStream.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:17: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:17: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:17: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:78: sshkeda(no-clock-reads-and-sleeps): new Date() reads the current time
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:92: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-17/sample.ts:1:92: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-17/sample.ts:1:97: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-19/sample.ts:1:39: sshkeda(no-type-predicates): \`value is 1\` is an unchecked type predicate
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:79: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-2/sample.ts:1:82: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-20/sample.ts:1:39: sshkeda(no-namespace-aliases): console is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-21/sample.ts:1:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-21/sample.ts:1:23: eslint(no-console): Unexpected console statement.
error: [oxlint] src/case-22/sample.ts:1:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-22/sample.ts:1:23: eslint(no-console): Unexpected console statement.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:30: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console
error: [oxlint] src/case-23/sample.ts:1:96: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type WritableStream.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:27: sshkeda(no-node-console): node:console is imported in a way no file may. A file allowed replacesTheConsole may import only Console from node:console
error: [oxlint] src/case-24/sample.ts:1:101: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type WritableStream.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:88: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-3/sample.ts:1:88: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-3/sample.ts:1:93: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-3/sample.ts:1:144: sshkeda(no-fixed-fallbacks): Effect.catchTag answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:91: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-6/sample.ts:1:91: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-6/sample.ts:1:96: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-8/sample.ts:1:14: sshkeda(no-loose-literal-constants): const args is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:17: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] tests/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-18/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] tests/case-18/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] tests/case-18/sample.ts:1:91: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] tests/case-18/sample.ts:1:91: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] tests/case-18/sample.ts:1:96: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] tests/case-18/sample.ts:1:115: sshkeda(no-schedules): Schedule.spaced polls without a deadline
error: [oxlint] tests/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-7/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Clock' is imported but never used.
error: [oxlint] tests/case-7/sample.ts:1:25: eslint(no-unused-vars): Identifier 'Schedule' is imported but never used.
error: [oxlint] tests/case-7/sample.ts:1:35: eslint(no-unused-vars): Identifier 'Schema' is imported but never used.
error: [oxlint] tests/case-7/sample.ts:1:92: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] tests/case-7/sample.ts:1:92: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] tests/case-7/sample.ts:1:97: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.`,
  combinatorsReachedThroughAConstantKeyOrANestedPatternAreRejected: `error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const key is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-0/sample.ts:1:53: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-1/sample.ts:1:20: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-1/sample.ts:1:25: eslint(no-unused-vars): Variable 'join' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:36: sshkeda(no-global-object): global globalThis is used
error: [oxlint] src/case-2/sample.ts:1:20: eslint(no-unused-vars): Variable 'race' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:20: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-2/sample.ts:1:29: typescript(no-useless-default-assignment): Default value is useless because the property has type \`PromiseConstructor\` (not nullish). This default assignment will never be used.
error: [oxlint] src/case-3/sample.ts:1:20: eslint(no-unused-vars): Variable 'all' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:20: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-3/sample.ts:1:28: typescript(no-useless-default-assignment): Default value is useless because the property has type \`PromiseConstructor\` (not nullish). This default assignment will never be used.
error: [oxlint] src/case-4/sample.ts:1:53: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor .
error: [oxlint] src/case-4/sample.ts:1:93: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-5/sample.ts:1:53: sshkeda(no-global-object): global globalThis is used
error: [oxlint] src/case-5/sample.ts:1:53: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor .
error: [oxlint] src/case-5/sample.ts:1:104: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-6/sample.ts:1:7: sshkeda(no-loose-literal-constants): const metadata is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-6/sample.ts:1:78: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition .
error: [oxlint] src/case-6/sample.ts:1:124: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-7/sample.ts:1:49: eslint(no-useless-concat): Unexpected string concatenation of literals.
error: [oxlint] src/case-7/sample.ts:1:49: eslint(prefer-template): Unexpected string concatenation.
error: [oxlint] src/case-7/sample.ts:1:49: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition .
error: [oxlint] src/case-7/sample.ts:1:84: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-8/sample.ts:1:47: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition all.
error: [oxlint] src/case-8/sample.ts:1:117: eslint(no-unused-vars): Variable 'all' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:117: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-8/sample.ts:1:125: typescript(no-useless-default-assignment): Default value is useless because the property has type \`PromiseConstructor\` (not nullish). This default assignment will never be used.
error: [oxlint] src/case-8/sample.ts:1:136: sshkeda(no-global-object): global globalThis is used`,
  combinatorsReachedThroughSuperASubclassOrAHiddenNameAreRejected: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Class 'Pending' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition join.
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Class 'Pending' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on class property join.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Function 'join' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:15: eslint(no-unused-vars): Variable 'window' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:15: typescript(no-unnecessary-type-parameters): Type parameter window is never used in the function signature.
error: [oxlint] src/case-10/sample.ts:1:75: typescript(await-thenable): Unexpected iterable of non-Promise (non-"Thenable") values passed to promise aggregator.
error: [oxlint] src/case-11/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Promise' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:6: sshkeda(no-type-declarations): type Promise is declared
error: [oxlint] src/case-11/sample.ts:1:24: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Class 'Pending' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:50: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-3/sample.ts:1:45: eslint(no-unused-vars): Class 'Pending' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:75: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition join.
error: [oxlint] src/case-4/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition all.
error: [oxlint] src/case-4/sample.ts:1:107: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-4/sample.ts:1:119: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Promise<number>[].
error: [oxlint] src/case-5/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition join.
error: [oxlint] src/case-5/sample.ts:1:71: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-6/sample.ts:1:41: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-6/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on class property race.
error: [oxlint] src/case-6/sample.ts:1:97: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-7/sample.ts:1:41: sshkeda(no-declared-values): all is declared without an implementation
error: [oxlint] src/case-7/sample.ts:1:56: typescript(explicit-member-accessibility): Missing accessibility modifier on class property all.
error: [oxlint] src/case-7/sample.ts:1:79: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'Pending' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:62: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition join.
error: [oxlint] src/case-9/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-9/sample.ts:1:10: eslint(no-unused-vars): Function 'join' is declared but never used.`,
  commandSpawnStaysInOneFile: `error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'ChildProcess' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-6/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.`,
  compoundConditionsNeedANamedConst: `error: [oxlint] src/case-0/sample.ts:1:90: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-1/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-1/sample.ts:1:12: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:15: unicorn(no-negated-condition): Unexpected negated condition.
error: [oxlint] src/case-11/sample.ts:1:16: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:15: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-12/sample.ts:1:23: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-14/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-14/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-14/sample.ts:1:23: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-14/sample.ts:1:41: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-14/sample.ts:1:47: typescript(prefer-nullish-coalescing): Prefer using nullish coalescing operator (\`??\`) instead of a logical or (\`||\`), as it is a safer operator.
error: [oxlint] src/case-15/sample.ts:1:7: eslint(no-unused-vars): Variable 'both' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-15/sample.ts:1:14: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-16/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-16/sample.ts:1:13: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-16/sample.ts:1:38: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-17/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-17/sample.ts:1:14: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-17/sample.ts:1:22: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-18/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-18/sample.ts:1:14: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-18/sample.ts:1:22: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-19/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-19/sample.ts:1:14: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-19/sample.ts:1:24: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-19/sample.ts:1:31: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-2/sample.ts:1:6: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-2/sample.ts:1:13: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-20/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-20/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-20/sample.ts:1:25: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-20/sample.ts:1:33: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-21/sample.ts:1:7: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-21/sample.ts:1:16: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-21/sample.ts:1:25: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-22/sample.ts:1:5: eslint(no-extra-boolean-cast): Redundant double negation
error: [oxlint] src/case-22/sample.ts:1:5: eslint(no-implicit-coercion): Unexpected implicit coercion to boolean
error: [oxlint] src/case-22/sample.ts:1:8: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-22/sample.ts:1:17: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-22/sample.ts:1:26: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-23/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-23/sample.ts:1:12: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-23/sample.ts:1:24: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-23/sample.ts:1:33: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-23/sample.ts:1:41: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-24/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-24/sample.ts:1:6: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-24/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-24/sample.ts:1:41: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-25/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-25/sample.ts:1:24: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-26/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-26/sample.ts:1:24: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-27/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:15: unicorn(no-negated-condition): Unexpected negated condition.
error: [oxlint] src/case-27/sample.ts:1:17: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-27/sample.ts:1:26: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-28/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:15: eslint(no-nested-ternary): Do not nest ternary expressions.
error: [oxlint] src/case-28/sample.ts:1:15: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-28/sample.ts:1:33: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-28/sample.ts:1:42: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-29/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-29/sample.ts:1:16: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-29/sample.ts:1:25: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-3/sample.ts:1:25: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-30/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-30/sample.ts:1:19: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-30/sample.ts:1:20: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-30/sample.ts:1:29: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-30/sample.ts:1:38: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-30/sample.ts:1:48: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.
error: [oxlint] src/case-31/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-31/sample.ts:1:14: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-31/sample.ts:1:32: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-31/sample.ts:1:41: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-4/sample.ts:1:5: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-4/sample.ts:1:13: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-4/sample.ts:1:31: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-5/sample.ts:1:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-5/sample.ts:1:22: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-while): while loops on a condition or counter that outside state must change
error: [oxlint] src/case-6/sample.ts:1:8: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-6/sample.ts:1:17: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-6/sample.ts:1:25: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-while): for loops on a condition or counter that outside state must change
error: [oxlint] src/case-7/sample.ts:1:8: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-7/sample.ts:1:17: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-7/sample.ts:1:27: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-8/sample.ts:1:1: sshkeda(no-while): do...while loops on a condition or counter that outside state must change
error: [oxlint] src/case-8/sample.ts:1:4: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-8/sample.ts:1:14: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-8/sample.ts:1:23: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-9/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-9/sample.ts:1:19: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-9/sample.ts:1:42: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:50: typescript(strict-boolean-expressions): Unexpected any value in conditional.`,
  configReadsStayInConfigFiles: `error: [oxlint] src/case-0/sample.ts:1:1: sshkeda(no-process-exit): process.exit exits the process directly
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-1/sample.ts:1:30: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Config' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:40: eslint(no-unused-vars): Class 'Settings' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:40: sshkeda(no-retired-words): \`Settings\` uses the retired word settings
error: [oxlint] src/case-10/sample.ts:1:51: eslint(class-methods-use-this): Expected method \`Config\` to have this.
error: [oxlint] src/case-10/sample.ts:1:51: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition Config.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Config' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:40: eslint(no-unused-vars): Class 'Settings' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:40: sshkeda(no-retired-words): \`Settings\` uses the retired word settings
error: [oxlint] src/case-11/sample.ts:1:51: typescript(explicit-member-accessibility): Missing accessibility modifier on class property Config.
error: [oxlint] src/case-12/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-13/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-14/sample.ts:1:9: eslint(no-unused-vars): Variable 'env' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:9: sshkeda(no-abbreviations): \`env\` contains an abbreviation of environment
error: [oxlint] src/case-14/sample.ts:1:17: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-16/sample.ts:1:41: import(namespace): "string" not found in imported namespace "./Config.js".
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:20: sshkeda(no-retired-words): \`Settings\` uses the retired word settings
error: [oxlint] src/case-17/sample.ts:1:46: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-17/sample.ts:1:55: import(namespace): "int" not found in imported namespace "./Config.js".
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:56: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type ConstraintCodec<unknown, unknown, never, never>.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:41: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .string on an \`error\` typed value.
error: [oxlint] src/case-20/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-20/sample.ts:1:2: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-21/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-21/sample.ts:1:2: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-21/sample.ts:1:2: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-22/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-22/sample.ts:1:1: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-22/sample.ts:1:1: typescript(no-non-null-assertion): Forbidden non-null assertion.
error: [oxlint] src/case-23/sample.ts:1:17: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-23/sample.ts:1:51: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-24/sample.ts:1:9: eslint(no-unused-vars): Variable 'env' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:9: sshkeda(no-abbreviations): \`env\` contains an abbreviation of environment
error: [oxlint] src/case-24/sample.ts:1:17: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-25/sample.ts:1:35: sshkeda(no-namespace-aliases): Config is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-26/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'exitCode' from 'node:process' is restricted.
error: [oxlint] src/case-26/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'getBuiltinModule' from 'node:process' is restricted.
error: [oxlint] src/case-26/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'hrtime' from 'node:process' is restricted.
error: [oxlint] src/case-26/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'uptime' from 'node:process' is restricted.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:42: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-26/sample.ts:1:43: sshkeda(no-namespace-aliases): runtime is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-26/sample.ts:1:43: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-27/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-28/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:44: eslint(no-unused-vars): Type alias 'Port' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:44: sshkeda(no-type-declarations): type Port is declared
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:42: sshkeda(no-unnamed-recovery): Effect.catchIf handles failures it does not name
error: [oxlint] src/case-5/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Refinement<unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:64: import(namespace): "isConfigError" not found in imported namespace "./Config.js".
error: [oxlint] src/case-5/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .instanceOf on an \`error\` typed value.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-8/sample.ts:1:33: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:40: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-9/sample.ts:1:40: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal`,
  createdRequiresOnlyResolve: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:54: eslint(no-unused-vars): Variable 'cache' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:46: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:55: sshkeda(no-re-exports): export createRequire re-exports createRequire, imported from node:module
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:46: eslint(no-useless-call): Avoid unnecessary use of .call()
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:39: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-4/sample.ts:1:39: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:46: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: typescript(consistent-type-imports): All imports in the declaration are only used as types. Use \`import type\`.
error: [oxlint] src/case-5/sample.ts:1:51: eslint(no-unused-vars): Type alias 'Loader' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:51: sshkeda(no-type-declarations): type Loader is declared
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:46: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-6/sample.ts:1:99: typescript(no-unsafe-member-access): Unsafe member access .exec on an \`any\` value.
error: [oxlint] src/case-7/sample.ts:1:60: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:45: sshkeda(no-let): let declares load, which can be reassigned
error: [oxlint] src/case-9/sample.ts:1:49: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-9/sample.ts:1:56: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:88: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:93: typescript(no-unsafe-member-access): Unsafe member access .resolve on an \`error\` typed value.`,
  cronStepsFromTheCurrentTime: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.
error: [oxlint] src/case-0/sample.ts:1:48: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Input | undefined.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.
error: [oxlint] src/case-1/sample.ts:1:48: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Input | undefined.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:46: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.
error: [oxlint] src/case-2/sample.ts:1:52: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Input | undefined.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe spread of an error typed type.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:31: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:36: typescript(no-unsafe-member-access): Unsafe member access .next on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.
error: [oxlint] src/case-7/sample.ts:1:48: unicorn(no-useless-undefined): Do not use useless \`undefined\`.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:52: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Cron.`,
  dataConstantsEndInAsConst: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'NAMES' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'LABELS' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'NAMES' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-12/sample.ts:1:10: eslint(no-unused-vars): Function 'run' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:1: sshkeda(no-let): let declares names, which can be reassigned
error: [oxlint] src/case-13/sample.ts:1:5: eslint(no-unused-vars): Variable 'names' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:37: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:58: typescript(array-type): Array type using 'Array<string>' is forbidden. Use 'string[]' instead.
error: [oxlint] src/case-14/sample.ts:1:85: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.
error: [oxlint] src/case-15/sample.ts:1:7: eslint(no-unused-vars): Variable 'NAMES' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:7: eslint(no-unused-vars): Variable 'GREETINGS' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:7: eslint(no-unused-vars): Variable 'KINDS' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:36: typescript(array-type): Array type using 'ReadonlyArray<string>' is forbidden. Use 'readonly string[]' instead.
error: [oxlint] src/case-19/sample.ts:1:7: eslint(no-unused-vars): Variable 'EMPTY' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'KINDS' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:45: typescript(array-type): Array type using 'ReadonlyArray<string>' is forbidden. Use 'readonly string[]' instead.
error: [oxlint] src/case-20/sample.ts:1:7: eslint(no-unused-vars): Variable 'OPTIONS' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:7: eslint(no-unused-vars): Variable 'NOTHING' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:7: eslint(no-unused-vars): Variable 'GAPS' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:7: eslint(no-unused-vars): Variable 'NESTED' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'EMPTY' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'ITEMS' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'SETTINGS' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:7: sshkeda(no-retired-words): \`SETTINGS\` uses the retired word settings
error: [oxlint] src/case-5/sample.ts:1:20: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'SETTINGS' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:7: sshkeda(no-retired-words): \`SETTINGS\` uses the retired word settings
error: [oxlint] src/case-6/sample.ts:1:26: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'SETTINGS' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:7: sshkeda(no-retired-words): \`SETTINGS\` uses the retired word settings
error: [oxlint] src/case-7/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'SETTINGS' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:7: sshkeda(no-retired-words): \`SETTINGS\` uses the retired word settings
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'PATTERNS' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:19: eslint(require-unicode-regexp): Use the 'u' flag.`,
  declaredValuesAreRefused: `error: [oxlint] src/case-1/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-1/sample.ts:1:58: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-10/sample.ts:1:1: import(no-anonymous-default-export): Assign literal to a variable before exporting as module default
error: [oxlint] src/case-10/sample.ts:1:19: sshkeda(no-type-declarations): declare global is declared
error: [oxlint] src/case-11/sample.ts:1:1: sshkeda(no-type-declarations): declare module "ports" is declared
error: [oxlint] src/case-11/sample.ts:1:45: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-12/sample.ts:1:1: sshkeda(no-type-declarations): declare module "ports" is declared
error: [oxlint] src/case-12/sample.ts:1:49: sshkeda(no-unknown-boundaries): parameter value is typed unknown
error: [oxlint] src/case-13/sample.ts:1:19: sshkeda(no-type-declarations): namespace Ports is declared
error: [oxlint] src/case-13/sample.ts:1:33: eslint(no-unused-vars): Variable 'PORT' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:39: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-14/sample.ts:1:52: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-15/sample.ts:1:53: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-16/sample.ts:1:39: eslint(no-useless-computed-key): Unnecessarily computed property \`"value"\` found.
error: [oxlint] src/case-16/sample.ts:1:39: typescript(explicit-member-accessibility): Missing accessibility modifier on class property value.
error: [oxlint] src/case-16/sample.ts:1:49: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-18/sample.ts:1:70: typescript(no-unnecessary-type-parameters): Type parameter Success is used only once in the class signature.
error: [oxlint] src/case-2/sample.ts:1:45: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-20/ports.d.ts:1:20: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-21/ports.d.mts:1:24: sshkeda(no-unknown-boundaries): parameter value is typed unknown
error: [oxlint] src/case-3/sample.ts:1:1: sshkeda(no-type-declarations): declare module "assets" is declared
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:101: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-let): let declares count, which can be reassigned
error: [oxlint] src/case-6/sample.ts:1:13: eslint(no-unused-vars): Variable 'count' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:9: eslint(no-var): Unexpected var, use let or const instead.
error: [oxlint] src/case-7/sample.ts:1:13: eslint(no-unused-vars): Variable 'count' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:32: sshkeda(no-unknown-boundaries): parameter value is typed unknown
error: [oxlint] src/case-9/sample.ts:1:8: typescript(no-extraneous-class): Unexpected empty class.`,
  destructuringOutsideADeclarationIsRejected: `error: [oxlint] src/case-0/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Function 'join' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:17: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-1/sample.ts:1:1: sshkeda(no-let): let declares join, which can be reassigned
error: [oxlint] src/case-1/sample.ts:1:5: eslint(no-unused-vars): Variable 'join' is assigned a value but never used.
error: [oxlint] src/case-1/sample.ts:1:14: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-2/sample.ts:1:9: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:9: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-2/sample.ts:1:16: typescript(no-useless-default-assignment): Default value is useless because the property has type \`{ <T>(values: Iterable<T | PromiseLike<T>>): Promise<Awaited<T>>; <T extends readonly unknown[] | []>(values: T): Promise<Awaited<T[number]>>; }\` (not nullish). This default assignment will never be used.
error: [oxlint] src/case-2/sample.ts:1:37: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.`,
  droppedFailuresOutsideEffect: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:39: eslint(no-unused-vars): Variable 'live' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:60: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Key<unknown, unknown>.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:45: sshkeda(no-namespace-aliases): Stream is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-10/sample.ts:1:62: typescript(no-restricted-types): Do not use \`object\` as a type
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:39: eslint(no-unused-vars): Variable 'live' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:59: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Key<unknown, unknown>.
error: [oxlint] src/case-11/sample.ts:1:68: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:42: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:47: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'orDie' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:40: eslint(no-unused-vars): Variable 'value' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:66: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:40: eslint(no-unused-vars): Variable 'value' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:70: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Result<unknown, unknown>.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:72: eslint(no-unused-vars): Variable 'value' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:85: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-18/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-18/sample.ts:1:15: eslint(no-unused-vars): Type 'getOrElse' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:26: eslint(no-unused-vars): Identifier 'getOrThrow' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:45: eslint(no-unused-vars): Variable 'value' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:53: typescript(no-confusing-void-expression): Placing a void expression inside another expression is forbidden.
error: [oxlint] src/case-19/sample.ts:1:76: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:51: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'getOrThrowWith' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:38: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:50: typescript(no-unsafe-member-access): Unsafe member access .orDie on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:72: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-7/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:59: eslint(no-unused-vars): Type alias 'Reader' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:59: sshkeda(no-type-declarations): type Reader is declared
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:38: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:44: sshkeda(no-namespace-aliases): Layer is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-9/sample.ts:1:44: typescript(consistent-type-assertions): Do not use any type assertions.`,
  dynamicImports: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:1: sshkeda(no-re-exports): export from effect re-exports another module
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:23: sshkeda(no-node-path): importing node:path is banned
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.`,
  eachExportedBindingIsResolvedByItself: `error: [oxlint] src/case-1/sample.ts:1:46: eslint(no-use-before-define): 'NativePromise' was used before it was defined.
error: [oxlint] src/case-2/sample.ts:1:46: eslint(no-use-before-define): 'NativePromise' was used before it was defined.
error: [oxlint] src/case-4/sample.ts:1:16: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.`,
  eachLooseConstantIsReportedOnce: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'lookup' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:52: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'names' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'NAMES' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:14: typescript(array-type): Array type using 'ReadonlyArray<string>' is forbidden. Use 'readonly string[]' instead.`,
  effectChildProcessesNeedTheCommandSpawnPermission: `error: [oxlint] src/case-0/sample.ts:1:15: eslint(no-unused-vars): Type 'ChildProcess' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'ChildProcessHandle' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:52: eslint(no-unused-vars): Variable 'ChildProcess' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:69: sshkeda(no-namespace-aliases): Process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'ChildProcessSpawner' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:64: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:64: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:73: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:73: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:66: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-19/sample.ts:1:90: typescript(no-unsafe-member-access): Unsafe member access .layer on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:66: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-20/sample.ts:1:90: typescript(no-unsafe-member-access): Unsafe member access .layer on an \`error\` typed value.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-22/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:39: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:52: typescript(no-unsafe-member-access): Unsafe member access .make on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:55: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:55: eslint(no-unused-expressions): Expected expression to be used`,
  everyAliasOfANodeBuiltinIsBannedLikeIt: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-12/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-16/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-22/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-23/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-24/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-27/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-28/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-29/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-30/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fileSystem' is imported but never used.
error: [oxlint] src/case-31/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fileSystem' is imported but never used.
error: [oxlint] src/case-32/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fileSystem' is imported but never used.
error: [oxlint] src/case-32/sample.ts:1:29: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-33/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fileSystem' is imported but never used.
error: [oxlint] src/case-33/sample.ts:1:29: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-34/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fileSystem' is imported but never used.
error: [oxlint] src/case-35/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fileSystem' is imported but never used.
error: [oxlint] src/case-36/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-37/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-37/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-38/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-39/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-40/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-40/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-41/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-42/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-43/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-44/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-44/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-45/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-45/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-46/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-47/sample.ts:1:10: eslint(no-unused-vars): Identifier 'execSync' is imported but never used.
error: [oxlint] src/case-48/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createRequire' is imported but never used.
error: [oxlint] src/case-49/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createRequire' is imported but never used.
error: [oxlint] src/case-49/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-50/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createRequire' is imported but never used.
error: [oxlint] src/case-51/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createRequire' is imported but never used.
error: [oxlint] src/case-52/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createRequire' is imported but never used.
error: [oxlint] src/case-52/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-53/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createRequire' is imported but never used.
error: [oxlint] src/case-54/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Script' is imported but never used.
error: [oxlint] src/case-55/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Script' is imported but never used.
error: [oxlint] src/case-56/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Script' is imported but never used.
error: [oxlint] src/case-56/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-57/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Script' is imported but never used.
error: [oxlint] src/case-57/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-58/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Script' is imported but never used.
error: [oxlint] src/case-59/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Script' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-60/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-61/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-61/sample.ts:1:21: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-62/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-63/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-64/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-64/sample.ts:1:21: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-65/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-66/sample.ts:1:10: eslint(no-unused-vars): Identifier 'parseArgs' is imported but never used.
error: [oxlint] src/case-67/sample.ts:1:10: eslint(no-unused-vars): Identifier 'parseArgs' is imported but never used.
error: [oxlint] src/case-68/sample.ts:1:10: eslint(no-unused-vars): Identifier 'parseArgs' is imported but never used.
error: [oxlint] src/case-68/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-69/sample.ts:1:10: eslint(no-unused-vars): Identifier 'parseArgs' is imported but never used.
error: [oxlint] src/case-69/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-70/sample.ts:1:10: eslint(no-unused-vars): Identifier 'parseArgs' is imported but never used.
error: [oxlint] src/case-71/sample.ts:1:10: eslint(no-unused-vars): Identifier 'parseArgs' is imported but never used.
error: [oxlint] src/case-72/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-73/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-74/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-74/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-75/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-75/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-76/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-77/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-78/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-79/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-8/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-80/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-81/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-82/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-83/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-84/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Database' is imported but never used.
error: [oxlint] src/case-85/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Database' is imported but never used.
error: [oxlint] src/case-86/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-87/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-87/sample.ts:1:30: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-88/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.`,
  everyBanCatchesItsSamplesOnly: `error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-0/sample.ts:1:29: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-1/sample.ts:1:30: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-100/sample.ts:1:10: eslint(no-unused-vars): Identifier 'closeSync' is imported but never used.
error: [oxlint] src/case-100/sample.ts:1:10: sshkeda(no-sync-file-access): closeSync from fs reaches the file system synchronously
error: [oxlint] src/case-100/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-101/sample.ts:1:10: eslint(no-unused-vars): Identifier 'accessSync' is imported but never used.
error: [oxlint] src/case-101/sample.ts:1:10: sshkeda(no-sync-file-access): accessSync from fs reaches the file system synchronously
error: [oxlint] src/case-101/sample.ts:1:28: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-102/sample.ts:1:10: eslint(no-unused-vars): Identifier 'existsSync' is imported but never used.
error: [oxlint] src/case-102/sample.ts:1:10: sshkeda(no-sync-file-access): existsSync from fs reaches the file system synchronously
error: [oxlint] src/case-102/sample.ts:1:28: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-103/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fstatSync' is imported but never used.
error: [oxlint] src/case-103/sample.ts:1:10: sshkeda(no-sync-file-access): fstatSync from fs reaches the file system synchronously
error: [oxlint] src/case-103/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-104/sample.ts:1:10: eslint(no-unused-vars): Identifier 'lstatSync' is imported but never used.
error: [oxlint] src/case-104/sample.ts:1:10: sshkeda(no-sync-file-access): lstatSync from fs reaches the file system synchronously
error: [oxlint] src/case-104/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-105/sample.ts:1:10: eslint(no-unused-vars): Identifier 'opendirSync' is imported but never used.
error: [oxlint] src/case-105/sample.ts:1:10: sshkeda(no-sync-file-access): opendirSync from fs reaches the file system synchronously
error: [oxlint] src/case-105/sample.ts:1:29: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-106/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-106/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from fs reaches the file system synchronously
error: [oxlint] src/case-106/sample.ts:1:30: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-107/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readSync' is imported but never used.
error: [oxlint] src/case-107/sample.ts:1:10: sshkeda(no-sync-file-access): readSync from fs reaches the file system synchronously
error: [oxlint] src/case-107/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-108/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readdirSync' is imported but never used.
error: [oxlint] src/case-108/sample.ts:1:10: sshkeda(no-sync-file-access): readdirSync from fs reaches the file system synchronously
error: [oxlint] src/case-108/sample.ts:1:29: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-109/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readlinkSync' is imported but never used.
error: [oxlint] src/case-109/sample.ts:1:10: sshkeda(no-sync-file-access): readlinkSync from fs reaches the file system synchronously
error: [oxlint] src/case-109/sample.ts:1:30: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv' is imported but never used.
error: [oxlint] src/case-110/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readvSync' is imported but never used.
error: [oxlint] src/case-110/sample.ts:1:10: sshkeda(no-sync-file-access): readvSync from fs reaches the file system synchronously
error: [oxlint] src/case-110/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-111/sample.ts:1:10: eslint(no-unused-vars): Identifier 'realpathSync' is imported but never used.
error: [oxlint] src/case-111/sample.ts:1:10: sshkeda(no-sync-file-access): realpathSync from fs reaches the file system synchronously
error: [oxlint] src/case-111/sample.ts:1:30: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-112/sample.ts:1:10: eslint(no-unused-vars): Identifier 'statSync' is imported but never used.
error: [oxlint] src/case-112/sample.ts:1:10: sshkeda(no-sync-file-access): statSync from fs reaches the file system synchronously
error: [oxlint] src/case-112/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-113/sample.ts:1:10: eslint(no-unused-vars): Identifier 'statfsSync' is imported but never used.
error: [oxlint] src/case-113/sample.ts:1:10: sshkeda(no-sync-file-access): statfsSync from fs reaches the file system synchronously
error: [oxlint] src/case-113/sample.ts:1:28: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-114/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-114/sample.ts:1:10: sshkeda(no-sync-file-access): appendFileSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-115/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeFileSync' is imported but never used.
error: [oxlint] src/case-115/sample.ts:1:10: sshkeda(no-sync-file-access): writeFileSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-116/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeSync' is imported but never used.
error: [oxlint] src/case-116/sample.ts:1:10: sshkeda(no-sync-file-access): writeSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-117/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writevSync' is imported but never used.
error: [oxlint] src/case-117/sample.ts:1:10: sshkeda(no-sync-file-access): writevSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-118/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fsyncSync' is imported but never used.
error: [oxlint] src/case-118/sample.ts:1:10: sshkeda(no-sync-file-access): fsyncSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-119/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fdatasyncSync' is imported but never used.
error: [oxlint] src/case-119/sample.ts:1:10: sshkeda(no-sync-file-access): fdatasyncSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-12/sample.ts:1:34: sshkeda(no-namespace-aliases): Config is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-120/sample.ts:1:10: eslint(no-unused-vars): Identifier 'openSync' is imported but never used.
error: [oxlint] src/case-120/sample.ts:1:10: sshkeda(no-sync-file-access): openSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-121/sample.ts:1:10: eslint(no-unused-vars): Identifier 'closeSync' is imported but never used.
error: [oxlint] src/case-121/sample.ts:1:10: sshkeda(no-sync-file-access): closeSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-122/sample.ts:1:10: eslint(no-unused-vars): Identifier 'accessSync' is imported but never used.
error: [oxlint] src/case-122/sample.ts:1:10: sshkeda(no-sync-file-access): accessSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-123/sample.ts:1:10: eslint(no-unused-vars): Identifier 'existsSync' is imported but never used.
error: [oxlint] src/case-123/sample.ts:1:10: sshkeda(no-sync-file-access): existsSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-124/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fstatSync' is imported but never used.
error: [oxlint] src/case-124/sample.ts:1:10: sshkeda(no-sync-file-access): fstatSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-125/sample.ts:1:10: eslint(no-unused-vars): Identifier 'lstatSync' is imported but never used.
error: [oxlint] src/case-125/sample.ts:1:10: sshkeda(no-sync-file-access): lstatSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-126/sample.ts:1:10: eslint(no-unused-vars): Identifier 'opendirSync' is imported but never used.
error: [oxlint] src/case-126/sample.ts:1:10: sshkeda(no-sync-file-access): opendirSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-127/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-127/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-128/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readSync' is imported but never used.
error: [oxlint] src/case-128/sample.ts:1:10: sshkeda(no-sync-file-access): readSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-129/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readdirSync' is imported but never used.
error: [oxlint] src/case-129/sample.ts:1:10: sshkeda(no-sync-file-access): readdirSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-13/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-13/sample.ts:1:31: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-130/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readlinkSync' is imported but never used.
error: [oxlint] src/case-130/sample.ts:1:10: sshkeda(no-sync-file-access): readlinkSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-131/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readvSync' is imported but never used.
error: [oxlint] src/case-131/sample.ts:1:10: sshkeda(no-sync-file-access): readvSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-132/sample.ts:1:10: eslint(no-unused-vars): Identifier 'realpathSync' is imported but never used.
error: [oxlint] src/case-132/sample.ts:1:10: sshkeda(no-sync-file-access): realpathSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-133/sample.ts:1:10: eslint(no-unused-vars): Identifier 'statSync' is imported but never used.
error: [oxlint] src/case-133/sample.ts:1:10: sshkeda(no-sync-file-access): statSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-134/sample.ts:1:10: eslint(no-unused-vars): Identifier 'statfsSync' is imported but never used.
error: [oxlint] src/case-134/sample.ts:1:10: sshkeda(no-sync-file-access): statfsSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-135/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-136/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-136/sample.ts:1:25: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-137/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-138/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-139/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-139/sample.ts:1:25: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-14/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-14/sample.ts:1:25: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-140/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-141/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-142/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-142/sample.ts:1:46: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-143/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-143/sample.ts:1:74: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-143/sample.ts:1:84: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-144/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-144/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-145/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-145/sample.ts:1:74: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-145/sample.ts:1:84: sshkeda(no-namespace-aliases): moduleNamespace.Module is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-146/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-146/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-146/sample.ts:1:41: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-147/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-147/sample.ts:1:34: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-147/sample.ts:1:69: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-147/sample.ts:1:79: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-148/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-148/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-148/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-149/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-149/sample.ts:1:34: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-149/sample.ts:1:69: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-149/sample.ts:1:79: sshkeda(no-namespace-aliases): moduleNamespace.Module is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-15/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-15/sample.ts:1:26: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-150/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-150/sample.ts:1:45: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-151/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-151/sample.ts:1:54: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-151/sample.ts:1:73: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-151/sample.ts:1:83: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-152/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-152/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-152/sample.ts:1:45: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-153/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-153/sample.ts:1:54: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-153/sample.ts:1:73: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-153/sample.ts:1:83: sshkeda(no-namespace-aliases): moduleNamespace.Module is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-153/sample.ts:1:99: typescript(no-unsafe-member-access): Unsafe member access .Module on an \`error\` typed value.
error: [oxlint] src/case-154/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-155/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-156/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-157/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-158/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-158/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-159/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-159/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-16/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-160/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-160/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-161/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-161/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-162/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-162/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-162/sample.ts:1:76: typescript(no-unsafe-member-access): Unsafe member access .resolve on an \`error\` typed value.
error: [oxlint] src/case-163/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-163/sample.ts:1:51: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-163/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-163/sample.ts:1:90: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-163/sample.ts:1:95: typescript(no-unsafe-member-access): Unsafe member access .resolve on an \`error\` typed value.
error: [oxlint] src/case-164/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-164/sample.ts:1:38: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-164/sample.ts:1:45: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-164/sample.ts:1:76: typescript(no-unsafe-member-access): Unsafe member access .resolve on an \`error\` typed value.
error: [oxlint] src/case-165/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-165/sample.ts:1:44: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-165/sample.ts:1:51: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-165/sample.ts:1:58: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-165/sample.ts:1:90: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-165/sample.ts:1:95: typescript(no-unsafe-member-access): Unsafe member access .resolve on an \`error\` typed value.
error: [oxlint] src/case-166/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-167/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-168/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-168/sample.ts:1:25: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-169/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv0' is imported but never used.
error: [oxlint] src/case-170/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-171/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-172/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-172/sample.ts:1:46: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-173/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-174/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-175/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-175/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-176/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-176/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-177/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-177/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-178/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-178/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-178/sample.ts:1:41: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-179/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-179/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-18/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv0' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-180/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-180/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-181/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-181/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-181/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-182/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-182/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-183/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-183/sample.ts:1:51: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-183/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-183/sample.ts:1:90: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-184/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-184/sample.ts:1:45: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-185/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-185/sample.ts:1:38: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-185/sample.ts:1:45: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-186/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-186/sample.ts:1:44: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-186/sample.ts:1:51: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-186/sample.ts:1:58: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-186/sample.ts:1:90: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-187/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-187/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-187/sample.ts:1:46: typescript(no-unsafe-member-access): Unsafe member access .createRequire on an \`error\` typed value.
error: [oxlint] src/case-188/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-188/sample.ts:1:30: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-189/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-189/sample.ts:1:9: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-19/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv0' is imported but never used.
error: [oxlint] src/case-190/sample.ts:1:10: eslint(no-unused-vars): Identifier 'exit' is imported but never used.
error: [oxlint] src/case-191/sample.ts:1:10: eslint(no-unused-vars): Identifier 'exit' is imported but never used.
error: [oxlint] src/case-191/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-192/sample.ts:1:10: eslint(no-unused-vars): Identifier 'exit' is imported but never used.
error: [oxlint] src/case-193/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-194/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-195/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-195/sample.ts:1:8: import(default): No default export found in imported module "effect/sql"
error: [oxlint] src/case-196/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-197/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-197/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-198/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-198/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-198/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-199/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-199/sample.ts:1:25: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-20/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-200/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-200/sample.ts:1:25: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-201/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-202/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-203/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-204/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-205/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-206/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-207/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-208/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-209/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-210/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-211/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-212/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SQL' is imported but never used.
error: [oxlint] src/case-213/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-214/sample.ts:1:10: eslint(no-unused-vars): Identifier 'sql' is imported but never used.
error: [oxlint] src/case-215/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-215/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-216/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-216/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-217/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-217/sample.ts:1:28: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-218/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-218/sample.ts:1:28: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-219/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-219/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-219/sample.ts:1:35: sshkeda(no-namespace-aliases): Console is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-22/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-220/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-221/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-222/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-222/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-223/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-224/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-225/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stderr' is imported but never used.
error: [oxlint] src/case-226/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stderr' is imported but never used.
error: [oxlint] src/case-226/sample.ts:1:24: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-227/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stderr' is imported but never used.
error: [oxlint] src/case-228/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-229/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stdout' is imported but never used.
error: [oxlint] src/case-23/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv' is imported but never used.
error: [oxlint] src/case-230/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-231/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stderr' is imported but never used.
error: [oxlint] src/case-232/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-232/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-233/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-233/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-234/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-234/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-235/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-235/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-236/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-236/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-237/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-237/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-238/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-238/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-239/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-239/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-24/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-240/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-240/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-241/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-241/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-242/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-242/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-243/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-243/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-244/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-244/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-245/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-245/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-246/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-246/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-247/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-247/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-248/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-248/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-249/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-249/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:40: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-250/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-250/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-251/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-251/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-252/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-252/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-253/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-253/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-254/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-254/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-255/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-255/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-256/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-256/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-257/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-257/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-258/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-258/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-259/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-259/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:68: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:78: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-260/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-260/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-261/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-261/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-262/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-262/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-263/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-263/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-264/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-264/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-265/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-265/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-265/sample.ts:1:34: sshkeda(no-uncalled-members): Effect.repeatOrElse is used as a value instead of being called where it is named
error: [oxlint] src/case-266/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-266/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-267/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-267/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-267/sample.ts:1:34: sshkeda(no-uncalled-members): Effect.retryOrElse is used as a value instead of being called where it is named
error: [oxlint] src/case-268/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-268/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-269/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-269/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-27/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-270/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-270/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-271/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-271/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-272/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-272/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-273/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-273/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-274/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-274/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-275/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-275/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-276/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-276/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-277/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-277/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-278/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-278/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-279/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-279/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:34: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-28/sample.ts:1:63: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:73: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-280/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-280/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-281/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-281/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-282/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-282/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-283/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-283/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-284/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-284/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-285/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-285/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-286/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-286/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-287/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-287/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-288/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-288/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-289/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-289/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-290/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-290/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-291/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-291/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-292/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-292/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-293/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-293/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-294/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-294/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-295/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-295/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-296/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-296/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-297/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-297/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-298/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-298/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-299/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-299/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-3/sample.ts:1:41: import(namespace): "isConfigError" not found in imported namespace "./Config.js".
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:52: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-30/sample.ts:1:67: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-30/sample.ts:1:77: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-300/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-300/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-301/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-301/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-302/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-302/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-303/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-303/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-304/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-304/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-305/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-305/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-306/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-306/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-307/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-307/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-308/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-308/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-309/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-309/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-31/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-31/sample.ts:1:27: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-310/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-310/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-311/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-311/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-312/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-312/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-313/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-313/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-314/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-314/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-315/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-315/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-316/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-316/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-317/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-317/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-318/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-318/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-319/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-319/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-32/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-32/sample.ts:1:8: import(default): No default export found in imported module "effect/process/ChildProcess"
error: [oxlint] src/case-320/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-320/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-321/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-321/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-322/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-322/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-323/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-323/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-324/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-324/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-325/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-325/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-326/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-326/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-327/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-327/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-328/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-328/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-329/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-329/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-33/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-33/sample.ts:1:8: import(default): No default export found in imported module "effect/process/ChildProcessSpawner"
error: [oxlint] src/case-330/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-330/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-331/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-331/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-332/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-332/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-333/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-333/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-334/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-334/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-335/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-335/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-336/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-336/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-337/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-337/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-338/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-338/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-339/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-339/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:48: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-34/sample.ts:1:48: sshkeda(no-namespace-aliases): ChildProcess is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-340/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-340/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-341/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-341/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-342/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-342/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-343/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-343/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-344/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-344/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-345/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-345/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-346/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-346/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-347/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-347/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-348/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-348/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-349/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-349/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:76: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-35/sample.ts:1:86: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-350/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-350/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-351/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-351/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-352/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-352/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-353/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-353/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-354/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-354/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-355/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-355/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-356/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-356/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-357/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-357/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-358/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-358/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-359/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-359/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .addObserver on an \`error\` typed value.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:55: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-36/sample.ts:1:55: sshkeda(no-namespace-aliases): ChildProcessSpawner is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-360/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-360/sample.ts:1:9: eslint(no-unused-vars): Variable 'addObserver' is declared but never used.
error: [oxlint] src/case-361/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-361/sample.ts:1:24: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-362/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-362/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .pollUnsafe on an \`error\` typed value.
error: [oxlint] src/case-363/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-363/sample.ts:1:9: eslint(no-unused-vars): Variable 'pollUnsafe' is declared but never used.
error: [oxlint] src/case-364/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-364/sample.ts:1:23: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-365/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-365/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runCallback on an \`error\` typed value.
error: [oxlint] src/case-366/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-366/sample.ts:1:9: eslint(no-unused-vars): Variable 'runCallback' is declared but never used.
error: [oxlint] src/case-367/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-367/sample.ts:1:24: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-368/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-368/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runFork on an \`error\` typed value.
error: [oxlint] src/case-369/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-369/sample.ts:1:9: eslint(no-unused-vars): Variable 'runFork' is declared but never used.
error: [oxlint] src/case-37/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/sample.ts:1:83: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-37/sample.ts:1:93: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-370/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-370/sample.ts:1:20: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-371/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-371/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runPromise on an \`error\` typed value.
error: [oxlint] src/case-372/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-372/sample.ts:1:9: eslint(no-unused-vars): Variable 'runPromise' is declared but never used.
error: [oxlint] src/case-373/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-373/sample.ts:1:23: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-374/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-374/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runPromiseExit on an \`error\` typed value.
error: [oxlint] src/case-375/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-375/sample.ts:1:9: eslint(no-unused-vars): Variable 'runPromiseExit' is declared but never used.
error: [oxlint] src/case-376/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-376/sample.ts:1:27: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-377/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-377/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runSync on an \`error\` typed value.
error: [oxlint] src/case-378/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-378/sample.ts:1:9: eslint(no-unused-vars): Variable 'runSync' is declared but never used.
error: [oxlint] src/case-379/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-379/sample.ts:1:20: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-38/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-380/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-380/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runSyncExit on an \`error\` typed value.
error: [oxlint] src/case-381/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-381/sample.ts:1:9: eslint(no-unused-vars): Variable 'runSyncExit' is declared but never used.
error: [oxlint] src/case-382/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-382/sample.ts:1:24: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-383/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-383/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .runMain on an \`error\` typed value.
error: [oxlint] src/case-384/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-384/sample.ts:1:9: eslint(no-unused-vars): Variable 'runMain' is declared but never used.
error: [oxlint] src/case-385/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-385/sample.ts:1:20: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-386/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-386/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-387/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-387/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-387/sample.ts:1:63: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-388/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-388/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-389/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-389/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-39/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-390/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-390/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-391/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-391/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-392/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-392/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-393/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-393/sample.ts:1:32: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-394/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-394/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-395/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-395/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-396/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-396/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-397/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-397/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-398/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-398/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-398/sample.ts:1:66: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-399/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-399/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-4/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-40/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-40/sample.ts:1:45: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-400/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-400/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-400/sample.ts:1:66: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-401/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-401/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-402/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-402/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-402/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-403/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-403/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-404/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-404/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-404/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-405/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-405/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-406/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-406/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-406/sample.ts:1:67: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-407/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-407/sample.ts:1:40: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-408/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-408/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-408/sample.ts:1:68: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-409/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-409/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-41/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-41/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-41/sample.ts:1:40: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-410/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-410/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-410/sample.ts:1:64: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-411/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-411/sample.ts:1:39: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-412/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-412/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-412/sample.ts:1:67: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-413/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-413/sample.ts:1:40: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-414/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-414/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-414/sample.ts:1:68: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-415/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-415/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-416/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-416/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-416/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-417/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-417/sample.ts:1:40: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-418/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-418/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-418/sample.ts:1:68: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-419/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-419/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-42/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/sample.ts:1:44: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-420/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-420/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-420/sample.ts:1:64: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-421/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-421/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-422/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-422/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-422/sample.ts:1:66: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-423/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-423/sample.ts:1:42: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-424/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-424/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-424/sample.ts:1:70: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-425/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-425/sample.ts:1:41: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-426/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-426/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-426/sample.ts:1:69: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-427/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-427/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-428/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-428/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-428/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-429/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-429/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-43/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-430/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-430/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-430/sample.ts:1:66: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-431/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-431/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-432/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-432/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-432/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-433/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-433/sample.ts:1:41: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-434/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-434/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-434/sample.ts:1:69: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-435/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-435/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-436/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-436/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-436/sample.ts:1:64: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-437/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-437/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-438/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-438/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-438/sample.ts:1:65: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-439/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-439/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .accessSync on an \`error\` typed value.
error: [oxlint] src/case-44/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-44/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-440/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-440/sample.ts:1:9: eslint(no-unused-vars): Variable 'accessSync' is declared but never used.
error: [oxlint] src/case-441/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-441/sample.ts:1:23: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-442/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-442/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .existsSync on an \`error\` typed value.
error: [oxlint] src/case-443/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-443/sample.ts:1:9: eslint(no-unused-vars): Variable 'existsSync' is declared but never used.
error: [oxlint] src/case-444/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-444/sample.ts:1:23: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-445/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-445/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .fstatSync on an \`error\` typed value.
error: [oxlint] src/case-446/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-446/sample.ts:1:9: eslint(no-unused-vars): Variable 'fstatSync' is declared but never used.
error: [oxlint] src/case-447/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-447/sample.ts:1:22: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-448/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-448/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .lstatSync on an \`error\` typed value.
error: [oxlint] src/case-449/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-449/sample.ts:1:9: eslint(no-unused-vars): Variable 'lstatSync' is declared but never used.
error: [oxlint] src/case-45/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawn' is imported but never used.
error: [oxlint] src/case-450/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-450/sample.ts:1:22: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-451/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-451/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .opendirSync on an \`error\` typed value.
error: [oxlint] src/case-452/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-452/sample.ts:1:9: eslint(no-unused-vars): Variable 'opendirSync' is declared but never used.
error: [oxlint] src/case-453/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-453/sample.ts:1:24: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-454/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-454/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .readFileSync on an \`error\` typed value.
error: [oxlint] src/case-455/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-455/sample.ts:1:9: eslint(no-unused-vars): Variable 'readFileSync' is declared but never used.
error: [oxlint] src/case-456/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-456/sample.ts:1:25: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-457/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-457/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .readSync on an \`error\` typed value.
error: [oxlint] src/case-458/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-458/sample.ts:1:9: eslint(no-unused-vars): Variable 'readSync' is declared but never used.
error: [oxlint] src/case-459/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-459/sample.ts:1:21: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-46/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-46/sample.ts:1:31: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-460/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-460/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .readdirSync on an \`error\` typed value.
error: [oxlint] src/case-461/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-461/sample.ts:1:9: eslint(no-unused-vars): Variable 'readdirSync' is declared but never used.
error: [oxlint] src/case-462/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-462/sample.ts:1:24: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-463/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-463/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .readlinkSync on an \`error\` typed value.
error: [oxlint] src/case-464/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-464/sample.ts:1:9: eslint(no-unused-vars): Variable 'readlinkSync' is declared but never used.
error: [oxlint] src/case-465/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-465/sample.ts:1:25: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-466/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-466/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .readvSync on an \`error\` typed value.
error: [oxlint] src/case-467/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-467/sample.ts:1:9: eslint(no-unused-vars): Variable 'readvSync' is declared but never used.
error: [oxlint] src/case-468/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-468/sample.ts:1:22: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-469/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-469/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .realpathSync on an \`error\` typed value.
error: [oxlint] src/case-47/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-47/sample.ts:1:15: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-47/sample.ts:1:23: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-470/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-470/sample.ts:1:9: eslint(no-unused-vars): Variable 'realpathSync' is declared but never used.
error: [oxlint] src/case-471/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-471/sample.ts:1:25: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-472/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-472/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .statSync on an \`error\` typed value.
error: [oxlint] src/case-473/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-473/sample.ts:1:9: eslint(no-unused-vars): Variable 'statSync' is declared but never used.
error: [oxlint] src/case-474/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-474/sample.ts:1:21: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-475/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-475/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .statfsSync on an \`error\` typed value.
error: [oxlint] src/case-476/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-476/sample.ts:1:9: eslint(no-unused-vars): Variable 'statfsSync' is declared but never used.
error: [oxlint] src/case-477/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-477/sample.ts:1:23: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-478/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-478/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .appendFileSync on an \`error\` typed value.
error: [oxlint] src/case-479/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-479/sample.ts:1:9: eslint(no-unused-vars): Variable 'appendFileSync' is declared but never used.
error: [oxlint] src/case-48/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-480/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-480/sample.ts:1:27: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-481/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-481/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .writeFileSync on an \`error\` typed value.
error: [oxlint] src/case-482/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-482/sample.ts:1:9: eslint(no-unused-vars): Variable 'writeFileSync' is declared but never used.
error: [oxlint] src/case-483/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-483/sample.ts:1:26: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-484/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-484/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .writeSync on an \`error\` typed value.
error: [oxlint] src/case-485/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-485/sample.ts:1:9: eslint(no-unused-vars): Variable 'writeSync' is declared but never used.
error: [oxlint] src/case-486/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-486/sample.ts:1:22: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-487/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-487/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .writevSync on an \`error\` typed value.
error: [oxlint] src/case-488/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-488/sample.ts:1:9: eslint(no-unused-vars): Variable 'writevSync' is declared but never used.
error: [oxlint] src/case-489/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-489/sample.ts:1:23: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-49/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-49/sample.ts:1:25: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-490/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-490/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .fsyncSync on an \`error\` typed value.
error: [oxlint] src/case-491/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-491/sample.ts:1:9: eslint(no-unused-vars): Variable 'fsyncSync' is declared but never used.
error: [oxlint] src/case-492/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-492/sample.ts:1:22: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-493/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-493/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .fdatasyncSync on an \`error\` typed value.
error: [oxlint] src/case-494/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-494/sample.ts:1:9: eslint(no-unused-vars): Variable 'fdatasyncSync' is declared but never used.
error: [oxlint] src/case-495/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-495/sample.ts:1:26: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-496/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-496/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .openSync on an \`error\` typed value.
error: [oxlint] src/case-497/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-497/sample.ts:1:9: eslint(no-unused-vars): Variable 'openSync' is declared but never used.
error: [oxlint] src/case-498/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-498/sample.ts:1:21: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-499/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-499/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .closeSync on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-50/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-500/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-500/sample.ts:1:9: eslint(no-unused-vars): Variable 'closeSync' is declared but never used.
error: [oxlint] src/case-501/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-501/sample.ts:1:22: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-51/sample.ts:1:8: eslint(no-unused-vars): Identifier 'moduleValue' is imported but never used.
error: [oxlint] src/case-52/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-52/sample.ts:1:67: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-52/sample.ts:1:67: sshkeda(no-namespace-aliases): BunChildProcessSpawner is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-53/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-53/sample.ts:1:67: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-53/sample.ts:1:95: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-53/sample.ts:1:105: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-54/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-54/sample.ts:1:68: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-54/sample.ts:1:68: sshkeda(no-namespace-aliases): NodeChildProcessSpawner is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-55/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-55/sample.ts:1:67: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-55/sample.ts:1:96: eslint(no-unused-vars): Variable 'alias' is declared but never used.
error: [oxlint] src/case-55/sample.ts:1:106: sshkeda(no-namespace-aliases): moduleNamespace is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-56/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-57/sample.ts:1:10: eslint(no-unused-vars): Identifier 'spawnSync' is imported but never used.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-59/sample.ts:1:10: eslint(no-unused-vars): Identifier '$' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:21: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-60/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-60/sample.ts:1:38: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-61/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-61/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-61/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-62/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-62/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-63/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-63/sample.ts:1:42: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-64/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-64/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-64/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-65/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-65/sample.ts:1:41: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-66/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-67/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-67/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-68/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-69/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-70/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-70/sample.ts:1:22: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-71/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-72/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-72/sample.ts:1:10: sshkeda(no-sync-file-access): appendFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-73/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeFileSync' is imported but never used.
error: [oxlint] src/case-73/sample.ts:1:10: sshkeda(no-sync-file-access): writeFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-74/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeSync' is imported but never used.
error: [oxlint] src/case-74/sample.ts:1:10: sshkeda(no-sync-file-access): writeSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-75/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writevSync' is imported but never used.
error: [oxlint] src/case-75/sample.ts:1:10: sshkeda(no-sync-file-access): writevSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-76/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fsyncSync' is imported but never used.
error: [oxlint] src/case-76/sample.ts:1:10: sshkeda(no-sync-file-access): fsyncSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-77/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fdatasyncSync' is imported but never used.
error: [oxlint] src/case-77/sample.ts:1:10: sshkeda(no-sync-file-access): fdatasyncSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-78/sample.ts:1:10: eslint(no-unused-vars): Identifier 'openSync' is imported but never used.
error: [oxlint] src/case-78/sample.ts:1:10: sshkeda(no-sync-file-access): openSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-79/sample.ts:1:10: eslint(no-unused-vars): Identifier 'closeSync' is imported but never used.
error: [oxlint] src/case-79/sample.ts:1:10: sshkeda(no-sync-file-access): closeSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-8/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-80/sample.ts:1:10: eslint(no-unused-vars): Identifier 'accessSync' is imported but never used.
error: [oxlint] src/case-80/sample.ts:1:10: sshkeda(no-sync-file-access): accessSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-81/sample.ts:1:10: eslint(no-unused-vars): Identifier 'existsSync' is imported but never used.
error: [oxlint] src/case-81/sample.ts:1:10: sshkeda(no-sync-file-access): existsSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-82/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fstatSync' is imported but never used.
error: [oxlint] src/case-82/sample.ts:1:10: sshkeda(no-sync-file-access): fstatSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-83/sample.ts:1:10: eslint(no-unused-vars): Identifier 'lstatSync' is imported but never used.
error: [oxlint] src/case-83/sample.ts:1:10: sshkeda(no-sync-file-access): lstatSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-84/sample.ts:1:10: eslint(no-unused-vars): Identifier 'opendirSync' is imported but never used.
error: [oxlint] src/case-84/sample.ts:1:10: sshkeda(no-sync-file-access): opendirSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-85/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-85/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-86/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readSync' is imported but never used.
error: [oxlint] src/case-86/sample.ts:1:10: sshkeda(no-sync-file-access): readSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-87/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readdirSync' is imported but never used.
error: [oxlint] src/case-87/sample.ts:1:10: sshkeda(no-sync-file-access): readdirSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-88/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readlinkSync' is imported but never used.
error: [oxlint] src/case-88/sample.ts:1:10: sshkeda(no-sync-file-access): readlinkSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-89/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readvSync' is imported but never used.
error: [oxlint] src/case-89/sample.ts:1:10: sshkeda(no-sync-file-access): readvSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-9/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv' is imported but never used.
error: [oxlint] src/case-90/sample.ts:1:10: eslint(no-unused-vars): Identifier 'realpathSync' is imported but never used.
error: [oxlint] src/case-90/sample.ts:1:10: sshkeda(no-sync-file-access): realpathSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-91/sample.ts:1:10: eslint(no-unused-vars): Identifier 'statSync' is imported but never used.
error: [oxlint] src/case-91/sample.ts:1:10: sshkeda(no-sync-file-access): statSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-92/sample.ts:1:10: eslint(no-unused-vars): Identifier 'statfsSync' is imported but never used.
error: [oxlint] src/case-92/sample.ts:1:10: sshkeda(no-sync-file-access): statfsSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-93/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-93/sample.ts:1:10: sshkeda(no-sync-file-access): appendFileSync from fs reaches the file system synchronously
error: [oxlint] src/case-93/sample.ts:1:32: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-94/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeFileSync' is imported but never used.
error: [oxlint] src/case-94/sample.ts:1:10: sshkeda(no-sync-file-access): writeFileSync from fs reaches the file system synchronously
error: [oxlint] src/case-94/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-95/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeSync' is imported but never used.
error: [oxlint] src/case-95/sample.ts:1:10: sshkeda(no-sync-file-access): writeSync from fs reaches the file system synchronously
error: [oxlint] src/case-95/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-96/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writevSync' is imported but never used.
error: [oxlint] src/case-96/sample.ts:1:10: sshkeda(no-sync-file-access): writevSync from fs reaches the file system synchronously
error: [oxlint] src/case-96/sample.ts:1:28: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-97/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fsyncSync' is imported but never used.
error: [oxlint] src/case-97/sample.ts:1:10: sshkeda(no-sync-file-access): fsyncSync from fs reaches the file system synchronously
error: [oxlint] src/case-97/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-98/sample.ts:1:10: eslint(no-unused-vars): Identifier 'fdatasyncSync' is imported but never used.
error: [oxlint] src/case-98/sample.ts:1:10: sshkeda(no-sync-file-access): fdatasyncSync from fs reaches the file system synchronously
error: [oxlint] src/case-98/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-99/sample.ts:1:10: eslint(no-unused-vars): Identifier 'openSync' is imported but never used.
error: [oxlint] src/case-99/sample.ts:1:10: sshkeda(no-sync-file-access): openSync from fs reaches the file system synchronously
error: [oxlint] src/case-99/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.`,
  everyVariableIsConst: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'total' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const total is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-1/sample.ts:1:12: eslint(no-unused-vars): Variable 'item' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:27: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-2/sample.ts:1:13: eslint(no-unused-vars): Variable 'index' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:20: eslint(no-unused-vars): Variable 'item' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:29: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:35: typescript(no-unsafe-member-access): Unsafe member access .entries on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:46: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-3/sample.ts:1:12: eslint(no-unused-vars): Variable 'key' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:27: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-4/sample.ts:1:1: sshkeda(no-while): for loops on a condition or counter that outside state must change
error: [oxlint] src/case-4/sample.ts:1:29: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-4/sample.ts:1:44: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-5/sample.ts:1:5: eslint(no-unused-vars): Variable 'total' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:5: eslint(no-unused-vars): Variable 'first' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:16: eslint(no-unused-vars): Variable 'second' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Variable 'item' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:25: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-8/sample.ts:1:5: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-8/sample.ts:1:16: eslint(no-unused-vars): Variable 'rest' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:5: eslint(no-unused-vars): Variable 'count' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:10: typescript(no-inferrable-types): Type can be trivially inferred from the initializer
error: [oxlint] src/case-9/sample.ts:1:25: eslint(no-unused-vars): Variable 'first' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:41: eslint(no-unused-vars): Variable 'others' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:50: typescript(array-type): Array type using 'Array<number>' is forbidden. Use 'number[]' instead.`,
  existsFailuresAreNotRecovered: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:18: eslint(no-unused-vars): Identifier 'FileSystem' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:83: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-10/sample.ts:1:83: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-10/sample.ts:1:94: typescript(no-unsafe-member-access): Unsafe member access .exists on an \`any\` value.
error: [oxlint] src/case-10/sample.ts:1:107: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-10/sample.ts:1:112: sshkeda(no-unnamed-recovery): Effect.orElseSucceed handles failures it does not name
error: [oxlint] src/case-10/sample.ts:1:139: sshkeda(no-fixed-fallbacks): Effect.orElseSucceed answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:58: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-11/sample.ts:1:64: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:71: typescript(no-unsafe-member-access): Unsafe member access .gen on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:96: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-11/sample.ts:1:127: typescript(no-unsafe-member-access): Unsafe member access .FileSystem on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:139: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-11/sample.ts:1:153: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-11/sample.ts:1:164: typescript(no-unsafe-member-access): Unsafe member access .exists on an \`any\` value.
error: [oxlint] src/case-11/sample.ts:1:177: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-11/sample.ts:1:189: typescript(no-unsafe-member-access): Unsafe member access .option on an \`error\` typed value.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-12/sample.ts:1:103: eslint(no-unused-vars): Variable 'fileSystem' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:146: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-12/sample.ts:1:153: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:185: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-12/sample.ts:1:192: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-12/sample.ts:1:197: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:186: sshkeda(no-fixed-fallbacks): Effect.catchTags answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-13/sample.ts:1:211: unicorn(no-immediate-mutation): Do not assign a property immediately after initializing an object literal.
error: [oxlint] src/case-13/sample.ts:1:247: typescript(no-unsafe-return): Unsafe return of type \`Effect<never, any, never>\` from function with return type \`Effect<boolean, never, never>\`.
error: [oxlint] src/case-13/sample.ts:1:299: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-16/sample.ts:1:208: eslint(no-dupe-keys): Duplicate key 'PlatformError'
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-17/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-17/sample.ts:1:232: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-18/sample.ts:1:155: eslint(no-unused-vars): Function 'absent' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-18/sample.ts:1:198: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-18/sample.ts:1:215: eslint(no-shadow): 'absent' is already declared in the upper scope.
error: [oxlint] src/case-18/sample.ts:1:250: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-18/sample.ts:1:294: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (e: PlatformError) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-19/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-19/sample.ts:1:198: eslint(no-func-assign): 'absent' is a function.
error: [oxlint] src/case-19/sample.ts:1:270: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-2/sample.ts:1:245: typescript(no-unsafe-call): Unsafe construction of a(n) \`error\` type typed value.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-20/sample.ts:1:155: eslint(no-unused-vars): Function 'absent' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-20/sample.ts:1:206: eslint(no-shadow): 'absent' is already declared in the upper scope.
error: [oxlint] src/case-20/sample.ts:1:206: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-20/sample.ts:1:278: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-21/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-21/sample.ts:1:173: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-22/sample.ts:1:180: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-22/sample.ts:1:224: eslint(no-use-before-define): 'absent' was used before it was defined.
error: [oxlint] src/case-22/sample.ts:1:234: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-22/sample.ts:1:243: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-22/sample.ts:1:261: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-23/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-23/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-23/sample.ts:1:173: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-23/sample.ts:1:254: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:172: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-24/sample.ts:1:216: eslint(no-use-before-define): 'absent' was used before it was defined.
error: [oxlint] src/case-24/sample.ts:1:230: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-24/sample.ts:1:257: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-25/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-25/sample.ts:1:173: sshkeda(no-fixed-fallbacks): Effect.catchTags answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-25/sample.ts:1:230: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-26/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-26/sample.ts:1:173: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-26/sample.ts:1:212: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-26/sample.ts:1:243: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:146: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-27/sample.ts:1:155: unicorn(consistent-function-scoping): Function \`absent\` does not capture any variables from its parent scope
error: [oxlint] src/case-27/sample.ts:1:173: sshkeda(no-fixed-fallbacks): Effect.catchCause answers every cause with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-27/sample.ts:1:220: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-27/sample.ts:1:231: sshkeda(no-unnamed-recovery): Effect.catchCause handles failures it does not name
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-28/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-29/sample.ts:1:216: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-29/sample.ts:1:266: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-3/sample.ts:1:228: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-30/sample.ts:1:162: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-30/sample.ts:1:181: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-30/sample.ts:1:245: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-31/sample.ts:1:103: eslint(no-unused-vars): Variable 'fileSystem' is declared but never used.
error: [oxlint] src/case-31/sample.ts:1:198: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-31/sample.ts:1:209: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-32/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-32/sample.ts:1:228: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value Effect.succeedNone and never reads the failure
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-33/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-33/sample.ts:1:242: sshkeda(no-fixed-fallbacks): Effect.catchTags answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:96: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-34/sample.ts:1:291: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-35/sample.ts:1:160: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-35/sample.ts:1:179: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-35/sample.ts:1:220: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-36/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-36/sample.ts:1:228: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-37/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-37/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-37/sample.ts:1:259: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value true and never reads the failure
error: [oxlint] src/case-38/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-38/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-38/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-38/sample.ts:1:239: eslint(arrow-body-style): Unexpected block statement surrounding arrow body.
error: [oxlint] src/case-38/sample.ts:1:248: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-39/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-39/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-39/sample.ts:1:229: sshkeda(no-fixed-fallbacks): Effect.catchTags answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-40/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-40/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-40/sample.ts:1:194: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-40/sample.ts:1:224: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-41/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-41/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-41/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-41/sample.ts:1:189: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-41/sample.ts:1:208: sshkeda(no-fixed-fallbacks): Effect.catch answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-42/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-42/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-42/sample.ts:1:189: sshkeda(no-unnamed-recovery): Effect.catchCause handles failures it does not name
error: [oxlint] src/case-42/sample.ts:1:213: sshkeda(no-fixed-fallbacks): Effect.catchCause answers every cause with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-43/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-43/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-43/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-43/sample.ts:1:189: sshkeda(no-unnamed-recovery): Effect.orElseSucceed handles failures it does not name
error: [oxlint] src/case-43/sample.ts:1:216: sshkeda(no-fixed-fallbacks): Effect.orElseSucceed answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-44/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-44/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-44/sample.ts:1:160: sshkeda(no-unnamed-recovery): Effect.orElseSucceed handles failures it does not name
error: [oxlint] src/case-44/sample.ts:1:199: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-44/sample.ts:1:212: sshkeda(no-fixed-fallbacks): Effect.orElseSucceed answers every failure with the fixed value false and never reads the failure
error: [oxlint] src/case-45/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-45/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-45/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-45/sample.ts:1:189: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-46/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-46/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-46/sample.ts:1:160: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-46/sample.ts:1:202: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-47/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-47/sample.ts:1:183: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-47/sample.ts:1:221: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-48/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-48/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-48/sample.ts:1:225: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-49/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-49/sample.ts:1:161: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-49/sample.ts:1:172: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-5/sample.ts:1:204: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (a: boolean) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:250: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-50/sample.ts:1:34: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-50/sample.ts:1:197: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-50/sample.ts:1:208: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-6/sample.ts:1:189: sshkeda(no-unnamed-recovery): Effect.result handles failures it does not name
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:186: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-7/sample.ts:1:197: sshkeda(no-unnamed-recovery): Effect.option handles failures it does not name
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:30: eslint(no-unused-vars): Identifier 'pipe' is imported but never used.
error: [oxlint] src/case-8/sample.ts:1:218: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-8/sample.ts:1:272: sshkeda(no-fixed-fallbacks): Effect.catchTag answers PlatformError with the fixed value false and never reads the failure
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:85: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-9/sample.ts:1:107: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-9/sample.ts:1:121: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-9/sample.ts:1:127: typescript(no-unsafe-member-access): Unsafe member access .exists on an \`any\` value.
error: [oxlint] src/case-9/sample.ts:1:139: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-9/sample.ts:1:144: sshkeda(no-unnamed-recovery): Effect.orElseSucceed handles failures it does not name
error: [oxlint] src/case-9/sample.ts:1:171: sshkeda(no-fixed-fallbacks): Effect.orElseSucceed answers every failure with the fixed value false and never reads the failure`,
  expandsAbbreviationsAcrossNamingStyles: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'message' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const message is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'userId' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const userId is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'strings' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:7: sshkeda(no-loose-literal-constants): const strings is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'msg' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: sshkeda(no-loose-literal-constants): const msg is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'exprOptions' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:7: sshkeda(no-loose-literal-constants): const exprOptions is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Variable 'MAX_LEN' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:7: eslint(no-unused-vars): Variable 'tmp_dir' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:7: sshkeda(no-loose-literal-constants): const tmp_dir is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-15/sample.ts:1:7: eslint(no-unused-vars): Variable 'prevCwd' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:7: sshkeda(no-loose-literal-constants): const prevCwd is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-16/sample.ts:1:7: eslint(no-unused-vars): Variable 'confPath' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:7: sshkeda(no-loose-literal-constants): const confPath is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-17/sample.ts:1:7: eslint(no-unused-vars): Variable 'CFG_FILE' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:7: eslint(no-unused-vars): Variable 'outputDir' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:7: sshkeda(no-loose-literal-constants): const outputDir is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-19/sample.ts:1:7: eslint(no-unused-vars): Variable 'dirs' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:7: sshkeda(no-loose-literal-constants): const dirs is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'htmlUrl' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: sshkeda(no-loose-literal-constants): const htmlUrl is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-20/sample.ts:1:7: eslint(no-unused-vars): Variable 'fs' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:7: eslint(no-unused-vars): Variable 'call' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:34: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.
error: [oxlint] src/case-22/sample.ts:1:7: eslint(no-unused-vars): Variable 'commandArgs' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:7: sshkeda(no-loose-literal-constants): const commandArgs is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'parseJsonHttp' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'MAX_RETRIES' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'config' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-5/sample.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'execution' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:7: sshkeda(no-loose-literal-constants): const execution is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'exec' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'execOptions' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:7: sshkeda(no-loose-literal-constants): const execOptions is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-9/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Class 'ExecFailed' is declared but never used.`,
  exportedMembersKeepUnknownOutOfTheirReturns: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:15: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-0/sample.ts:1:15: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-1/sample.ts:1:30: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-11/sample.ts:1:1: import(no-anonymous-default-export): Assign object to a variable before exporting as module default
error: [oxlint] src/case-11/sample.ts:1:30: eslint(object-shorthand): Expected method shorthand.
error: [oxlint] src/case-2/sample.ts:1:22: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-2/sample.ts:1:22: eslint(no-unused-private-class-members): 'read' is defined but never used.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'STORE' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:22: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-5/sample.ts:1:22: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-6/sample.ts:1:1: import(no-anonymous-default-export): Unexpected default export of anonymous class
error: [oxlint] src/case-6/sample.ts:1:28: eslint(class-methods-use-this): Expected method \`value\` to have this.
error: [oxlint] src/case-6/sample.ts:1:28: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor value.
error: [oxlint] src/case-7/sample.ts:1:22: eslint(class-methods-use-this): Expected method \`load\` to have this.
error: [oxlint] src/case-7/sample.ts:1:22: typescript(explicit-member-accessibility): Missing accessibility modifier on class property load.
error: [oxlint] src/case-8/sample.ts:1:30: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-8/sample.ts:1:30: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.`,
  dependencyMembersAreNotBypassed: `error: [oxlint] src/case-4/sample.ts:3:35: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-4/sample.ts:3:39: typescript(dot-notation): ["client"] is better written in dot notation.
error: [oxlint] src/case-8/sample.ts:2:3: eslint(no-console): Unexpected console statement.
error: [oxlint] tests/case-5/sample.ts:4:35: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.`,
  failureBearingValuesNeedAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:117: sshkeda(no-fixed-fallbacks): Effect.match answers every failure with the fixed value "fallback" and never reads the failure
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:81: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Result<unknown, unknown>.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:87: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Result<unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:85: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Result<unknown, unknown>.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:91: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Result<unknown, unknown>.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:123: sshkeda(no-fixed-fallbacks): Effect.matchEffect answers every failure with the fixed value Effect.void and never reads the failure`,
  failuresAsResultsNeedAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:55: eslint(no-useless-computed-key): Unnecessarily computed property \`"concurrency"\` found.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .all on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:67: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  failuresLeavingTheCallerNeedAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:85: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-0/sample.ts:1:85: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-0/sample.ts:1:90: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-0/sample.ts:1:136: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Deferred<Exit<unknown, unknown>, unknown>.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:85: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-1/sample.ts:1:85: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-1/sample.ts:1:90: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-1/sample.ts:1:134: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Deferred<string, unknown>.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:96: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Context<unknown>.
error: [oxlint] src/case-10/sample.ts:1:105: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-10/sample.ts:1:134: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Context<unknown>.
error: [oxlint] src/case-10/sample.ts:1:143: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-10/sample.ts:1:169: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Context<unknown>.
error: [oxlint] src/case-10/sample.ts:1:178: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-11/sample.ts:1:43: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-11/sample.ts:1:43: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-11/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .runPromise on an \`any\` value.
error: [oxlint] src/case-11/sample.ts:1:68: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`any\` value.
error: [oxlint] src/case-11/sample.ts:1:80: sshkeda(no-fixed-fallbacks): catch answers every rejection with the fixed value "fallback" and never reads the failure
error: [oxlint] src/case-12/sample.ts:1:51: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-12/sample.ts:1:80: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-12/sample.ts:1:87: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-12/sample.ts:1:119: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value "fallback" and never reads the failure
error: [oxlint] src/case-13/sample.ts:1:43: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-13/sample.ts:1:43: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-13/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .runFork on an \`any\` value.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:90: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type FiberSet<unknown, unknown>.
error: [oxlint] src/case-14/sample.ts:1:95: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type { readonly propagateInterruption?: boolean | undefined; readonly startImmediately?: boolean | undefined; } | undefined.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:107: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type FiberMap<unknown, unknown, unknown>.
error: [oxlint] src/case-15/sample.ts:1:140: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type FiberHandle<unknown, unknown>.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-2/sample.ts:1:67: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-2/sample.ts:1:72: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:70: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-5/sample.ts:1:70: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-5/sample.ts:1:75: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:91: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Scope.
error: [oxlint] src/case-6/sample.ts:1:97: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type { readonly startImmediately?: boolean | undefined; readonly uninterruptible?: "inherit" | boolean | undefined; } | undefined.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:117: sshkeda(no-fixed-fallbacks): catch answers every rejection with the fixed value "fallback" and never reads the failure
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:134: sshkeda(no-fixed-fallbacks): catch answers every rejection with the fixed value "fallback" and never reads the failure
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:135: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value "fallback" and never reads the failure`,
  failuresStoredOrObservedNeedAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:111: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Deferred<unknown, unknown>.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:91: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Deferred<number, unknown>.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:77: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:87: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:111: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, never>.
error: [oxlint] src/case-14/sample.ts:1:137: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (exit: Exit<unknown, unknown>) => void.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:88: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, never>.
error: [oxlint] src/case-15/sample.ts:1:96: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-16/sample.ts:1:43: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-16/sample.ts:1:43: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-16/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .runPromiseExit on an \`any\` value.
error: [oxlint] src/case-17/sample.ts:1:43: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-17/sample.ts:1:43: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-17/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access ["runSyncExit"] on an \`any\` value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:75: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:95: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Channel<unknown, unknown, unknown, unknown, unknown, unknown, unknown>.
error: [oxlint] src/case-7/sample.ts:1:104: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Queue<unknown, unknown>.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:83: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Stream<unknown, unknown, unknown>.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:100: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type PubSub<unknown>.
error: [oxlint] src/case-9/sample.ts:1:108: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type { readonly shutdownOnEnd?: boolean | undefined; } | undefined.`,
  fixedModuleValuesUseConstantCase: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'WORKER_STOP_TIMEOUT' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'label' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'now' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:13: eslint(no-restricted-properties): 'Date.now' is restricted from being used.
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'pattern' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:17: eslint(require-unicode-regexp): Use the 'u' flag.
error: [oxlint] src/case-13/sample.ts:1:9: eslint(no-unused-vars): Variable 'timeout' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:1: sshkeda(no-let): let declares timeout, which can be reassigned
error: [oxlint] src/case-14/sample.ts:1:5: eslint(no-unused-vars): Variable 'timeout' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Function 'run' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:7: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:7: sshkeda(no-retired-words): \`settings\` uses the retired word settings
error: [oxlint] src/case-16/sample.ts:1:20: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-17/sample.ts:1:7: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:7: sshkeda(no-retired-words): \`settings\` uses the retired word settings
error: [oxlint] src/case-17/sample.ts:1:26: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-18/sample.ts:1:7: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:7: sshkeda(no-retired-words): \`settings\` uses the retired word settings
error: [oxlint] src/case-18/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-19/sample.ts:1:7: eslint(no-unused-vars): Variable 'workerStopTimeout' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'RETRIES_2' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:7: eslint(no-unused-vars): Variable 'verbose' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:7: eslint(no-unused-vars): Variable 'offset' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:7: eslint(no-unused-vars): Variable 'big' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:7: eslint(no-unused-vars): Variable 'greeting' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:7: eslint(no-unused-vars): Variable 'limits' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:7: eslint(no-unused-vars): Variable 'offsets' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:44: typescript(array-type): Array type using 'ReadonlyArray<number>' is forbidden. Use 'readonly number[]' instead.
error: [oxlint] src/case-27/sample.ts:1:7: eslint(no-unused-vars): Variable 'kind' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:7: eslint(no-unused-vars): Variable 'Timeout' is declared but never used.
error: [oxlint] src/case-29/sample.ts:1:7: eslint(no-unused-vars): Variable 'nothing' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'LIMITS' is declared but never used.
error: [oxlint] src/case-30/sample.ts:1:7: eslint(no-unused-vars): Variable 'missing' is declared but never used.
error: [oxlint] src/case-31/sample.ts:1:7: eslint(no-unused-vars): Variable 'worker_stop_timeout' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'OFFSETS' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:44: typescript(array-type): Array type using 'ReadonlyArray<number>' is forbidden. Use 'readonly number[]' instead.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:64: eslint(no-unused-vars): Variable 'workerPool' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:102: eslint(no-unused-vars): Variable 'Payload' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:137: eslint(no-unused-vars): Variable 'live' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'handler' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:29: eslint(no-empty-function): Unexpected empty function \`handler\`
error: [oxlint] src/case-8/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'Store' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:15: typescript(no-extraneous-class): Unexpected empty class.`,
  forgetsReassignedDateTimeFormatters: `error: [oxlint] src/case-0/sample.ts:1:1: sshkeda(no-let): let declares formatter, which can be reassigned
error: [oxlint] src/case-1/sample.ts:1:1: sshkeda(no-let): let declares formatter, which can be reassigned
error: [oxlint] src/case-2/sample.ts:1:1: sshkeda(no-let): let declares formatter, which can be reassigned`,
  grantedFilesDeclareOnlyListedNamedServices: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:41: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:1: sshkeda(no-unused-service-grants): granted service Store is not declared here
error: [oxlint] src/case-1/sample.ts:1:41: eslint(no-unused-vars): Class 'Cache' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:1: sshkeda(no-unused-service-grants): granted service Store is not declared here
error: [oxlint] src/case-2/sample.ts:1:41: eslint(no-unused-vars): Variable 'service' is declared but never used.`,
  grantedServicesAreDeclared: `error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:41: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:50: eslint(no-unused-vars): Variable 'Store' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:50: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:49: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:40: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:54: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:41: eslint(no-unused-vars): Class 'Cache' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:55: sshkeda(no-service-declarations): Context.Service declares unlisted service Cache`,
  indexFilesHoldOnlyWiring: `error: [oxlint] src/case-0/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-0/store/index.ts:6:10: sshkeda(no-re-exports): export plugin re-exports plugin, imported from ./internal/make.ts
error: [oxlint] src/case-0/store/index.ts:7:13: sshkeda(no-type-declarations): type Size is declared
error: [oxlint] src/case-0/store/index.ts:11:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-0/store/index.ts:11:22: typescript(no-unsafe-call): Unsafe construction of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/store/index.ts:11:32: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/store/index.ts:11:44: eslint(no-magic-numbers): No magic number: -0n
error: [oxlint] src/case-0/store/index.ts:11:49: eslint(no-magic-numbers): No magic number: 2.5
error: [oxlint] src/case-0/store/index.ts:12:14: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-0/store/index.ts:14:14: eslint(no-sparse-arrays): Unexpected comma in middle of array
error: [oxlint] src/case-0/store/index.ts:14:16: typescript(no-unsafe-assignment): Unsafe spread of an error typed value in an array.
error: [oxlint] src/case-0/store/index.ts:14:26: typescript(no-unsafe-member-access): Unsafe member access .sizes on an \`error\` typed value.
error: [oxlint] src/case-0/store/index.ts:16:24: typescript(no-unsafe-member-access): Unsafe member access .size on an \`error\` typed value.
error: [oxlint] src/case-0/store/index.ts:18:3: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-0/store/index.ts:18:11: typescript(no-unsafe-member-access): Unsafe member access .key on an \`error\` typed value.
error: [oxlint] src/case-0/store/index.ts:18:24: typescript(no-unsafe-member-access): Computed name [Reader.key] resolves to an \`error\` typed value.
error: [oxlint] src/case-0/store/index.ts:18:24: typescript(no-unsafe-member-access): Unsafe member access [Reader.key] on an \`error\` typed value.
error: [oxlint] src/case-0/store/index.ts:18:31: typescript(no-unsafe-member-access): Unsafe member access .key on an \`error\` typed value.
error: [oxlint] src/case-0/store/index.ts:19:3: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-0/store/index.ts:20:13: typescript(no-restricted-types): Do not use \`object\` as a type
error: [oxlint] src/case-0/store/index.ts:21:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-0/store/index.ts:21:30: typescript(no-non-null-assertion): Forbidden non-null assertion.
error: [oxlint] src/case-0/store/index.ts:21:30: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/store/index.ts:22:25: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-0/store/index.ts:22:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/store/index.ts:23:8: sshkeda(no-declared-values): DECLARED is declared without an implementation
error: [oxlint] src/case-0/store/index.ts:24:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-1/store/index.ts:3:1: sshkeda(no-re-exports): export default re-exports plugin, imported from ./internal/make.ts
error: [oxlint] src/case-10/store/index.js:1:1: sshkeda(no-vague-file-names): file name index.js is index but is not an entry
error: [oxlint] src/case-11/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-11/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-12/store/index.ts:3:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-13/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-13/store/index.ts:3:1: import(no-anonymous-default-export): Unexpected default export of anonymous function
error: [oxlint] src/case-13/store/index.ts:3:28: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-14/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-14/store/index.ts:3:1: import(no-anonymous-default-export): Assign arrow function to a variable before exporting as module default
error: [oxlint] src/case-14/store/index.ts:3:22: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-15/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-15/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-15/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-15/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-15/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-15/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-15/store/index.ts:3:37: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Key<unknown, unknown>.
error: [oxlint] src/case-15/store/index.ts:3:58: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-16/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-16/store/index.ts:7:28: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-17/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-17/store/index.ts:3:8: import(no-mutable-exports): Exporting mutable 'let' binding, use 'const' instead.
error: [oxlint] src/case-17/store/index.ts:3:8: sshkeda(no-let): let declares SIZE, which can be reassigned
error: [oxlint] src/case-17/store/index.ts:4:8: eslint(no-var): Unexpected var, use let or const instead.
error: [oxlint] src/case-17/store/index.ts:4:8: import(no-mutable-exports): Exporting mutable 'var' binding, use 'const' instead.
error: [oxlint] src/case-18/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-18/store/index.ts:3:1: sshkeda(no-re-exports): export = replaces the module's exports
error: [oxlint] src/case-18/store/index.ts:3:16: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-19/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-19/store/index.ts:3:8: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-2/store/index.ts:1:1: sshkeda(no-re-exports): export * from ./internal/make.ts re-exports another module
error: [oxlint] src/case-20/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-20/store/index.ts:3:21: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-21/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-21/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-21/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-21/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-21/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-21/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-21/store/index.ts:3:23: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-22/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-22/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-22/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-22/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-22/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-22/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-22/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-23/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-23/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-23/store/index.ts:3:28: typescript(no-unsafe-member-access): Unsafe member access .size on an \`error\` typed value.
error: [oxlint] src/case-24/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-24/store/index.ts:3:29: typescript(no-unsafe-member-access): Unsafe member access .size on an \`error\` typed value.
error: [oxlint] src/case-25/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-25/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-25/store/index.ts:3:29: typescript(no-unsafe-member-access): Unsafe member access .size on an \`error\` typed value.
error: [oxlint] src/case-26/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-26/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-26/store/index.ts:3:23: typescript(no-unsafe-call): Unsafe use of a(n) \`error\` type typed template tag.
error: [oxlint] src/case-27/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-27/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-27/store/index.ts:3:29: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-28/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-28/store/index.ts:3:23: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-29/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-29/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-29/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-29/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-29/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-29/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-29/store/index.ts:3:23: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-29/store/index.ts:3:38: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-29/store/index.ts:3:50: eslint(no-magic-numbers): No magic number: 2
error: [oxlint] src/case-29/store/index.ts:3:69: typescript(no-unsafe-member-access): Unsafe member access .size on an \`error\` typed value.
error: [oxlint] src/case-29/store/index.ts:3:76: eslint(no-magic-numbers): No magic number: 2
error: [oxlint] src/case-3/store/index.ts:1:26: sshkeda(no-type-declarations): interface Shape is declared
error: [oxlint] src/case-30/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-30/store/index.ts:3:8: typescript(no-unsafe-member-access): Unsafe member access .size on an \`error\` typed value.
error: [oxlint] src/case-31/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-31/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-31/store/index.ts:3:16: sshkeda(no-re-exports): export size is initialized to Reader.size, a member of Reader imported from ./internal/make.ts
error: [oxlint] src/case-32/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-32/store/index.ts:3:13: sshkeda(no-type-declarations): enum Mode is declared
error: [oxlint] src/case-33/web/index.tsx:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/web/index.tsx:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-33/web/index.tsx:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-34/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-34/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-35/store/index.ts:3:27: typescript(no-unsafe-member-access): Unsafe member access .items on an \`error\` typed value.
error: [oxlint] src/case-35/store/index.ts:4:3: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-36/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-36/store/index.ts:3:1: sshkeda(no-while): while loops on a condition or counter that outside state must change
error: [oxlint] src/case-36/store/index.ts:3:8: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-36/store/index.ts:3:15: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-37/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-37/store/index.ts:3:1: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-38/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-38/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-38/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-38/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-38/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-38/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-38/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-38/store/index.ts:4:3: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-38/store/index.ts:5:9: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-39/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-39/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-39/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-39/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-39/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-39/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-39/store/index.ts:3:1: sshkeda(no-lone-blocks): block declares no let, const, using, class or function, so its braces scope nothing
error: [oxlint] src/case-39/store/index.ts:4:3: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-4/store/index.ts:3:14: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-4/store/index.ts:3:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-4/store/index.ts:3:18: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/store/index.ts:4:3: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-4/store/index.ts:4:3: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-4/store/index.ts:4:7: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/store/index.ts:4:12: eslint(no-magic-numbers): No magic number: 2
error: [oxlint] src/case-40/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-40/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-40/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-40/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-40/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-40/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-40/store/index.ts:3:5: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-40/store/index.ts:4:3: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-41/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-41/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-41/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-41/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-41/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-41/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-41/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-41/store/index.ts:4:3: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-42/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-42/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-42/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-42/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-42/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-42/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-42/store/index.ts:3:23: eslint(curly): Expected { after 'if' condition.
error: [oxlint] src/case-42/store/index.ts:3:23: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-43/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-43/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-43/store/index.ts:3:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-43/store/index.ts:3:15: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-43/store/index.ts:4:14: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-44/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-44/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-44/store/index.ts:3:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-44/store/index.ts:3:15: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-45/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-45/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-45/store/index.ts:3:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-45/store/index.ts:3:14: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-46/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-46/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-46/store/index.ts:3:6: eslint(no-unused-vars): Type alias 'Local' is declared but never used.
error: [oxlint] src/case-46/store/index.ts:3:6: sshkeda(no-type-declarations): type Local is declared
error: [oxlint] src/case-47/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-47/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-47/store/index.ts:3:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-47/store/index.ts:3:10: eslint(no-unused-vars): Function 'local' is declared but never used.
error: [oxlint] src/case-47/store/index.ts:3:18: eslint(no-empty-function): Unexpected empty function \`local\`
error: [oxlint] src/case-48/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-48/store/index.ts:3:1: sshkeda(no-declared-values): local is declared without an implementation
error: [oxlint] src/case-49/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-49/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-49/store/index.ts:3:18: sshkeda(no-type-declarations): namespace Store is declared
error: [oxlint] src/case-5/store/index.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/store/index.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-5/store/index.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-5/store/index.ts:2:8: sshkeda(no-re-exports): export import url re-exports another module
error: [oxlint] src/case-5/store/index.ts:2:8: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-50/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-50/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-50/store/index.ts:3:11: eslint(no-unused-vars): Variable 'Local' is declared but never used.
error: [oxlint] src/case-50/store/index.ts:3:11: sshkeda(no-type-declarations): namespace Local is declared
error: [oxlint] src/case-51/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-51/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-51/store/index.ts:3:1: sshkeda(no-type-declarations): declare module "x" is declared
error: [oxlint] src/case-52/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-52/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-52/store/index.ts:3:1: sshkeda(no-type-declarations): declare global is declared
error: [oxlint] src/case-53/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-53/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-53/store/index.ts:3:26: sshkeda(no-config-reads): process.argv reads configuration
error: [oxlint] src/case-54/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-54/store/index.ts:2:10: eslint(no-unused-vars): Identifier 'make' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:2:31: eslint(no-unused-vars): Identifier 'Reader' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-54/store/index.ts:3:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-54/store/index.ts:3:5: sshkeda(no-namespace-aliases): console is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-6/store/index.ts:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-6/store/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/store/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-6/store/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-6/store/index.ts:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-6/store/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-6/store/index.ts:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-6/store/index.ts:3:1: sshkeda(no-re-exports): export = replaces the module's exports
error: [oxlint] src/case-6/store/index.ts:3:10: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/web/index.tsx:1:10: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-7/web/index.tsx:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/web/index.tsx:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-7/web/index.tsx:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-7/web/index.tsx:2:39: eslint(no-unused-vars): Identifier 'run' is imported but never used.
error: [oxlint] src/case-7/web/index.tsx:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-7/web/index.tsx:2:51: eslint(no-unused-vars): Identifier 'Writer' is imported but never used.
error: [oxlint] src/case-7/web/index.tsx:3:16: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/cli/index.ts:2:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/cli/index.ts:2:16: eslint(no-unused-vars): Identifier 'plugin' is imported but never used.
error: [oxlint] src/case-8/cli/index.ts:2:24: eslint(no-unused-vars): Identifier 'ready' is imported but never used.
error: [oxlint] src/case-8/cli/index.ts:2:44: eslint(no-unused-vars): Identifier 'Store' is imported but never used.
error: [oxlint] src/case-8/cli/index.ts:3:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/cli/index.ts:3:5: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/cli/index.ts:3:18: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/store/internal/run-the-store.ts:1:27: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-9/store/internal/run-the-store.ts:1:39: eslint(no-magic-numbers): No magic number: 2
error: [oxlint] src/case-9/store/internal/run-the-store.ts:2:12: eslint(no-unused-vars): Variable 'item' is declared but never used.
error: [oxlint] src/case-9/store/internal/run-the-store.ts:2:27: eslint(no-empty): Unexpected empty block statements`,
  instantRetriesAreRejected: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-0/sample.ts:1:85: sshkeda(no-schedules): Schedule.spaced retries on a timer
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:67: sshkeda(no-schedules): Schedule.exponential retries on a timer
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-11/sample.ts:1:79: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-11/sample.ts:1:106: sshkeda(no-sleep): Effect.sleep is banned
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-12/sample.ts:1:55: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:106: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:41: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:46: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-14/sample.ts:1:79: eslint(arrow-body-style): Unexpected block statement surrounding arrow body.
error: [oxlint] src/case-14/sample.ts:1:99: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:64: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-15/sample.ts:1:96: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-15/sample.ts:1:137: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:41: sshkeda(no-unnamed-recovery): Effect.retryOrElse handles failures it does not name
error: [oxlint] src/case-16/sample.ts:1:60: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-16/sample.ts:1:92: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-16/sample.ts:1:109: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown, out: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-17/sample.ts:1:107: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-18/sample.ts:1:69: eslint(no-use-before-define): 'waitForRetry' was used before it was defined.
error: [oxlint] src/case-18/sample.ts:1:86: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-18/sample.ts:1:130: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-19/sample.ts:1:94: sshkeda(no-sleep): Effect.delay is banned
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-2/sample.ts:1:63: sshkeda(no-schedules): Schedule.exponential retries on a timer
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:89: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-21/sample.ts:1:75: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-21/sample.ts:1:101: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-22/sample.ts:1:77: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-22/sample.ts:1:112: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-23/sample.ts:1:103: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-24/sample.ts:1:81: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-24/sample.ts:1:123: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:41: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-25/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-25/sample.ts:1:102: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-25/sample.ts:1:132: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-26/sample.ts:1:70: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-26/sample.ts:1:87: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-26/sample.ts:1:94: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:34: sshkeda(no-declared-values): retrySignal is declared without an implementation
error: [oxlint] src/case-27/sample.ts:1:98: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-27/sample.ts:1:121: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:41: sshkeda(no-let): let declares retrySignal, which can be reassigned
error: [oxlint] src/case-28/sample.ts:1:45: eslint(no-unused-vars): Variable 'retrySignal' is assigned a value but never used.
error: [oxlint] src/case-28/sample.ts:1:71: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-28/sample.ts:1:94: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-28/sample.ts:1:143: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:86: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-29/sample.ts:1:116: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:85: sshkeda(no-schedules): Schedule.exponential retries on a timer
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:74: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-30/sample.ts:1:102: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:83: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-31/sample.ts:1:113: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:53: eslint(class-methods-use-this): Expected method \`has\` to have this.
error: [oxlint] src/case-32/sample.ts:1:53: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition has.
error: [oxlint] src/case-32/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<unknown, unknown>.
error: [oxlint] src/case-32/sample.ts:1:111: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-33/sample.ts:1:94: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-33/sample.ts:1:128: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-33/sample.ts:1:143: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-34/sample.ts:1:83: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-34/sample.ts:1:141: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-35/sample.ts:1:132: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Dequeue<boolean, any>.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-36/sample.ts:1:98: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-37/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-37/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-37/sample.ts:1:44: sshkeda(no-schedules): Effect.retry with a schedule retries on a timer
error: [oxlint] src/case-37/sample.ts:1:58: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-37/sample.ts:1:64: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-37/sample.ts:1:64: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-37/sample.ts:1:73: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-38/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-38/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-38/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-38/sample.ts:1:113: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-39/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-39/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .retry on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-4/sample.ts:1:63: sshkeda(no-schedules): Schedule.jittered retries on a timer
error: [oxlint] src/case-4/sample.ts:1:81: sshkeda(no-schedules): Schedule.exponential retries on a timer
error: [oxlint] src/case-41/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-41/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-41/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-41/sample.ts:1:69: sshkeda(no-schedules): Schedule.spaced polls on a timer
error: [oxlint] src/case-42/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-42/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-42/sample.ts:1:69: sshkeda(no-schedules): Schedule.exponential polls on a timer
error: [oxlint] src/case-43/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-43/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-43/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-43/sample.ts:1:69: sshkeda(no-schedules): Schedule.exponential polls on a timer
error: [oxlint] src/case-43/sample.ts:1:108: sshkeda(no-schedules): Schedule.jittered polls on a timer
error: [oxlint] src/case-44/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-44/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-45/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-45/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-45/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-46/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-46/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-46/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-46/sample.ts:1:59: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-47/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-47/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-47/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-47/sample.ts:1:59: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-48/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-49/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-49/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:67: sshkeda(no-schedules): Schedule.exponential retries on a timer
error: [oxlint] src/case-5/sample.ts:1:106: sshkeda(no-schedules): Schedule.jittered retries on a timer
error: [oxlint] src/case-50/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-50/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-51/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-51/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-52/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-52/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-53/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-53/sample.ts:1:97: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-54/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-54/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-54/sample.ts:1:62: eslint(no-use-before-define): 'isDone' was used before it was defined.
error: [oxlint] src/case-54/sample.ts:1:73: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-55/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-55/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-55/sample.ts:1:77: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-55/sample.ts:1:77: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-56/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-56/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-57/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-57/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-58/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-59/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-59/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-59/sample.ts:1:59: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-59/sample.ts:1:104: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-6/sample.ts:1:79: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-6/sample.ts:1:87: sshkeda(no-schedules): Schedule.addDelay retries on a timer
error: [oxlint] src/case-60/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-60/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-60/sample.ts:1:70: unicorn(prefer-ternary): Prefer ternary expressions over simple \`if-else\` statements.
error: [oxlint] src/case-60/sample.ts:1:74: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-60/sample.ts:1:83: eslint(no-else-return): Unnecessary \`else\` after \`return\`.
error: [oxlint] src/case-61/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-61/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-61/sample.ts:1:87: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-61/sample.ts:1:114: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-62/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-62/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-62/sample.ts:1:106: sshkeda(no-fixed-fallbacks): catch answers every thrown error with the fixed value false and never reads the failure
error: [oxlint] src/case-62/sample.ts:1:125: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-63/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-63/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-63/sample.ts:1:108: typescript(strict-boolean-expressions): Unexpected any value in conditional.
error: [oxlint] src/case-64/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-64/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-64/sample.ts:1:70: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-64/sample.ts:1:79: eslint(no-unused-vars): Function 'wait' is declared but never used.
error: [oxlint] src/case-64/sample.ts:1:79: unicorn(consistent-function-scoping): Function \`wait\` does not capture any variables from its parent scope
error: [oxlint] src/case-64/sample.ts:1:95: sshkeda(no-sleep): Effect.sleep is banned
error: [oxlint] src/case-65/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-65/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-66/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-66/sample.ts:1:40: sshkeda(no-loose-literal-constants): const retryable is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-66/sample.ts:1:73: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-67/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-67/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-68/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-68/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-69/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-69/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-7/sample.ts:1:63: sshkeda(no-schedules): Schedule.spaced retries on a timer
error: [oxlint] src/case-70/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-70/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-71/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-71/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-72/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-72/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-73/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-73/sample.ts:1:34: sshkeda(no-let): let declares retryable, which can be reassigned
error: [oxlint] src/case-73/sample.ts:1:47: typescript(no-inferrable-types): Type can be trivially inferred from the initializer
error: [oxlint] src/case-73/sample.ts:1:78: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-73/sample.ts:1:101: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-74/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-74/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-74/sample.ts:1:66: sshkeda(no-unsorted-type-constituents): Union type constituents must be sorted
error: [oxlint] src/case-74/sample.ts:1:84: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-74/sample.ts:1:101: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-74/sample.ts:1:108: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-75/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-75/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-75/sample.ts:1:69: sshkeda(no-sleep): Effect.sleep is banned
error: [oxlint] src/case-76/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-76/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-76/sample.ts:1:111: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-77/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-77/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-77/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-78/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-78/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-78/sample.ts:1:79: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-79/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-79/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-79/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-79/sample.ts:1:95: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-80/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-80/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-80/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-81/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-81/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-81/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-81/sample.ts:1:60: eslint(no-useless-computed-key): Unnecessarily computed property \`"times"\` found.
error: [oxlint] src/case-82/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-82/sample.ts:1:40: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-82/sample.ts:1:45: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-83/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-83/sample.ts:1:36: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-83/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-84/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-84/sample.ts:1:34: sshkeda(no-unnamed-recovery): Effect.retryOrElse handles failures it does not name
error: [oxlint] src/case-84/sample.ts:1:53: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-84/sample.ts:1:73: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown, out: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-85/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-85/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-85/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-85/sample.ts:1:44: sshkeda(no-unnamed-recovery): Effect.retryOrElse handles failures it does not name
error: [oxlint] src/case-85/sample.ts:1:77: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown, out: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-86/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-86/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-86/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-86/sample.ts:1:85: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-87/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-87/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Stream<unknown, unknown, unknown>.
error: [oxlint] src/case-87/sample.ts:1:81: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.`,
  literalConstantsUseSatisfies: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'LIMITS' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'items' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:14: typescript(array-type): Array type using 'Array<string>' is forbidden. Use 'string[]' instead.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'EMPTY' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:14: typescript(array-type): Array type using 'ReadonlyArray<string>' is forbidden. Use 'readonly string[]' instead.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'EMPTY' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'EMPTY' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Variable 'EMPTY' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:14: typescript(array-type): Array type using 'Array<string>' is forbidden. Use 'string[]' instead.
error: [oxlint] src/case-14/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:33: typescript(array-type): Array type using 'ReadonlyArray<string>' is forbidden. Use 'readonly string[]' instead.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'items' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'lookup' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'lookup' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:17: typescript(consistent-indexed-object-style): A record is preferred over an index signature.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:34: typescript(array-type): Array type using 'Array<string>' is forbidden. Use 'string[]' instead.
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-let): let declares limits, which can be reassigned
error: [oxlint] src/case-6/sample.ts:1:5: eslint(no-unused-vars): Variable 'limits' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'limit' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-7/sample.ts:1:23: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:7: sshkeda(no-retired-words): \`settings\` uses the retired word settings
error: [oxlint] src/case-8/sample.ts:1:54: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'SETTINGS' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:7: sshkeda(no-retired-words): \`SETTINGS\` uses the retired word settings
error: [oxlint] src/case-9/sample.ts:1:30: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.`,
  moduleLoadersNeedTheDynamicImportsPermission: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'Script' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:16: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:16: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:40: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:42: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:48: eslint(no-unused-vars): Variable 'createRequire' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:66: sshkeda(no-namespace-aliases): module is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  mutableRefIsBanned: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:37: eslint(no-unused-vars): Variable 'counter' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:48: eslint(no-unused-vars): Type alias 'Counter' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:48: sshkeda(no-type-declarations): type Counter is declared
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:44: eslint(no-unused-vars): Variable 'counter' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type MutableRef<number>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  namedRecoveriesTakeNoFallback: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .catchTags on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:66: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-10/sample.ts:1:73: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:133: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:113: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type never.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:141: sshkeda(no-fixed-fallbacks): Effect.catchTags answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:149: sshkeda(no-fixed-fallbacks): Effect.catchTag answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:34: sshkeda(no-let): let declares TAG, which can be reassigned
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:40: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-18/sample.ts:1:46: eslint(no-use-before-define): 'TAG' was used before it was defined.
error: [oxlint] src/case-18/sample.ts:1:106: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:110: sshkeda(no-fixed-fallbacks): Effect.catchTags answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:110: sshkeda(no-fixed-fallbacks): Stream.catchTags answers the failures it does not name with the fixed value Stream.empty and never reads the failure
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:83: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-21/sample.ts:1:125: sshkeda(no-fixed-fallbacks): Effect.catchTag answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-22/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-22/sample.ts:1:96: sshkeda(no-fixed-fallbacks): Effect.catchTag answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-23/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-23/sample.ts:1:99: sshkeda(no-fixed-fallbacks): Effect.catchTags answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-24/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-24/sample.ts:1:110: sshkeda(no-fixed-fallbacks): Effect.catchReason answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:53: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-25/sample.ts:1:106: sshkeda(no-fixed-fallbacks): Effect.catchReason answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-26/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-26/sample.ts:1:113: sshkeda(no-fixed-fallbacks): Effect.catchReasons answers the failures it does not name with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-27/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-27/sample.ts:1:111: sshkeda(no-fixed-fallbacks): Stream.catchReason answers the failures it does not name with the fixed value Stream.empty and never reads the failure
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:35: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-28/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-28/sample.ts:1:100: sshkeda(no-fixed-fallbacks): Channel.catchTag answers the failures it does not name with the fixed value Channel.empty and never reads the failure
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:54: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-29/sample.ts:1:59: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-29/sample.ts:1:89: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-29/sample.ts:1:96: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-29/sample.ts:1:108: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-29/sample.ts:1:115: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-30/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-30/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-30/sample.ts:1:73: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type ((e: unknown) => Effect<unassigned, never, never>) | undefined.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-31/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-31/sample.ts:1:60: typescript(no-unsafe-argument): Unsafe spread of an error typed type.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:51: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:53: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type never.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:54: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type never.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.`,
  namesTheFullWordOnce: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'cnt' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const cnt is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'prevCwd' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const prevCwd is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'exprOptions' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: sshkeda(no-loose-literal-constants): const exprOptions is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'args' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: sshkeda(no-loose-literal-constants): const args is not in CAPITAL_SNAKE_CASE and does not end in as const`,
  namespacesNeedAMember: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-0/sample.ts:1:44: sshkeda(no-dropped-failures): Effect.orDie is banned
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:46: import(namespace): Unable to validate computed reference to imported namespace "Effect".
error: [oxlint] src/case-1/sample.ts:1:53: typescript(dot-notation): ["map"] is better written in dot notation.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'isMoment' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'hasBun' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:55: eslint(no-unused-vars): Variable 'Text' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:39: eslint(no-unused-vars): Variable 'Run' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:39: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:49: eslint(no-unused-vars): Variable 'callback' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:49: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:40: eslint(no-unused-vars): Variable 'recover' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:50: sshkeda(no-unnamed-recovery): Stream.catch handles failures it does not name
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:51: eslint(no-unused-vars): Variable 'parse' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:51: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:48: eslint(no-unused-vars): Variable 'Library' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:48: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:18: sshkeda(no-abbreviations): \`Util\` contains an abbreviation of utility
error: [oxlint] src/case-18/sample.ts:1:46: eslint(no-unused-vars): Type alias 'Parse' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:46: sshkeda(no-type-declarations): type Parse is declared
error: [oxlint] src/case-19/sample.ts:1:42: eslint(no-unused-vars): Variable 'waits' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:70: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type { readonly name: string; readonly flags?: undefined; readonly run: Effect<unknown, { readonly _tag: string; }, ChildProcessSpawner | Digest | FileSystem | HttpClient | ... 6 more ... | Terminal> & NoInfer<Effect<...>>; readonly output?: undefined; readonly timeout?: Input | undefined; readonly cleanup?: Input | unde....
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:42: eslint(no-unused-vars): Variable 'Run' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:50: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-21/sample.ts:1:87: typescript(no-restricted-types): Do not use \`object\` as a type
error: [oxlint] src/case-22/sample.ts:1:7: eslint(no-unused-vars): Variable 'parse' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:15: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.
error: [oxlint] src/case-22/sample.ts:1:16: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:54: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-23/sample.ts:1:59: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:42: eslint(no-unused-vars): Variable 'orDie' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:47: eslint(no-unused-vars): Variable 'Run' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:42: eslint(no-unused-vars): Variable 'Run' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:42: eslint(no-unused-vars): Variable 'Library' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:64: import(namespace): Unable to validate computed reference to imported namespace "Stream".
error: [oxlint] src/case-28/sample.ts:1:64: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:61: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-29/sample.ts:1:67: import(namespace): Unable to validate computed reference to imported namespace "Stream".
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:38: eslint(no-unused-vars): Variable 'piped' is declared but never used.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:13: sshkeda(no-abbreviations): \`Util\` contains an abbreviation of utility
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:8: sshkeda(no-abbreviations): \`Util\` contains an abbreviation of utility
error: [oxlint] src/case-31/sample.ts:1:18: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:64: eslint(no-unused-vars): Variable 'Text' is declared but never used.
error: [oxlint] src/case-33/sample.ts:1:87: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (u: unknown) => u is unknown.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:54: eslint(no-unused-vars): Variable 'orDie' is declared but never used.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:54: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-36/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-37/sample.ts:1:35: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Int32Array<ArrayBufferLike>.
error: [oxlint] src/case-38/sample.ts:1:7: eslint(no-unused-vars): Variable 'numbers' is declared but never used.
error: [oxlint] src/case-38/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-38/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-38/sample.ts:1:23: typescript(no-unsafe-member-access): Unsafe member access .map on an \`error\` typed value.
error: [oxlint] src/case-39/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/sample.ts:1:40: eslint(no-unused-vars): Variable 'members' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:48: eslint(no-unused-vars): Variable 'lifted' is declared but never used.
error: [oxlint] src/case-40/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-40/sample.ts:1:40: eslint(no-unused-vars): Variable 'members' is declared but never used.
error: [oxlint] src/case-41/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-41/sample.ts:1:40: eslint(no-unused-vars): Variable 'members' is declared but never used.
error: [oxlint] src/case-42/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/sample.ts:1:58: sshkeda(no-unknown-boundaries): parameter value is typed unknown
error: [oxlint] src/case-44/sample.ts:1:44: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-45/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-46/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-47/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/sample.ts:1:59: eslint(no-unused-vars): Variable 'createRequire' is declared but never used.
error: [oxlint] src/case-49/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-49/sample.ts:1:10: sshkeda(no-command-spawn): BunChildProcessSpawner from @effect/platform-bun starts a command in a way no file may; start it through Effect ChildProcess in a file allowed spawnsCommands
error: [oxlint] src/case-49/sample.ts:1:70: eslint(no-unused-vars): Variable 'Spawner' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:40: eslint(no-unused-vars): Variable 'Name' is declared but never used.
error: [oxlint] src/case-50/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'file' from 'bun' is restricted.
error: [oxlint] src/case-50/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'nanoseconds' from 'bun' is restricted.
error: [oxlint] src/case-50/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'serve' from 'bun' is restricted.
error: [oxlint] src/case-50/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleep' from 'bun' is restricted.
error: [oxlint] src/case-50/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleepSync' from 'bun' is restricted.
error: [oxlint] src/case-50/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'write' from 'bun' is restricted.
error: [oxlint] src/case-50/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-50/sample.ts:1:54: sshkeda(no-command-spawn): Bun.spawn starts a command directly
error: [oxlint] src/case-51/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-51/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-51/sample.ts:1:42: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-52/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-52/sample.ts:1:49: eslint(no-unused-vars): Variable 'Client' is declared but never used.
error: [oxlint] src/case-53/sample.ts:1:31: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-55/sample.ts:1:7: eslint(no-unused-vars): Variable 'methods' is declared but never used.
error: [oxlint] src/case-57/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'file' from 'bun' is restricted.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'nanoseconds' from 'bun' is restricted.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'serve' from 'bun' is restricted.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleep' from 'bun' is restricted.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleepSync' from 'bun' is restricted.
error: [oxlint] src/case-58/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'write' from 'bun' is restricted.
error: [oxlint] src/case-58/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-58/sample.ts:1:39: eslint(no-unused-vars): Variable 'Server' is declared but never used.
error: [oxlint] src/case-59/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-59/sample.ts:1:42: eslint(no-unused-vars): Variable 'Run' is declared but never used.
error: [oxlint] src/case-59/sample.ts:1:67: typescript(no-restricted-types): Do not use \`object\` as a type
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:44: eslint(no-unused-vars): Type alias 'Work' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:44: sshkeda(no-type-declarations): type Work is declared
error: [oxlint] src/case-60/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-60/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-60/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-60/sample.ts:1:44: sshkeda(no-dropped-failures): Effect.orDie is banned
error: [oxlint] src/case-60/sample.ts:1:45: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:1: typescript(consistent-type-imports): All imports in the declaration are only used as types. Use \`import type\`.
error: [oxlint] src/case-7/sample.ts:1:39: eslint(no-unused-vars): Type alias 'Module' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:39: sshkeda(no-type-declarations): type Module is declared
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'parsed' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-8/sample.ts:1:16: eslint(no-restricted-properties): 'JSON.parse' is restricted from being used.
error: [oxlint] src/case-8/sample.ts:1:27: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'moment' is declared but never used.`,
  nativePrototypesStayAsTheyAre: `error: [oxlint] src/case-0/sample.ts:1:1: eslint(prefer-object-spread): Disallow using \`Object.assign\` with an object literal as the first argument and prefer the use of object spread instead
error: [oxlint] src/case-10/sample.ts:1:1: eslint(prefer-object-spread): Disallow using \`Object.assign\` with an object literal as the first argument and prefer the use of object spread instead
error: [oxlint] src/case-13/sample.ts:1:60: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyDescriptor & ThisType<any>.
error: [oxlint] src/case-14/sample.ts:1:23: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:58: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyDescriptor & ThisType<any>.
error: [oxlint] src/case-16/sample.ts:1:38: typescript(no-unsafe-argument): Unsafe spread of an error typed type.
error: [oxlint] src/case-17/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-18/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:25: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-18/sample.ts:1:25: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-18/sample.ts:1:32: typescript(no-unsafe-member-access): Unsafe member access .assign on an \`any\` value.
error: [oxlint] src/case-2/sample.ts:1:37: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyDescriptor & ThisType<any>.
error: [oxlint] src/case-20/sample.ts:1:1: sshkeda(no-let): let declares target, which can be reassigned
error: [oxlint] src/case-20/sample.ts:1:31: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-21/sample.ts:1:9: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-21/sample.ts:1:29: typescript(no-useless-default-assignment): Default value is useless because the property has type \`any[]\` (not nullish). This default assignment will never be used.
error: [oxlint] src/case-21/sample.ts:1:52: typescript(no-unsafe-member-access): Unsafe member access .last on an \`error\` typed value.
error: [oxlint] src/case-22/sample.ts:1:7: typescript(no-unsafe-member-access): Computed name [key] resolves to an \`error\` typed value.
error: [oxlint] src/case-22/sample.ts:1:12: typescript(no-unsafe-member-access): Unsafe member access .last on an \`error\` typed value.
error: [oxlint] src/case-25/sample.ts:1:51: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyDescriptor & ThisType<any>.
error: [oxlint] src/case-27/sample.ts:1:7: eslint(no-unused-vars): Variable 'first' is declared but never used.
error: [oxlint] src/case-29/sample.ts:1:7: typescript(dot-notation): ["prototype"] is better written in dot notation.
error: [oxlint] src/case-3/sample.ts:1:24: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type object.
error: [oxlint] src/case-30/sample.ts:1:1: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-34/sample.ts:1:1: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-35/sample.ts:1:1: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-36/sample.ts:1:2: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-37/sample.ts:1:41: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-39/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyDescriptorMap & ThisType<any>.
error: [oxlint] src/case-40/sample.ts:1:40: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type object | null.
error: [oxlint] src/case-45/sample.ts:1:41: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type object | null.
error: [oxlint] src/case-46/sample.ts:1:1: typescript(no-unnecessary-condition): Unnecessary optional chain on a non-nullish value.
error: [oxlint] src/case-5/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-53/sample.ts:1:36: sshkeda(no-namespace-aliases): Reflect is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-53/sample.ts:1:69: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyKey.
error: [oxlint] src/case-53/sample.ts:1:74: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type PropertyDescriptor & ThisType<any>.
error: [oxlint] src/case-54/sample.ts:1:7: sshkeda(no-loose-literal-constants): const key is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-55/sample.ts:1:1: sshkeda(no-global-object): global globalThis is used
error: [oxlint] src/case-57/sample.ts:1:1: sshkeda(no-global-object): global globalThis is used
error: [oxlint] src/case-58/sample.ts:1:48: typescript(no-unsafe-argument): Unsafe spread of an error typed type.
error: [oxlint] src/case-59/sample.ts:1:32: typescript(no-unsafe-argument): Unsafe spread of an error typed type.
error: [oxlint] src/case-6/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-60/sample.ts:1:8: typescript(no-unnecessary-condition): Unnecessary optional chain on a non-nullish value.
error: [oxlint] src/case-62/sample.ts:1:27: typescript(no-unsafe-member-access): Unsafe member access .last on an \`error\` typed value.
error: [oxlint] src/case-66/sample.ts:1:31: typescript(no-unsafe-member-access): Unsafe member access .code on an \`error\` typed value.
error: [oxlint] src/case-67/sample.ts:1:43: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-7/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'target' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.`,
  nodeFileSystemStaysInNodeFileSystemFiles: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:21: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:21: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-12/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:21: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:21: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:10: eslint(no-unused-vars): Identifier 'stat' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-18/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-19/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-2/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-2/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-22/sample.ts:1:10: eslint(no-unused-vars): Identifier 'open' is imported but never used.
error: [oxlint] src/case-23/sample.ts:1:10: eslint(no-unused-vars): Identifier 'promises' is imported but never used.
error: [oxlint] src/case-24/sample.ts:1:10: eslint(no-unused-vars): Identifier 'promises' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:10: sshkeda(no-sync-file-access): appendFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-25/sample.ts:1:26: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:26: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-25/sample.ts:1:40: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:10: sshkeda(no-sync-file-access): appendFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-26/sample.ts:1:26: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:26: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-26/sample.ts:1:40: eslint(no-unused-vars): Identifier 'watch' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fs' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:13: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-28/sample.ts:1:13: eslint(no-unused-vars): Identifier 'fs' is imported but never used.
error: [oxlint] src/case-28/sample.ts:1:13: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-29/sample.ts:1:8: eslint(no-unused-vars): Identifier 'fs' is imported but never used.
error: [oxlint] src/case-29/sample.ts:1:8: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-29/sample.ts:1:16: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'join' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:22: sshkeda(no-node-path): importing node:path is banned
error: [oxlint] src/case-30/sample.ts:1:8: eslint(no-unused-vars): Identifier 'fs' is imported but never used.
error: [oxlint] src/case-30/sample.ts:1:8: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-30/sample.ts:1:16: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-31/sample.ts:1:1: import(no-unassigned-import): Imported module should be assigned
error: [oxlint] src/case-32/sample.ts:1:1: import(no-unassigned-import): Imported module should be assigned
error: [oxlint] src/case-33/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-33/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-34/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-34/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:10: sshkeda(no-sync-file-access): appendFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'closeSync' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:10: sshkeda(no-sync-file-access): closeSync from fs reaches the file system synchronously
error: [oxlint] src/case-5/sample.ts:1:21: eslint(no-unused-vars): Identifier 'fsyncSync' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:21: sshkeda(no-sync-file-access): fsyncSync from fs reaches the file system synchronously
error: [oxlint] src/case-5/sample.ts:1:32: eslint(no-unused-vars): Identifier 'openSync' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:32: sshkeda(no-sync-file-access): openSync from fs reaches the file system synchronously
error: [oxlint] src/case-5/sample.ts:1:42: eslint(no-unused-vars): Identifier 'writeSync' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:42: sshkeda(no-sync-file-access): writeSync from fs reaches the file system synchronously
error: [oxlint] src/case-5/sample.ts:1:59: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from bun:fs reaches the file system synchronously
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Identifier 'existsSync' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:10: sshkeda(no-sync-file-access): existsSync from fs reaches the file system synchronously
error: [oxlint] src/case-7/sample.ts:1:22: eslint(no-unused-vars): Identifier 'statSync' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:22: sshkeda(no-sync-file-access): statSync from fs reaches the file system synchronously
error: [oxlint] src/case-7/sample.ts:1:38: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-8/sample.ts:1:1: sshkeda(no-re-exports): export from node:fs/promises re-exports another module
error: [oxlint] src/case-9/sample.ts:1:1: sshkeda(no-re-exports): export * from node:fs re-exports another module`,
  otherPromiseUsesAndLookalikesPass: `error: [oxlint] src/case-1/sample.ts:1:1: unicorn(no-static-only-class): Use an object instead of a \`class\` with only \`static\` members.
error: [oxlint] src/case-1/sample.ts:1:7: typescript(no-extraneous-class): Unexpected class with only static properties.
error: [oxlint] src/case-1/sample.ts:1:24: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition all.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'resolve' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'pending' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-12/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Constructor' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:6: sshkeda(no-type-declarations): type Constructor is declared
error: [oxlint] src/case-13/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Joined' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:6: sshkeda(no-type-declarations): type Joined is declared
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-14/sample.ts:1:85: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type { readonly onWinner?: (options: { readonly fiber: Fiber<any, any>; readonly index: number; readonly parentFiber: Fiber<any, any>; }) => void; } | undefined.
error: [oxlint] src/case-14/sample.ts:1:113: sshkeda(no-unnamed-recovery): Stream.race handles failures it does not name
error: [oxlint] src/case-14/sample.ts:1:125: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Stream<unknown, unknown, unknown>.
error: [oxlint] src/case-15/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-15/sample.ts:1:7: typescript(no-unsafe-member-access): Unsafe member access .all on an \`error\` typed value.
error: [oxlint] src/case-15/sample.ts:1:14: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-15/sample.ts:1:20: typescript(no-unsafe-member-access): Unsafe member access .race on an \`error\` typed value.
error: [oxlint] src/case-16/pending.d.ts:1:8: sshkeda(no-declared-values): Pending is declared without an implementation
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-4/sample.ts:1:14: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type URL | RequestInfo.
error: [oxlint] src/case-4/sample.ts:1:20: sshkeda(no-global-object): global globalThis is used
error: [oxlint] src/case-4/sample.ts:1:46: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type () => void.
error: [oxlint] src/case-5/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-6/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-6/sample.ts:1:1: typescript(prefer-promise-reject-errors): Expected the Promise rejection reason to be an Error.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'pending' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:42: typescript(no-confusing-void-expression): Returning a void expression from an arrow function shorthand is forbidden.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'isPending' is declared but never used.`,
  overloadsAreSeparateFunctions: `error: [oxlint] src/case-0/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Function 'parse' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'parseText' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:49: eslint(no-unused-vars): Variable 'parseCount' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Function 'outer' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:10: unicorn(consistent-function-scoping): Function \`inner\` does not capture any variables from its parent scope
error: [oxlint] src/case-10/sample.ts:1:20: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-10/sample.ts:1:82: sshkeda(no-declared-values): inner is declared without an implementation
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Class 'Box' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:17: eslint(class-methods-use-this): Expected method \`value\` to have this.
error: [oxlint] src/case-11/sample.ts:1:17: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor value.
error: [oxlint] src/case-11/sample.ts:1:43: eslint(class-methods-use-this): Expected method \`value\` to have this.
error: [oxlint] src/case-11/sample.ts:1:43: typescript(explicit-member-accessibility): Missing accessibility modifier on set property accessor value.
error: [oxlint] src/case-11/sample.ts:1:63: eslint(no-empty-function): Unexpected empty setter \`value\`
error: [oxlint] src/case-12/sample.ts:1:1: sshkeda(no-type-declarations): declare module "reader" is declared
error: [oxlint] src/case-12/sample.ts:1:27: sshkeda(no-declared-values): read is declared without an implementation
error: [oxlint] src/case-13/sample.ts:1:16: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:34: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-13/sample.ts:1:62: eslint(class-methods-use-this): Expected method \`write\` to have this.
error: [oxlint] src/case-13/sample.ts:1:62: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition write.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Function 'parse' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:1: import(no-anonymous-default-export): Unexpected default export of anonymous function
error: [oxlint] src/case-17/sample.ts:1:49: import(no-anonymous-default-export): Unexpected default export of anonymous function
error: [oxlint] src/case-18/sample.ts:1:1: sshkeda(no-declared-values): parse is declared without an implementation
error: [oxlint] src/case-19/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-19/sample.ts:1:10: eslint(no-unused-vars): Function 'outer' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:10: unicorn(consistent-function-scoping): Function \`inner\` does not capture any variables from its parent scope
error: [oxlint] src/case-2/sample.ts:1:1: sshkeda(no-declared-values): external is declared without an implementation
error: [oxlint] src/case-20/sample.ts:1:11: eslint(no-unused-vars): Variable 'Shapes' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:11: sshkeda(no-type-declarations): namespace Shapes is declared
error: [oxlint] src/case-21/sample.ts:1:7: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-21/sample.ts:1:16: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-21/sample.ts:1:44: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-21/sample.ts:1:44: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-22/sample.ts:1:7: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:23: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-22/sample.ts:1:58: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-22/sample.ts:1:63: eslint(no-unused-vars): Parameter 'input' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:103: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-22/sample.ts:1:103: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-22/sample.ts:1:110: eslint(no-empty-function): Unexpected empty method \`read\`
error: [oxlint] src/case-23/sample.ts:1:7: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:16: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition constructor.
error: [oxlint] src/case-23/sample.ts:1:43: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition constructor.
error: [oxlint] src/case-23/sample.ts:1:55: typescript(parameter-properties): Property input should be declared as a class property.
error: [oxlint] src/case-23/sample.ts:1:64: typescript(explicit-member-accessibility): Missing accessibility modifier on parameter property input.
error: [oxlint] src/case-24/sample.ts:1:10: eslint(no-unused-vars): Function 'parse' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:100: sshkeda(no-unsorted-type-constituents): Union type constituents must be sorted
error: [oxlint] src/case-25/sample.ts:1:1: sshkeda(no-declared-values): parse is declared without an implementation
error: [oxlint] src/case-25/sample.ts:1:47: sshkeda(no-declared-values): parse is declared without an implementation
error: [oxlint] src/case-26/parse.d.ts:1:8: sshkeda(no-declared-values): parse is declared without an implementation
error: [oxlint] src/case-26/parse.d.ts:1:61: sshkeda(no-declared-values): parse is declared without an implementation
error: [oxlint] src/case-27/sample.ts:1:7: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:16: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-27/sample.ts:1:44: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-27/sample.ts:1:73: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-27/sample.ts:1:73: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-27/sample.ts:1:85: sshkeda(no-unsorted-type-constituents): Union type constituents must be sorted
error: [oxlint] src/case-28/sample.ts:1:1: sshkeda(no-declared-values): Reader is declared without an implementation
error: [oxlint] src/case-28/sample.ts:1:24: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-28/sample.ts:1:52: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-29/sample.ts:1:7: eslint(no-unused-vars): Variable 'parse' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:16: eslint(class-methods-use-this): Expected method \`read\` to have this.
error: [oxlint] src/case-3/sample.ts:1:16: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-30/sample.ts:1:7: eslint(no-unused-vars): Variable 'reader' is declared but never used.
error: [oxlint] src/case-30/sample.ts:1:7: sshkeda(no-loose-literal-constants): const reader has a type annotation
error: [oxlint] src/case-31/sample.ts:1:11: eslint(no-unused-vars): Variable 'Shapes' is declared but never used.
error: [oxlint] src/case-31/sample.ts:1:11: sshkeda(no-type-declarations): namespace Shapes is declared
error: [oxlint] src/case-31/sample.ts:1:20: sshkeda(no-declared-values): area is declared without an implementation
error: [oxlint] src/case-31/sample.ts:1:65: sshkeda(no-declared-values): area is declared without an implementation
error: [oxlint] src/case-4/sample.ts:1:16: eslint(no-unused-vars): Class 'Reader' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:34: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-5/sample.ts:1:1: sshkeda(no-declared-values): Reader is declared without an implementation
error: [oxlint] src/case-5/sample.ts:1:24: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-5/sample.ts:1:52: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition write.
error: [oxlint] src/case-5/sample.ts:1:86: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-6/reader.d.ts:1:8: sshkeda(no-declared-values): Reader is declared without an implementation
error: [oxlint] src/case-6/reader.d.ts:1:31: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition read.
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-declared-values): Box is declared without an implementation
error: [oxlint] src/case-7/sample.ts:1:25: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor value.
error: [oxlint] src/case-7/sample.ts:1:46: typescript(explicit-member-accessibility): Missing accessibility modifier on set property accessor value.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'reader' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:7: sshkeda(no-loose-literal-constants): const reader has a type annotation
error: [oxlint] src/case-9/sample.ts:1:112: eslint(no-empty-function): Unexpected empty function`,
  ownStaticMembersAndInstanceSuperPass: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Class 'Pending' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:41: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition join.
error: [oxlint] src/case-0/sample.ts:1:73: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-0/sample.ts:1:80: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition all.
error: [oxlint] src/case-1/sample.ts:1:79: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-1/sample.ts:1:86: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:117: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Promise<number>[].
error: [oxlint] src/case-2/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on class property race.
error: [oxlint] src/case-2/sample.ts:1:84: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:84: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-2/sample.ts:1:114: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Promise<number>[].
error: [oxlint] src/case-3/sample.ts:1:52: typescript(explicit-member-accessibility): Missing accessibility modifier on get property accessor any.
error: [oxlint] src/case-3/sample.ts:1:60: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-3/sample.ts:1:80: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:41: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-4/sample.ts:1:49: eslint(no-useless-computed-key): Unnecessarily computed property \`"allSettled"\` found.
error: [oxlint] src/case-4/sample.ts:1:49: typescript(explicit-member-accessibility): Missing accessibility modifier on class property allSettled.
error: [oxlint] src/case-4/sample.ts:1:76: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition all.
error: [oxlint] src/case-5/sample.ts:1:79: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-5/sample.ts:1:86: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:146: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Promise<number>[].
error: [oxlint] src/case-6/sample.ts:1:45: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition all.
error: [oxlint] src/case-6/sample.ts:1:76: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-6/sample.ts:1:83: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:108: eslint(no-unused-vars): Class 'Pending' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:138: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition join.
error: [oxlint] src/case-6/sample.ts:1:170: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-7/sample.ts:1:41: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-7/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on class property all.
error: [oxlint] src/case-7/sample.ts:1:73: typescript(no-unsafe-assignment): Unsafe array destructuring of a tuple element with an error typed value.
error: [oxlint] src/case-7/sample.ts:1:90: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.`,
  processExitStaysInExitFiles: `error: [oxlint] src/case-1/sample.ts:1:1: eslint(no-restricted-properties): 'process.exitCode' is restricted from being used.
error: [oxlint] src/case-1/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:48: eslint(no-unused-vars): Type alias 'Leave' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:48: sshkeda(no-type-declarations): type Leave is declared
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:9: eslint(no-unused-vars): Variable 'exit' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:9: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-5/sample.ts:1:18: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:53: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:44: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:53: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:44: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:53: typescript(no-non-null-assertion): Forbidden non-null assertion.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:24: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-9/sample.ts:1:39: typescript(no-restricted-types): Do not use \`object\` as a type`,
  promiseCombinatorsAreRejected: `error: [oxlint] src/case-0/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-1/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-10/sample.ts:1:1: sshkeda(no-global-object): global self is used
error: [oxlint] src/case-10/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-11/sample.ts:1:1: sshkeda(no-global-object): global globalThis is used
error: [oxlint] src/case-11/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-12/sample.ts:1:1: sshkeda(no-global-object): global global is used
error: [oxlint] src/case-12/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-12/sample.ts:1:8: typescript(dot-notation): ["Promise"] is better written in dot notation.
error: [oxlint] src/case-13/sample.ts:1:25: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-14/sample.ts:1:32: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-15/sample.ts:1:42: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-16/sample.ts:1:9: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-16/sample.ts:1:26: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-17/sample.ts:1:9: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-17/sample.ts:1:41: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-2/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-3/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'joined' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:27: unicorn(no-array-callback-reference): Avoid passing a function reference directly to iterator methods
error: [oxlint] src/case-4/sample.ts:1:35: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'join' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:22: typescript(unbound-method): Avoid referencing unbound methods which may cause unintentional scoping of \`this\`.
error: [oxlint] src/case-6/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-6/sample.ts:1:9: typescript(dot-notation): ["race"] is better written in dot notation.
error: [oxlint] src/case-7/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-7/sample.ts:1:1: typescript(no-unnecessary-condition): Unnecessary optional chain on a non-nullish value.
error: [oxlint] src/case-8/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-8/sample.ts:1:1: typescript(no-unnecessary-condition): Unnecessary optional chain on a non-nullish value.
error: [oxlint] src/case-9/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.`,
  rawArgumentsAreBanned: `error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const process is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-0/sample.ts:1:31: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-1/sample.ts:1:27: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:9: eslint(no-unused-vars): Variable 'argv' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:18: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-12/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:37: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:51: eslint(no-unused-vars): Variable 'argv' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:60: sshkeda(no-namespace-aliases): processModule is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-15/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-15/sample.ts:1:9: typescript(dot-notation): ["argv"] is better written in dot notation.
error: [oxlint] src/case-16/sample.ts:1:21: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-16/sample.ts:1:21: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-17/sample.ts:1:30: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-17/sample.ts:1:30: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-18/sample.ts:1:45: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-18/sample.ts:1:45: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-19/sample.ts:1:36: eslint(no-unused-vars): Variable 'commandLine' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:52: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:17: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-20/sample.ts:1:26: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-21/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-22/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-23/sample.ts:1:16: eslint(no-unused-vars): Variable 'name' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:25: sshkeda(no-namespace-aliases): process is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-24/sample.ts:1:9: eslint(no-unused-vars): Variable 'argv' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:18: sshkeda(no-namespace-aliases): Bun is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-25/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv0' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-26/sample.ts:1:10: eslint(no-unused-vars): Identifier 'argv' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'exitCode' from 'node:process' is restricted.
error: [oxlint] src/case-27/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'getBuiltinModule' from 'node:process' is restricted.
error: [oxlint] src/case-27/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'hrtime' from 'node:process' is restricted.
error: [oxlint] src/case-27/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'uptime' from 'node:process' is restricted.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:48: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-28/sample.ts:1:23: eslint(no-unused-vars): Identifier 'parse' is imported but never used.
error: [oxlint] src/case-28/sample.ts:1:36: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:13: sshkeda(no-abbreviations): \`util\` contains an abbreviation of utility
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:8: sshkeda(no-abbreviations): \`util\` contains an abbreviation of utility
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:8: sshkeda(no-abbreviations): \`util\` contains an abbreviation of utility
error: [oxlint] src/case-31/sample.ts:1:39: eslint(no-unused-vars): Variable 'parseArgs' is declared but never used.
error: [oxlint] src/case-31/sample.ts:1:39: sshkeda(no-abbreviations): \`parseArgs\` contains an abbreviation of arguments
error: [oxlint] src/case-31/sample.ts:1:53: sshkeda(no-namespace-aliases): util is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-32/sample.ts:1:17: sshkeda(no-namespace-aliases): Bun is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-32/sample.ts:1:30: eslint(no-unused-vars): Variable 'argv' is declared but never used.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:59: sshkeda(no-namespace-aliases): processModule is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-33/sample.ts:1:74: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-4/sample.ts:1:15: eslint(no-unused-vars): Type 'ParseArgsConfig' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:36: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:33: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-6/sample.ts:1:33: sshkeda(no-stdio-service): Stdio.Stdio is used for more than reading stdin, args or whether a stream is a terminal
error: [oxlint] src/case-7/sample.ts:1:7: sshkeda(no-loose-literal-constants): const runtime is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-7/sample.ts:1:31: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-8/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-8/sample.ts:1:15: eslint(no-use-before-define): 'second' was used before it was defined.
error: [oxlint] src/case-8/sample.ts:1:29: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-8/sample.ts:1:45: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-8/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .argv on an \`any\` value.
error: [oxlint] src/case-9/sample.ts:1:20: eslint(no-magic-numbers): No magic number: 2`,
  reExportsAreLeftToNoReExports: `error: [oxlint] src/case-0/sample.ts:1:1: sshkeda(no-re-exports): export from bun re-exports another module
error: [oxlint] src/case-1/sample.ts:1:1: sshkeda(no-re-exports): export * from bun re-exports another module
error: [oxlint] src/case-10/sample.ts:1:1: sshkeda(no-re-exports): export from node:process re-exports another module
error: [oxlint] src/case-11/sample.ts:1:1: sshkeda(no-re-exports): export from bun re-exports another module
error: [oxlint] src/case-12/sample.ts:1:1: sshkeda(no-re-exports): export * from bun:sqlite re-exports another module
error: [oxlint] src/case-13/sample.ts:1:1: sshkeda(no-re-exports): export from ./cache-sqlite.ts re-exports another module
error: [oxlint] src/case-14/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-15/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-16/sample.ts:1:1: sshkeda(no-re-exports): export * as path from node:path re-exports another module
error: [oxlint] src/case-17/sample.ts:1:1: sshkeda(no-re-exports): export * from node:os re-exports another module
error: [oxlint] src/case-2/sample.ts:1:1: sshkeda(no-re-exports): export from node:child_process re-exports another module
error: [oxlint] src/case-3/sample.ts:1:1: sshkeda(no-re-exports): export * from node:child_process re-exports another module
error: [oxlint] src/case-4/sample.ts:1:1: sshkeda(no-re-exports): export * as childProcess from node:child_process re-exports another module
error: [oxlint] src/case-5/sample.ts:1:1: sshkeda(no-re-exports): export from bun re-exports another module
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'file' from 'bun' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'nanoseconds' from 'bun' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'serve' from 'bun' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleep' from 'bun' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'sleepSync' from 'bun' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'write' from 'bun' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-re-exports): export * from bun re-exports another module
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-re-exports): export from bun re-exports another module
error: [oxlint] src/case-8/sample.ts:1:1: sshkeda(no-re-exports): export from node:process re-exports another module
error: [oxlint] src/case-9/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'exitCode' from 'node:process' is restricted.
error: [oxlint] src/case-9/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'getBuiltinModule' from 'node:process' is restricted.
error: [oxlint] src/case-9/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'hrtime' from 'node:process' is restricted.
error: [oxlint] src/case-9/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'uptime' from 'node:process' is restricted.
error: [oxlint] src/case-9/sample.ts:1:1: sshkeda(no-re-exports): export * as processModule from node:process re-exports another module`,
  recommendsCatchTagForTaggedErrors: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'handled' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-0/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:25: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-0/sample.ts:1:30: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:37: typescript(no-unsafe-member-access): Unsafe member access .catchTag on an \`error\` typed value.
error: [oxlint] src/case-0/sample.ts:1:62: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-0/sample.ts:1:69: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'handled' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-1/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:25: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:30: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:37: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:49: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-1/sample.ts:1:56: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'handled' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:25: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:30: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:37: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:54: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-2/sample.ts:1:60: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`any\` value.
error: [oxlint] src/case-2/sample.ts:1:87: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:94: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:101: typescript(no-unsafe-member-access): Unsafe member access .fail on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'handled' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-3/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:24: typescript(no-unsafe-member-access): Unsafe member access .catchCause on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:71: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`any\` value.
error: [oxlint] src/case-3/sample.ts:1:79: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-3/sample.ts:1:88: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-3/sample.ts:1:102: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'handled' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-4/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:25: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:30: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:37: typescript(no-unsafe-member-access): Unsafe member access .mapError on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:63: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`any\` value.`,
  refusesAssertions: `error: [oxlint] src/case-0/sample.ts:1:15: eslint(no-unused-vars): Type 'AssertionError' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-1/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'Expect' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:20: eslint(no-unused-vars): Identifier 'check' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'describe' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:20: eslint(no-unused-vars): Identifier 'expect' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:34: sshkeda(no-test-runners): imports describe from bun:test
error: [oxlint] src/case-12/sample.ts:1:8: eslint(no-unused-vars): Identifier 'assert' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'strictEqual' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:13: eslint(no-unused-vars): Identifier 'assert' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:25: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'deepEqual' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:27: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'describe' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:26: sshkeda(no-test-runners): imports describe from bun:test
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-5/sample.ts:1:1: sshkeda(no-re-exports): export from bun:test re-exports another module
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-re-exports): export from node:assert re-exports another module
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-re-exports): export * from node:assert re-exports another module
error: [oxlint] src/case-8/sample.ts:1:10: eslint(no-unused-vars): Identifier 'expect' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  refusesGlobalErrorInFailureTypes: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-0/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-0/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-1/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:19: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-10/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-10/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-10/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-10/sample.ts:4:14: sshkeda(no-loose-literal-constants): const errors has a type annotation, is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-10/sample.ts:4:22: typescript(array-type): Array type using 'ReadonlyArray<Error>' is forbidden. Use 'readonly Error[]' instead.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-11/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-11/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:1: typescript(consistent-type-imports): Imports Effect are only used as type.
error: [oxlint] src/case-12/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-12/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-12/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-12/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-12/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-12/sample.ts:4:30: sshkeda(no-service-declarations): Context.Service declares service Backend, but oxlint.config.ts does not grant this file declaresServices: ["Backend"]
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-13/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-13/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-14/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-14/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-14/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-14/sample.ts:4:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-15/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-15/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-16/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-16/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-16/sample.ts:4:48: sshkeda(no-unsorted-type-constituents): Union type constituents must be sorted
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-17/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-17/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-17/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:1: typescript(consistent-type-imports): Imports Effect are only used as type.
error: [oxlint] src/case-18/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-18/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-18/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-18/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-19/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-19/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-19/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-19/sample.ts:4:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-19/sample.ts:4:15: eslint(class-methods-use-this): Expected method \`load\` to have this.
error: [oxlint] src/case-19/sample.ts:4:15: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition load.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-2/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-2/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-2/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-2/sample.ts:4:47: typescript(no-unnecessary-type-arguments): This is the default value for this type parameter, so it can be omitted.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:19: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-20/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-20/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-20/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-20/sample.ts:4:14: sshkeda(no-re-exports): export lines is initialized to Stream.empty, a member of Stream imported from effect
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:19: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-21/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-21/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-21/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-21/sample.ts:4:14: sshkeda(no-re-exports): export live is initialized to Layer.empty, a member of Layer imported from effect
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:93: typescript(consistent-type-assertions): Do not use any type assertions.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:1: typescript(consistent-type-imports): Imports Effect are only used as type.
error: [oxlint] src/case-24/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-24/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-24/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-24/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-24/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-24/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-24/sample.ts:4:6: eslint(no-unused-vars): Type alias 'Failing' is declared but never used.
error: [oxlint] src/case-24/sample.ts:4:6: sshkeda(no-type-declarations): type Failing is declared
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-25/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-25/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-25/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-25/sample.ts:4:47: eslint(require-yield): This generator function does not have \`yield\`
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-26/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-26/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-26/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-26/sample.ts:4:32: eslint(require-yield): This generator function does not have \`yield\`
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-3/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-3/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-3/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: typescript(consistent-type-imports): Imports Effect are only used as type.
error: [oxlint] src/case-4/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-4/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-4/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-4/sample.ts:4:30: sshkeda(no-service-declarations): Context.Service declares service Backend, but oxlint.config.ts does not grant this file declaresServices: ["Backend"]
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:27: eslint(no-unused-vars): Identifier 'Layer' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-5/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-5/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-5/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:1: typescript(consistent-type-imports): Imports Layer are only used as type.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Context' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:19: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:42: eslint(no-unused-vars): Identifier 'Stream' is imported but never used.
error: [oxlint] src/case-6/sample.ts:2:7: eslint(no-unused-vars): Class 'Missing' is declared but never used.
error: [oxlint] src/case-6/sample.ts:3:1: sshkeda(no-vague-error-names): error class Refused has a vague name
error: [oxlint] src/case-6/sample.ts:3:7: eslint(no-unused-vars): Class 'Refused' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:62: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:100: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.`,
  refusesTestRunners: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'expect' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:10: sshkeda(no-assertions): asserts with expect from bun:test outside tests/
error: [oxlint] src/case-1/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'Mock' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:21: sshkeda(no-assertions): asserts with expect from bun:test outside tests/
error: [oxlint] src/case-1/sample.ts:1:31: eslint(no-unused-vars): Identifier 'check' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:15: eslint(no-unused-vars): Type 'Mock' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-5/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-re-exports): export * from bun:test re-exports another module
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-re-exports): export from bun:test re-exports another module
error: [oxlint] src/case-8/sample.ts:1:1: sshkeda(no-re-exports): export * from vitest re-exports another module
error: [oxlint] src/case-9/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-9/sample.ts:1:8: eslint(no-unused-vars): Identifier 'runner' is declared but never used.
error: [oxlint] tests/case-10/shared/cache.ts:1:10: eslint(no-unused-vars): Identifier 'describe' is imported but never used.
error: [oxlint] tests/case-10/shared/cache.ts:1:30: eslint(no-unused-vars): Identifier 'check' is imported but never used.
error: [oxlint] tests/case-10/shared/cache.ts:1:37: eslint(no-unused-vars): Identifier 'test' is imported but never used.
error: [oxlint] tests/case-11/shared/cache.ts:1:22: eslint(no-unused-vars): Identifier 'group' is imported but never used.
error: [oxlint] tests/case-12/shared/cache.ts:1:10: eslint(no-unused-vars): Identifier 'jest' is imported but never used.
error: [oxlint] tests/case-13/shared/cache.ts:1:10: eslint(no-unused-vars): Identifier 'it' is imported but never used.
error: [oxlint] tests/case-14/shared/cache.ts:1:10: eslint(no-unused-vars): Identifier 'bench' is imported but never used.
error: [oxlint] tests/case-15/shared/cache.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] tests/case-15/shared/cache.ts:1:15: eslint(no-unused-vars): Type 'Mock' is imported but never used.
error: [oxlint] tests/case-15/shared/cache.ts:1:21: eslint(no-unused-vars): Identifier 'mock' is imported but never used.
error: [oxlint] tests/case-15/shared/cache.ts:1:27: eslint(no-unused-vars): Identifier 'spyOn' is imported but never used.
error: [oxlint] tests/case-16/shared/cache.ts:1:13: eslint(no-unused-vars): Identifier 'Bun' is imported but never used.
error: [oxlint] tests/case-17/shared/cache.ts:1:1: import(no-unassigned-import): Imported module should be assigned`,
  rejectsBranchingOnDestructuredTags: `error: [oxlint] src/case-0/sample.ts:1:18: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-0/sample.ts:1:31: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:1: sshkeda(no-let): let declares _tag, which can be reassigned
error: [oxlint] src/case-1/sample.ts:1:16: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-1/sample.ts:1:23: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-1/sample.ts:1:43: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:23: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-10/sample.ts:1:36: eslint(no-unused-vars): Variable 'listed' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:36: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-10/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:50: typescript(no-unsafe-member-access): Unsafe member access .includes on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Variable 'handled' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-11/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:24: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:53: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-11/sample.ts:1:80: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:87: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:94: typescript(no-unsafe-member-access): Unsafe member access .die on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:28: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:28: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-3/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-3/sample.ts:1:14: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-3/sample.ts:1:32: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:18: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-4/sample.ts:1:31: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:23: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-5/sample.ts:1:36: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'isWant' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:32: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-7/sample.ts:1:45: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:9: eslint(no-useless-computed-key): Unnecessarily computed property \`'_tag'\` found.
error: [oxlint] src/case-8/sample.ts:1:27: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-8/sample.ts:1:49: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-9/sample.ts:1:18: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-9/sample.ts:1:31: eslint(no-unused-vars): Variable 'same' is declared but never used.`,
  rejectsEveryScheduleUsage: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-0/sample.ts:1:53: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:52: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:35: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:44: typescript(no-unsafe-member-access): Unsafe member access .spaced on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-11/sample.ts:1:43: eslint(no-unused-vars): Function 'make' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:60: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-11/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-11/sample.ts:1:76: typescript(no-unsafe-member-access): Unsafe member access .spaced on an \`any\` value.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:46: eslint(no-unused-vars): Type alias 'Policy' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:46: sshkeda(no-type-declarations): type Policy is declared
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:42: eslint(no-unused-vars): Variable 'forever' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:52: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:52: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-2/sample.ts:1:63: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts
error: [oxlint] src/case-2/sample.ts:1:79: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:63: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:46: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:44: eslint(no-unused-vars): Variable 'spaced' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:55: sshkeda(no-namespace-aliases): Schedule is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-26/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-26/sample.ts:1:59: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-26/sample.ts:1:65: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-26/sample.ts:1:65: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-27/sample.ts:1:79: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:84: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-30/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-31/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:63: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:50: eslint(no-unused-vars): Variable 'policy' is declared but never used.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-35/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:42: eslint(no-unused-vars): Variable 'first' is declared but never used.
error: [oxlint] src/case-36/sample.ts:1:112: eslint(no-unused-vars): Variable 'second' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:50: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:52: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-5/sample.ts:1:84: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:65: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-6/sample.ts:1:80: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:63: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-7/sample.ts:1:91: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:52: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-8/sample.ts:1:95: sshkeda(no-namespace-aliases): Number is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-9/sample.ts:1:92: eslint(no-magic-numbers): No magic number: 3`,
  rejectsHandwrittenTagObjects: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:12: sshkeda(no-tag-branching): \`_tag\` is compared
error: [oxlint] src/case-0/sample.ts:1:21: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:9: sshkeda(no-tag-branching): \`_tag\` is switched on
error: [oxlint] src/case-1/sample.ts:1:9: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-1/sample.ts:1:23: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:22: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-11/sample.ts:1:26: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'done' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:7: sshkeda(no-loose-literal-constants): const done is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Variable 'done' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:17: eslint(no-useless-computed-key): Unnecessarily computed property \`'_tag'\` found.
error: [oxlint] src/case-14/sample.ts:1:7: eslint(no-unused-vars): Variable 'nested' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:7: sshkeda(no-loose-literal-constants): const nested is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-15/sample.ts:1:34: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:40: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-16/sample.ts:1:54: typescript(no-unsafe-member-access): Unsafe member access .systemError on an \`error\` typed value.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:47: sshkeda(no-loose-literal-constants): const options is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'want' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:14: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:19: typescript(no-unsafe-member-access): Unsafe member access .make on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:26: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:30: typescript(no-deprecated): \`name\` is deprecated.
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'tagged' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: sshkeda(no-loose-literal-constants): const tagged is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-4/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Want' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:6: sshkeda(no-type-declarations): type Want is declared
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'matched' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-5/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:23: typescript(no-unsafe-member-access): Unsafe member access .when on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:56: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-5/sample.ts:1:61: typescript(no-unsafe-member-access): Unsafe member access .id on an \`any\` value.
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'refined' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-6/sample.ts:1:17: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:23: typescript(no-unsafe-member-access): Unsafe member access .not on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:56: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  rejectsNodeBuiltins: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:29: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-11/sample.ts:1:13: eslint(no-unused-vars): Identifier 'path' is imported but never used.
error: [oxlint] src/case-12/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:23: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'join' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'posix' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-18/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-18/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Worker' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-2/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-2/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:26: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-21/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-22/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-22/sample.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-24/sample.ts:1:1: sshkeda(no-re-exports): export * from node:path re-exports another module
error: [oxlint] src/case-25/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-25/sample.ts:1:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-26/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:29: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-27/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createHash' is imported but never used.
error: [oxlint] src/case-28/sample.ts:1:10: eslint(no-unused-vars): Identifier 'createHash' is imported but never used.
error: [oxlint] src/case-29/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Worker' is imported but never used.
error: [oxlint] src/case-30/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-31/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-31/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-31/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-32/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Worker' is imported but never used.
error: [oxlint] src/case-33/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-33/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-34/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-34/sample.ts:1:26: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-34/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-35/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-35/sample.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-36/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-37/sample.ts:1:1: sshkeda(no-re-exports): export * from node:path re-exports another module
error: [oxlint] src/case-38/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-38/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-38/sample.ts:1:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-39/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.
error: [oxlint] src/case-39/sample.ts:1:29: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-40/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-41/sample.ts:1:23: eslint(no-unused-vars): Identifier 'osConstants' is imported but never used.
error: [oxlint] src/case-41/sample.ts:1:42: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-42/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-43/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-43/sample.ts:1:21: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-43/sample.ts:1:26: eslint(no-unused-vars): Type 'CpuInfo' is imported but never used.
error: [oxlint] src/case-44/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-44/sample.ts:1:15: eslint(no-unused-vars): Type 'NetworkInterfaceInfo' is imported but never used.
error: [oxlint] src/case-44/sample.ts:1:50: eslint(no-unused-vars): Identifier 'osConstants' is imported but never used.
error: [oxlint] src/case-45/sample.ts:1:10: eslint(no-unused-vars): Identifier 'tmpdir' is imported but never used.
error: [oxlint] src/case-46/sample.ts:1:10: eslint(no-unused-vars): Identifier 'constants' is imported but never used.
error: [oxlint] src/case-46/sample.ts:1:21: eslint(no-unused-vars): Identifier 'tmpdir' is imported but never used.
error: [oxlint] src/case-47/sample.ts:1:13: eslint(no-unused-vars): Identifier 'os' is imported but never used.
error: [oxlint] src/case-48/sample.ts:1:8: eslint(no-unused-vars): Identifier 'os' is imported but never used.
error: [oxlint] src/case-49/sample.ts:1:23: eslint(no-unused-vars): Identifier 'osConstants' is imported but never used.
error: [oxlint] src/case-49/sample.ts:1:36: eslint(no-unused-vars): Identifier 'homedir' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:26: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-5/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-50/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-50/sample.ts:1:15: eslint(no-unused-vars): Type 'CpuInfo' is imported but never used.
error: [oxlint] src/case-50/sample.ts:1:24: eslint(no-unused-vars): Identifier 'tmpdir' is imported but never used.
error: [oxlint] src/case-51/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-52/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-53/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-54/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-54/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-54/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-55/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Worker' is imported but never used.
error: [oxlint] src/case-56/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-56/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-57/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-57/sample.ts:1:26: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-57/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-58/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-58/sample.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-59/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-6/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-6/sample.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-60/sample.ts:1:1: sshkeda(no-re-exports): export * from node:path re-exports another module
error: [oxlint] src/case-61/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-61/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-61/sample.ts:1:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-62/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.
error: [oxlint] src/case-62/sample.ts:1:29: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-63/sample.ts:1:10: eslint(no-unused-vars): Identifier 'setTimeout' is imported but never used.
error: [oxlint] src/case-64/sample.ts:1:10: eslint(no-unused-vars): Identifier 'performance' is imported but never used.
error: [oxlint] src/case-65/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-66/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-67/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-67/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-67/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-68/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Worker' is imported but never used.
error: [oxlint] src/case-69/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-69/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-70/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-70/sample.ts:1:26: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-70/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-71/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-71/sample.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-72/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-73/sample.ts:1:1: sshkeda(no-re-exports): export * from node:path re-exports another module
error: [oxlint] src/case-74/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-74/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-74/sample.ts:1:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-75/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.
error: [oxlint] src/case-75/sample.ts:1:29: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-76/sample.ts:1:10: eslint(no-unused-vars): Identifier 'request' is imported but never used.
error: [oxlint] src/case-77/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-78/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-79/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-79/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-79/sample.ts:1:15: eslint(no-unused-vars): Type 'Stats' is imported but never used.
error: [oxlint] src/case-8/sample.ts:1:1: sshkeda(no-re-exports): export * from node:path re-exports another module
error: [oxlint] src/case-80/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Worker' is imported but never used.
error: [oxlint] src/case-81/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-81/sample.ts:1:10: sshkeda(no-sync-file-access): readFileSync from node:fs reaches the file system synchronously
error: [oxlint] src/case-82/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-82/sample.ts:1:26: sshkeda(no-node-file-system): fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-82/sample.ts:1:26: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-83/sample.ts:1:1: typescript(no-require-imports): Expected "import" statement instead of "require" call
error: [oxlint] src/case-83/sample.ts:1:8: eslint(no-unused-vars): Identifier 'path' is declared but never used.
error: [oxlint] src/case-84/sample.ts:1:1: sshkeda(no-re-exports): export from node:path re-exports another module
error: [oxlint] src/case-85/sample.ts:1:1: sshkeda(no-re-exports): export * from node:path re-exports another module
error: [oxlint] src/case-86/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-86/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-86/sample.ts:1:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-87/sample.ts:1:7: eslint(no-unused-vars): Variable 'load' is declared but never used.
error: [oxlint] src/case-87/sample.ts:1:29: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-88/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Readable' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'loaded' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:16: sshkeda(no-dynamic-import): dynamic import() is banned
error: [oxlint] src/case-9/sample.ts:1:23: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles`,
  rejectsRetiredWordsInDeclaredNames: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'hash' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:7: sshkeda(no-loose-literal-constants): const hash is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'violations' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: sshkeda(no-loose-literal-constants): const violations is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-10/sample.ts:1:7: eslint(no-unused-vars): Variable 'diagnostics' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:7: sshkeda(no-loose-literal-constants): const diagnostics is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-11/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-11/sample.ts:1:9: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-12/sample.ts:1:9: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Class 'Panel' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:33: typescript(explicit-member-accessibility): Missing accessibility modifier on class property settings.
error: [oxlint] src/case-13/sample.ts:1:48: eslint(class-methods-use-this): Expected method \`getSettings\` to have this.
error: [oxlint] src/case-13/sample.ts:1:48: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition getSettings.
error: [oxlint] src/case-14/sample.ts:1:7: eslint(no-unused-vars): Class 'Panel' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:37: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition getSettings.
error: [oxlint] src/case-15/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Settings' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:6: sshkeda(no-type-declarations): type Settings is declared
error: [oxlint] src/case-16/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Settings' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:6: sshkeda(no-type-declarations): type Settings is declared
error: [oxlint] src/case-16/sample.ts:1:17: typescript(consistent-type-imports): \`import()\` type annotations are forbidden.
error: [oxlint] src/case-17/sample.ts:1:7: eslint(no-unused-vars): Variable 'fileFingerprints' is declared but never used.
error: [oxlint] src/case-17/sample.ts:1:7: sshkeda(no-loose-literal-constants): const fileFingerprints is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-18/sample.ts:1:7: eslint(no-unused-vars): Variable 'outputFolder' is declared but never used.
error: [oxlint] src/case-18/sample.ts:1:7: sshkeda(no-loose-literal-constants): const outputFolder is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-19/sample.ts:1:7: eslint(no-unused-vars): Variable 'settings' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:7: sshkeda(no-loose-literal-constants): const settings is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'directory' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: sshkeda(no-loose-literal-constants): const directory is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-20/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Function 'check' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:16: eslint(no-unused-vars): Parameter 'findings' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:26: typescript(array-type): Array type using 'Array<string>' is forbidden. Use 'string[]' instead.
error: [oxlint] src/case-20/sample.ts:1:41: eslint(no-empty-function): Unexpected empty function \`check\`
error: [oxlint] src/case-21/sample.ts:1:1: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-21/sample.ts:1:7: eslint(no-unused-vars): Class 'ProblemReport' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:11: eslint(no-unused-vars): Interface 'Report' is declared but never used.
error: [oxlint] src/case-22/sample.ts:1:11: sshkeda(no-type-declarations): interface Report is declared
error: [oxlint] src/case-22/sample.ts:1:39: typescript(array-type): Array type using 'Array<string>' is forbidden. Use 'string[]' instead.
error: [oxlint] src/case-23/sample.ts:1:7: eslint(no-unused-vars): Variable 'MAX_FINDINGS' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-24/sample.ts:1:19: eslint(no-unused-vars): Variable 'editorSettings' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:18: eslint(no-unused-vars): Identifier 'folderJoin' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:36: sshkeda(no-node-path): importing node:path is banned
error: [oxlint] src/case-26/sample.ts:1:18: sshkeda(no-type-declarations): interface Editor is declared
error: [oxlint] src/case-26/sample.ts:1:57: eslint(no-unused-vars): Class 'Panel' is declared but never used.
error: [oxlint] src/case-26/sample.ts:1:83: eslint(class-methods-use-this): Expected method \`getSettings\` to have this.
error: [oxlint] src/case-26/sample.ts:1:83: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition getSettings.
error: [oxlint] src/case-27/sample.ts:1:11: sshkeda(no-type-declarations): interface Editor is declared
error: [oxlint] src/case-27/sample.ts:1:39: typescript(no-restricted-types): Do not use \`object\` as a type
error: [oxlint] src/case-27/sample.ts:1:54: eslint(no-unused-vars): Class 'Panel' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:80: typescript(explicit-member-accessibility): Missing accessibility modifier on class property settings.
error: [oxlint] src/case-27/sample.ts:1:95: typescript(explicit-member-accessibility): Missing accessibility modifier on class property folderName.
error: [oxlint] src/case-28/sample.ts:1:7: eslint(no-unused-vars): Class 'Panel' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:15: eslint(class-methods-use-this): Expected method \`getSettings\` to have this.
error: [oxlint] src/case-28/sample.ts:1:15: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition getSettings.
error: [oxlint] src/case-29/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Settings' is declared but never used.
error: [oxlint] src/case-29/sample.ts:1:6: sshkeda(no-type-declarations): type Settings is declared
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'options' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: sshkeda(no-loose-literal-constants): const options is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-4/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-4/sample.ts:1:8: typescript(no-unsafe-member-access): Unsafe member access .findings on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'report' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:7: sshkeda(no-loose-literal-constants): const report is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'findings' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:22: eslint(no-unused-vars): Identifier 'Configured' is imported but never used.
error: [oxlint] src/case-8/sample.ts:1:7: eslint(no-unused-vars): Variable 'problematic' is declared but never used.
error: [oxlint] src/case-8/sample.ts:1:7: sshkeda(no-loose-literal-constants): const problematic is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'digest' is declared but never used.
error: [oxlint] src/case-9/sample.ts:1:7: sshkeda(no-loose-literal-constants): const digest is not in CAPITAL_SNAKE_CASE`,
  rejectsSyncFileAccessEverywhere: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFile' is imported but never used.
error: [oxlint] src/case-0/sample.ts:1:26: sshkeda(no-node-file-system): node:fs/promises reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'writeFileSync' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:30: eslint(no-unused-vars): Type 'readFileSync' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'writeFileSync' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:8: sshkeda(no-abbreviations): \`fsExtra\` contains an abbreviation of file system
error: [oxlint] src/case-11/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .writeFileSync on an \`error\` typed value.
error: [oxlint] src/case-12/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-12/sample.ts:1:9: eslint(no-unused-vars): Variable 'writeFileSync' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:8: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-13/sample.ts:1:16: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-13/sample.ts:1:52: eslint(no-unused-vars): Variable 'write' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:62: sshkeda(no-namespace-aliases): fs is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-14/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .writeFileSync on an \`error\` typed value.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:24: eslint(no-unused-vars): Identifier 'exists' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:38: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:13: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-17/sample.ts:1:21: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:8: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-18/sample.ts:1:16: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:21: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-19/sample.ts:1:31: sshkeda(no-node-file-system): fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-19/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-2/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-2/sample.ts:1:26: eslint(no-empty-function): Unexpected empty function \`writeFileSync\`
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'readFileSync' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:8: sshkeda(no-abbreviations): \`fsExtra\` contains an abbreviation of file system
error: [oxlint] src/case-21/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-21/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .statSync on an \`error\` typed value.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:13: sshkeda(no-abbreviations): \`fsExtra\` contains an abbreviation of file system
error: [oxlint] src/case-22/sample.ts:1:38: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-22/sample.ts:1:46: typescript(no-unsafe-member-access): Unsafe member access .existsSync on an \`error\` typed value.
error: [oxlint] src/case-23/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-23/sample.ts:1:9: eslint(no-unused-vars): Variable 'readFileSync' is declared but never used.
error: [oxlint] src/case-24/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-24/sample.ts:1:10: typescript(no-unsafe-member-access): Unsafe member access .readFileSync on an \`error\` typed value.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:8: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-25/sample.ts:1:16: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-25/sample.ts:1:47: eslint(no-unused-vars): Variable 'stat' is declared but never used.
error: [oxlint] src/case-25/sample.ts:1:56: sshkeda(no-namespace-aliases): fs is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-26/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-26/sample.ts:1:23: eslint(no-unused-vars): Variable 'exists' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-3/sample.ts:1:25: eslint(no-empty-function): Unexpected empty function \`readFileSync\`
error: [oxlint] src/case-4/sample.ts:1:1: sshkeda(no-re-exports): export from node:fs re-exports another module
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'appendFileSync' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:27: eslint(no-unused-vars): Identifier 'write' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:40: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:13: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-7/sample.ts:1:21: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:8: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-8/sample.ts:1:16: sshkeda(no-node-file-system): node:fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:21: sshkeda(no-abbreviations): \`fs\` contains an abbreviation of file system
error: [oxlint] src/case-9/sample.ts:1:31: sshkeda(no-node-file-system): fs reaches the file system in a way no file may; use the Effect FileSystem service, or open file handles with open from node:fs/promises and constants from node:fs in a file allowed opensFileHandles
error: [oxlint] src/case-9/sample.ts:1:31: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.`,
  rejectsTagComparisonCalls: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'same' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'listed' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-1/sample.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:22: typescript(no-unsafe-member-access): Unsafe member access .includes on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:31: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-2/sample.ts:1:29: eslint(no-unused-vars): Parameter 'right' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:39: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-2/sample.ts:1:53: eslint(no-unused-vars): Variable 'same' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:53: typescript(no-unsafe-assignment): Unsafe assignment of an any value.
error: [oxlint] src/case-2/sample.ts:1:70: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:15: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'same' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:24: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'same' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:32: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'listed' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:42: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-6/sample.ts:1:42: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type string.
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'listed' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-7/sample.ts:1:16: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:21: typescript(no-unsafe-member-access): Unsafe member access .includes on an \`error\` typed value.
error: [oxlint] src/case-7/sample.ts:1:30: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)`,
  rejectsTagComparisons: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-0/sample.ts:1:12: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:17: typescript(no-unsafe-member-access): Unsafe member access .isSuccess on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:7: eslint(no-unused-vars): Variable 'same' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:14: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-2/sample.ts:1:7: eslint(no-unused-vars): Variable 'tag' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:7: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:13: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:21: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:35: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:21: typescript(no-unsafe-member-access): Unsafe member access ['_tag'] on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:29: eslint(eqeqeq): Expected === and instead saw ==
error: [oxlint] src/case-6/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:22: typescript(no-unsafe-member-access): Unsafe member access ._tag on an \`error\` typed value.
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'ok' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:23: typescript(no-unsafe-member-access): Unsafe member access ['_tag'] on an \`error\` typed value.`,
  rejectsTagSwitches: `error: [oxlint] src/case-0/sample.ts:1:9: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-0/sample.ts:1:23: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-1/sample.ts:1:9: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-1/sample.ts:1:23: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-1/sample.ts:1:43: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-2/sample.ts:1:9: typescript(no-deprecated): \`event\` is deprecated. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Window/event)
error: [oxlint] src/case-2/sample.ts:1:24: unicorn(switch-case-braces): Missing braces in case clause.
error: [oxlint] src/case-2/sample.ts:1:44: unicorn(switch-case-braces): Missing braces in case clause.`,
  rejectsVagueErrorClassNames: `error: [oxlint] src/case-0/source.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/source.ts:1:8: typescript(no-extraneous-class): Unexpected empty class.
error: [oxlint] src/case-4/source.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  rejectsVagueFileNames: `error: [oxlint] src/case-15/lib/types.d.ts:1:8: sshkeda(no-declared-values): VALUE is declared without an implementation
error: [oxlint] src/case-9/lib/error-types.d.ts:1:8: sshkeda(no-declared-values): VALUE is declared without an implementation`,
  requiresDeadlinesInScheduleFiles: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-0/sample.ts:1:70: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:73: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-10/sample.ts:1:124: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:115: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:115: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-11/sample.ts:1:121: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-12/sample.ts:1:140: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:115: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:115: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-13/sample.ts:1:121: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:72: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-16/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-17/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:73: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-19/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-19/sample.ts:1:70: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:98: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:150: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-21/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:50: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-22/sample.ts:1:55: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:54: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-23/sample.ts:1:59: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-24/sample.ts:1:72: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-25/sample.ts:1:44: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:90: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-25/sample.ts:1:95: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:36: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-26/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:61: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-27/sample.ts:1:66: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-28/sample.ts:1:44: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:95: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-28/sample.ts:1:100: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-29/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:34: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:91: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-30/sample.ts:1:96: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-31/sample.ts:1:124: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-32/sample.ts:1:42: eslint(no-unused-vars): Variable 'policy' is declared but never used.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-33/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-33/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-34/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-35/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-35/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-35/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-36/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-36/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-37/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-37/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-37/sample.ts:1:124: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-38/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-38/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-38/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-38/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-38/sample.ts:1:115: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-38/sample.ts:1:115: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-38/sample.ts:1:121: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-39/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-39/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-39/sample.ts:1:125: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:77: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:82: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-40/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-40/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-40/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-40/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-40/sample.ts:1:115: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-40/sample.ts:1:115: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-40/sample.ts:1:121: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-41/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-41/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-41/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-41/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-42/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-42/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-42/sample.ts:1:58: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-43/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-43/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-43/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-43/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-44/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-44/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-44/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-44/sample.ts:1:124: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-45/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-45/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-45/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-45/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-45/sample.ts:1:115: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-45/sample.ts:1:115: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-45/sample.ts:1:121: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-46/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-46/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-46/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-46/sample.ts:1:125: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-47/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-47/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-47/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-47/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-47/sample.ts:1:115: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-47/sample.ts:1:115: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-47/sample.ts:1:121: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-48/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-48/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-48/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-48/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-48/sample.ts:1:58: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-48/sample.ts:1:64: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-48/sample.ts:1:64: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-49/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-49/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-49/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-49/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:131: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-50/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-50/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-50/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-50/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-51/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-51/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-51/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-51/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-52/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-52/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-52/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-52/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-53/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-53/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-53/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-54/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-54/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-54/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-55/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-55/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-55/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-56/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-56/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-56/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-56/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-56/sample.ts:1:59: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-56/sample.ts:1:65: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-56/sample.ts:1:65: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-57/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-57/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-57/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-57/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-58/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-58/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted pollsWithADeadline, but uses nothing pollsWithADeadline allows
error: [oxlint] src/case-58/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-58/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-7/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:72: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:54: sshkeda(no-unnamed-recovery): Effect.retryOrElse handles failures it does not name
error: [oxlint] src/case-9/sample.ts:1:102: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown, out: number) => Effect<unknown, unknown, unknown>.`,
  runtimeModuleImportsCountForEveryPermissionBan: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'cwd' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Glob' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-unused-vars): Identifier 'env' is imported but never used.
error: [oxlint] src/case-4/sample.ts:1:21: unicorn(prefer-node-protocol): Prefer using the \`node:\` protocol when importing Node.js built-in modules.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:43: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'exitCode' from 'node:process' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'getBuiltinModule' from 'node:process' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'hrtime' from 'node:process' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: eslint(no-restricted-imports): * import is invalid because 'uptime' from 'node:process' is restricted.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:48: eslint(no-unused-expressions): Expected expression to be used`,
  schemaDeclarationsMayKeepTheirTypePredicate: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:87: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-0/sample.ts:1:103: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:96: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-1/sample.ts:1:118: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-10/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-10/sample.ts:1:8: sshkeda(no-declared-values): isPort is declared without an implementation
error: [oxlint] src/case-10/sample.ts:1:57: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-11/sample.ts:1:46: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-11/sample.ts:1:53: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:60: typescript(no-unsafe-member-access): Unsafe member access .declare on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:86: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-11/sample.ts:1:102: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:75: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-12/sample.ts:1:91: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:107: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-13/sample.ts:1:123: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:88: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-2/sample.ts:1:104: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-3/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-3/sample.ts:1:49: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-3/sample.ts:1:65: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-4/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-4/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-4/sample.ts:1:49: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-4/sample.ts:1:71: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-5/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-5/sample.ts:1:58: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-5/sample.ts:1:80: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-6/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-6/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-6/sample.ts:1:28: eslint(no-unused-vars): Parameter 'value' is declared but only used as a type.
error: [oxlint] src/case-6/sample.ts:1:61: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-6/sample.ts:1:64: eslint(no-empty-function): Unexpected empty function \`assertPort\`
error: [oxlint] src/case-7/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-7/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-7/sample.ts:1:30: eslint(no-unused-vars): Parameter 'value' is declared but only used as a type.
error: [oxlint] src/case-7/sample.ts:1:60: eslint(no-empty-function): Unexpected empty function \`assertTruthy\`
error: [oxlint] src/case-8/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-8/sample.ts:1:28: eslint(class-methods-use-this): Expected method \`isOpen\` to have this.
error: [oxlint] src/case-9/sample.ts:1:1: sshkeda(no-unused-code-grants): this file is granted trustsUnverifiedTypes, but uses nothing trustsUnverifiedTypes allows
error: [oxlint] src/case-9/sample.ts:1:23: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-9/sample.ts:1:27: eslint(no-magic-numbers): No magic number: 443
error: [oxlint] src/case-9/sample.ts:1:55: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-9/sample.ts:1:70: eslint(no-magic-numbers): No magic number: 80`,
  serviceDeclarationsStayInApprovedFiles: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:34: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-0/sample.ts:1:42: typescript(no-unsafe-member-access): Unsafe member access .Service on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-2/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-2/sample.ts:1:9: typescript(no-unsafe-member-access): Unsafe member access .Service on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:41: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:35: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-4/sample.ts:1:35: sshkeda(no-uncalled-members): Context.Reference is used as a value instead of being called where it is named
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:44: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-5/sample.ts:1:44: sshkeda(no-uncalled-members): Context.Service is used as a value instead of being called where it is named
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:36: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-6/sample.ts:1:36: sshkeda(no-uncalled-members): Context.Service is used as a value instead of being called where it is named
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:43: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-7/sample.ts:1:43: sshkeda(no-uncalled-members): Context.Service is used as a value instead of being called where it is named
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:60: eslint(no-unused-vars): Class 'Store' is declared but never used.`,
  sqlClientsStayInSqlFiles: `error: [oxlint] src/case-0/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-1/sample.ts:1:15: eslint(no-unused-vars): Type 'SqlClient' is imported but never used.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SqlClient' is imported but never used.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:45: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-11/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .SqlClient on an \`error\` typed value.
error: [oxlint] src/case-12/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Database' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Database' is imported but never used.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Identifier 'DatabaseSync' is imported but never used.
error: [oxlint] src/case-16/sample.ts:1:8: eslint(no-unused-vars): Identifier 'sqlite3' is imported but never used.
error: [oxlint] src/case-17/sample.ts:1:8: eslint(no-unused-vars): Identifier 'sqlite3' is imported but never used.
error: [oxlint] src/case-18/sample.ts:1:8: eslint(no-unused-vars): Identifier 'Database' is imported but never used.
error: [oxlint] src/case-19/sample.ts:1:8: eslint(no-unused-vars): Identifier 'Database' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'pgpass' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Pool' is imported but never used.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Pool' is imported but never used.
error: [oxlint] src/case-22/sample.ts:1:8: eslint(no-unused-vars): Identifier 'postgres' is imported but never used.
error: [oxlint] src/case-23/sample.ts:1:8: eslint(no-unused-vars): Identifier 'postgres' is imported but never used.
error: [oxlint] src/case-24/sample.ts:1:8: eslint(no-unused-vars): Identifier 'mysql' is imported but never used.
error: [oxlint] src/case-25/sample.ts:1:8: eslint(no-unused-vars): Identifier 'mysql' is imported but never used.
error: [oxlint] src/case-26/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SQL' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SQL' is imported but never used.
error: [oxlint] src/case-28/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-28/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-29/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-29/sample.ts:1:1: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-3/sample.ts:1:7: sshkeda(no-loose-literal-constants): const Bun is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-3/sample.ts:1:25: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-restricted-imports): 'serve' import from 'bun' is restricted.
error: [oxlint] src/case-4/sample.ts:1:10: eslint(no-unused-vars): Identifier 'serve' is imported but never used.
error: [oxlint] src/case-5/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SqliteClient' is imported but never used.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SqlClient' is imported but never used.
error: [oxlint] src/case-7/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SqliteClient' is imported but never used.
error: [oxlint] src/case-8/sample.ts:1:10: eslint(no-unused-vars): Identifier 'SqlClient' is imported but never used.
error: [oxlint] src/case-9/sample.ts:1:13: eslint(no-unused-vars): Identifier 'SqlClient' is imported but never used.`,
  taggedRecovery: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:72: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:72: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:34: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-1/sample.ts:1:47: eslint(no-unused-vars): Parameter 'failure' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:47: unicorn(catch-error-name): The catch parameter "failure" should be named "error"
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:34: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-2/sample.ts:1:47: eslint(no-unused-vars): Parameter 'failure' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:47: unicorn(catch-error-name): The catch parameter "failure" should be named "error"
error: [oxlint] src/case-2/sample.ts:1:60: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-2/sample.ts:1:69: unicorn(consistent-function-scoping): Function \`nested\` does not capture any variables from its parent scope
error: [oxlint] src/case-2/sample.ts:1:76: eslint(no-shadow): 'failure' is already declared in the upper scope.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:46: unicorn(catch-error-name): The catch parameter "failure" should be named "error"
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:34: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-4/sample.ts:1:47: eslint(no-unused-vars): Parameter 'failure' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:47: unicorn(catch-error-name): The catch parameter "failure" should be named "error"
error: [oxlint] src/case-4/sample.ts:1:68: eslint(no-shadow): 'failure' is already declared in the upper scope.
error: [oxlint] src/case-4/sample.ts:1:68: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:54: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:34: sshkeda(no-unnamed-recovery): Effect.catch handles failures it does not name
error: [oxlint] src/case-6/sample.ts:1:47: unicorn(catch-error-name): The catch parameter "failure" should be named "error"
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:45: sshkeda(no-unnamed-recovery): Effect.catchIf handles failures it does not name
error: [oxlint] src/case-7/sample.ts:1:100: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:69: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  testsBoundOnlyByTheirTask: `error: [oxlint] tests/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-0/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-0/sample.ts:1:53: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts
error: [oxlint] tests/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-1/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-1/sample.ts:1:63: sshkeda(no-instant-retries): Effect.retry retries at once, with no wait between attempts
error: [oxlint] tests/case-1/sample.ts:1:79: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] tests/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-10/sample.ts:1:55: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-10/sample.ts:1:85: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] tests/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-11/sample.ts:1:57: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-12/sample.ts:1:50: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-13/sample.ts:1:65: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-15/sample.ts:1:58: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-2/sample.ts:1:48: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-3/sample.ts:1:34: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-4/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] tests/case-4/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .timeout on an \`error\` typed value.
error: [oxlint] tests/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-5/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-6/sample.ts:1:1: sshkeda(no-clock-reads-and-sleeps): AbortSignal.timeout is banned
error: [oxlint] tests/case-6/sample.ts:1:21: eslint(no-magic-numbers): No magic number: 1000
error: [oxlint] tests/case-7/sample.ts:1:1: eslint(no-unused-expressions): Expected expression to be used
error: [oxlint] tests/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-8/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] tests/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] tests/case-9/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] tests/case-9/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.`,
  rawProcessSignalsNeedAnAdapter:
    "error: [oxlint] src/case-5/sample.ts:4:46: sshkeda(no-namespace-aliases): nodeProcess is used without naming a member, so the bans on its members can't see which one runs",
  synchronousRecoveriesNeedAGrant: "",
  timeoutsPassWithoutAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-0/sample.ts:1:67: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-0/sample.ts:1:72: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:67: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-1/sample.ts:1:67: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-1/sample.ts:1:72: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:88: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:69: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-3/sample.ts:1:69: typescript(no-unsafe-return): Unsafe return of a value of type \`any\`.
error: [oxlint] src/case-3/sample.ts:1:76: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`any\` value.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:95: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Effect<unknown, unknown, unknown>.`,
  typePredicatesAreRefused: `error: [oxlint] src/case-0/sample.ts:1:23: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:74: unicorn(no-array-callback-reference): Avoid passing a function reference directly to iterator methods
error: [oxlint] src/case-10/sample.ts:1:28: eslint(class-methods-use-this): Expected method \`isOpen\` to have this.
error: [oxlint] src/case-11/sample.ts:1:23: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-11/sample.ts:1:27: eslint(no-magic-numbers): No magic number: 443
error: [oxlint] src/case-11/sample.ts:1:55: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-11/sample.ts:1:70: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-12/sample.ts:1:8: sshkeda(no-declared-values): isPort is declared without an implementation
error: [oxlint] src/case-12/sample.ts:1:57: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:46: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-13/sample.ts:1:53: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:60: typescript(no-unsafe-member-access): Unsafe member access .declare on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:86: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-13/sample.ts:1:102: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:54: sshkeda(no-unverified-types): Schema.declare declares a type nothing verifies
error: [oxlint] src/case-14/sample.ts:1:87: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-14/sample.ts:1:103: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:54: sshkeda(no-unverified-types): Schema.declare declares a type nothing verifies
error: [oxlint] src/case-15/sample.ts:1:96: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-15/sample.ts:1:118: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:62: sshkeda(no-unverified-types): Schema.declare declares a type nothing verifies
error: [oxlint] src/case-16/sample.ts:1:88: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-16/sample.ts:1:104: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-2/sample.ts:1:118: unicorn(no-array-callback-reference): Avoid passing a function reference directly to iterator methods
error: [oxlint] src/case-3/sample.ts:1:49: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-3/sample.ts:1:65: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-4/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-4/sample.ts:1:30: eslint(no-unused-vars): Parameter 'value' is declared but only used as a type.
error: [oxlint] src/case-4/sample.ts:1:60: eslint(no-empty-function): Unexpected empty function \`assertTruthy\`
error: [oxlint] src/case-5/sample.ts:1:49: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-5/sample.ts:1:65: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-6/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-6/sample.ts:1:49: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-6/sample.ts:1:71: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-7/sample.ts:1:58: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-7/sample.ts:1:80: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-8/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-8/sample.ts:1:28: eslint(no-unused-vars): Parameter 'value' is declared but only used as a type.
error: [oxlint] src/case-8/sample.ts:1:61: eslint(no-magic-numbers): No magic number: 80
error: [oxlint] src/case-8/sample.ts:1:64: eslint(no-empty-function): Unexpected empty function \`assertPort\`
error: [oxlint] src/case-9/sample.ts:1:8: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-9/sample.ts:1:30: eslint(no-unused-vars): Parameter 'value' is declared but only used as a type.
error: [oxlint] src/case-9/sample.ts:1:60: eslint(no-empty-function): Unexpected empty function \`assertTruthy\``,
  typesAreDerivedInline: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:94: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:39: eslint(no-unused-vars): Variable 'keep' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Box' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:11: eslint(no-unused-vars): Interface 'Shape' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:50: typescript(no-empty-object-type): Do not use an empty interface declaration.
error: [oxlint] src/case-17/sample.ts:1:42: sshkeda(no-declared-values): count is declared without an implementation
error: [oxlint] src/case-19/sample.ts:1:6: eslint(no-unused-vars): Enum 'Kind' is declared but never used.
error: [oxlint] src/case-19/sample.ts:1:13: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-19/sample.ts:1:16: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-2/sample.ts:1:45: eslint(no-unused-vars): Variable 'again' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:8: oxc(no-const-enum): Unexpected const enum
error: [oxlint] src/case-20/sample.ts:1:26: eslint(id-length): Identifier name is too short (< 2).
error: [oxlint] src/case-3/sample.ts:1:47: eslint(no-unused-vars): Variable 'limit' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'values' is declared but never used.
error: [oxlint] src/case-4/sample.ts:1:7: sshkeda(no-loose-literal-constants): const values has a type annotation, is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-4/sample.ts:1:15: typescript(array-type): Array type using 'ReadonlyArray<T>' is forbidden. Use 'readonly T[]' instead.
error: [oxlint] src/case-5/sample.ts:1:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:24: typescript(explicit-member-accessibility): Missing accessibility modifier on class property items.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:45: eslint(no-unused-vars): Variable 'value' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:16: eslint(no-unused-vars): Class 'Base' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:32: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition run.
error: [oxlint] src/case-7/sample.ts:1:45: eslint(class-methods-use-this): Expected method \`stop\` to have this.
error: [oxlint] src/case-7/sample.ts:1:45: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition stop.
error: [oxlint] src/case-7/sample.ts:1:52: eslint(no-empty-function): Unexpected empty method \`stop\`
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Shape' is declared but never used.`,
  unknownStaysOutOfSignatures: `error: [oxlint] src/case-0/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:40: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:67: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-10/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-10/sample.ts:1:10: eslint(no-unused-vars): Function 'run' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:14: eslint(no-unused-vars): Parameter 'value' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:30: eslint(no-empty-function): Unexpected empty function \`run\`
error: [oxlint] src/case-11/sample.ts:1:7: eslint(no-unused-vars): Class 'Store' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:7: typescript(no-extraneous-class): Unexpected class with only a constructor.
error: [oxlint] src/case-11/sample.ts:1:15: eslint(no-useless-constructor): Empty constructors are unnecessary
error: [oxlint] src/case-11/sample.ts:1:15: typescript(explicit-member-accessibility): Missing accessibility modifier on method definition constructor.
error: [oxlint] src/case-11/sample.ts:1:27: eslint(no-unused-vars): Parameter 'value' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:43: eslint(no-empty-function): Unexpected empty constructor \`constructor\`
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:40: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-12/sample.ts:1:67: typescript(no-unsafe-return): Unsafe return of a value of type \`any[]\`.
error: [oxlint] src/case-13/sample.ts:1:7: eslint(no-unused-vars): Variable 'handle' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-15/sample.ts:1:10: eslint(no-unused-vars): Function 'read' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:1: sshkeda(no-declared-values): read is declared without an implementation
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:40: eslint(no-unused-vars): Variable 'isPayload' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:54: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-3/sample.ts:1:92: typescript(no-unsafe-call): Unsafe construction of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:92: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-4/sample.ts:1:7: eslint(no-unused-vars): Variable 'read' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Payload' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:6: sshkeda(no-type-declarations): type Payload is declared
error: [oxlint] src/case-6/sample.ts:1:6: eslint(no-unused-vars): Type alias 'Payload' is declared but never used.
error: [oxlint] src/case-6/sample.ts:1:6: sshkeda(no-type-declarations): type Payload is declared
error: [oxlint] src/case-7/sample.ts:1:7: eslint(no-unused-vars): Variable 'values' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:7: sshkeda(no-loose-literal-constants): const values has a type annotation, is not in CAPITAL_SNAKE_CASE and does not end in as const
error: [oxlint] src/case-7/sample.ts:1:15: typescript(array-type): Array type using 'ReadonlyArray<unknown>' is forbidden. Use 'readonly unknown[]' instead.
error: [oxlint] src/case-8/sample.ts:1:1: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/sample.ts:1:9: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`error\` typed value.
error: [oxlint] src/case-8/sample.ts:1:16: unicorn(catch-error-name): The catch parameter "cause" should be named "error"
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-unused-vars): Variable 'run' is declared but never used.`,
  unnamedRecoveriesInStreamsChannelsLayersAndSinks: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:63: sshkeda(no-fixed-fallbacks): Stream.catch answers every failure with the fixed value Stream.empty and never reads the failure
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-11/sample.ts:1:59: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Refinement<unknown, unknown>.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:35: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-12/sample.ts:1:65: sshkeda(no-fixed-fallbacks): Channel.catch answers every failure with the fixed value Channel.empty and never reads the failure
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:44: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-13/sample.ts:1:49: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Filter<Cause<unknown>, unknown, Cause<any>>.
error: [oxlint] src/case-13/sample.ts:1:90: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (failure: unknown, cause: Cause<unknown>) => Channel<unknown, unknown, unknown, unknown, unknown, unknown, unknown>.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:39: eslint(no-unused-vars): Variable 'live' is declared but never used.
error: [oxlint] src/case-14/sample.ts:1:39: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-14/sample.ts:1:46: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-14/sample.ts:1:74: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:39: eslint(no-unused-vars): Variable 'live' is declared but never used.
error: [oxlint] src/case-15/sample.ts:1:39: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-15/sample.ts:1:46: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-15/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-15/sample.ts:1:79: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:38: eslint(no-unused-vars): Variable 'sink' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:38: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-16/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-16/sample.ts:1:50: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-16/sample.ts:1:73: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-17/sample.ts:1:62: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-17/sample.ts:1:69: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-17/sample.ts:1:74: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-17/sample.ts:1:93: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:146: sshkeda(no-fixed-fallbacks): Stream.catch answers every failure with the fixed value fallback and never reads the failure
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:56: sshkeda(no-fixed-fallbacks): Stream.catch answers every failure with the fixed value Stream.empty and never reads the failure
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:40: eslint(no-unused-vars): Variable 'recovery' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:50: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:66: typescript(no-unsafe-argument): Unsafe spread of an error typed type.`,
  unnamedRecoveriesNeedAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-0/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:44: eslint(no-unused-vars): Type alias 'Outcome' is declared but never used.
error: [oxlint] src/case-10/sample.ts:1:44: sshkeda(no-type-declarations): type Outcome is declared
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: typescript(no-import-type-side-effects): TypeScript will only remove the inline type specifiers which will leave behind a side effect import at runtime.
error: [oxlint] src/case-11/sample.ts:1:10: import(consistent-type-specifier-style): Prefer using a top-level type-only import instead of inline type specifiers.
error: [oxlint] src/case-11/sample.ts:1:49: eslint(no-unused-vars): Type alias 'Outcome' is declared but never used.
error: [oxlint] src/case-11/sample.ts:1:49: sshkeda(no-type-declarations): type Outcome is declared
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:76: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:57: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-14/sample.ts:1:66: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-14/sample.ts:1:71: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:146: sshkeda(no-fixed-fallbacks): Stream.catch answers every failure with the fixed value fallback and never reads the failure
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-18/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-18/sample.ts:1:82: sshkeda(no-fixed-fallbacks): Effect.matchEffect answers every failure with the fixed value 0 and never reads the failure
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-19/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-19/sample.ts:1:87: sshkeda(no-fixed-fallbacks): Effect.matchCauseEffect answers every cause with the fixed value Effect.void and never reads the failure
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-2/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:40: eslint(no-unused-vars): Variable 'outcome' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:62: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-21/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-21/sample.ts:1:34: typescript(no-floating-promises): Promises must be awaited, add await operator.
error: [oxlint] src/case-21/sample.ts:1:56: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, never>.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-22/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:51: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (a: unknown, i: number) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-23/sample.ts:1:58: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type { readonly concurrency?: Concurrency | undefined; } | undefined.
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-24/sample.ts:1:46: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-24/sample.ts:1:53: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type { readonly onWinner?: (options: { readonly fiber: Fiber<any, any>; readonly index: number; readonly parentFiber: Fiber<any, any>; }) => void; } | undefined.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:79: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Fiber<unknown, unknown>.
error: [oxlint] src/case-26/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-26/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Pull<unknown, unknown, unknown, unknown>.
error: [oxlint] src/case-26/sample.ts:1:55: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type { readonly onSuccess: (value: unknown) => Effect<unknown, unknown, unknown>; readonly onFailure: (failure: Cause<unknown>) => Effect<unknown, unknown, unknown>; readonly onDone: (leftover: unknown) => Effect<unknown, unknown, unknown>; }.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-27/sample.ts:1:39: eslint(no-unused-vars): Variable 'live' is declared but never used.
error: [oxlint] src/case-27/sample.ts:1:39: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-27/sample.ts:1:46: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-27/sample.ts:1:51: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-27/sample.ts:1:79: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-28/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:38: eslint(no-unused-vars): Variable 'sink' is declared but never used.
error: [oxlint] src/case-28/sample.ts:1:38: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-28/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-28/sample.ts:1:50: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-28/sample.ts:1:73: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:35: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-29/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-29/sample.ts:1:61: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Refinement<unknown, unknown>.
error: [oxlint] src/case-29/sample.ts:1:72: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (failure: unknown) => Channel<unknown, unknown, unknown, unknown, unknown, unknown, unknown>.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-3/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:71: typescript(no-unsafe-call): Unsafe construction of a(n) \`error\` type typed value.
error: [oxlint] src/case-3/sample.ts:1:71: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:56: eslint(no-unused-vars): Variable 'settled' is declared but never used.
error: [oxlint] src/case-30/sample.ts:1:74: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-31/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-31/sample.ts:1:42: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-31/sample.ts:1:47: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:36: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-32/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-33/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-33/sample.ts:1:44: import(namespace): Unable to validate computed reference to imported namespace "Effect".
error: [oxlint] src/case-33/sample.ts:1:51: typescript(dot-notation): ["match"] is better written in dot notation.
error: [oxlint] src/case-33/sample.ts:1:79: sshkeda(no-fixed-fallbacks): Effect.match answers every failure with the fixed value 0 and never reads the failure
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:40: eslint(no-unused-vars): Variable 'hidden' is declared but never used.
error: [oxlint] src/case-35/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-4/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:60: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-4/sample.ts:1:85: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (cause: Cause<unknown>) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-4/sample.ts:1:111: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (defect: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-5/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-5/sample.ts:1:58: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (exit: Exit<unknown, unknown>) => Effect<void, never, never>.
error: [oxlint] src/case-5/sample.ts:1:83: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, never, unknown>.
error: [oxlint] src/case-5/sample.ts:1:108: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (cause: Cause<unknown>) => Effect<unknown, never, unknown>.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-6/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:77: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Fiber<unknown, unknown>.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:38: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:43: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-9/sample.ts:1:50: typescript(no-unsafe-member-access): Unsafe member access .catch on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:62: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-9/sample.ts:1:69: typescript(no-unsafe-member-access): Unsafe member access .void on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:83: typescript(no-unsafe-member-access): Unsafe member access .exit on an \`error\` typed value.`,
  unsafeOperations: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:61: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .orDie on an \`error\` typed value.
error: [oxlint] src/case-10/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-10/sample.ts:1:45: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-10/sample.ts:1:53: import(namespace): "orDieWith" not found in imported namespace "./Effect.js".
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:61: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-12/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .orDie on an \`error\` typed value.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-13/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-13/sample.ts:1:43: eslint(no-unused-vars): Function 'test' is declared but never used.
error: [oxlint] src/case-13/sample.ts:1:48: eslint(no-shadow): 'Effect' is already declared in the upper scope.
error: [oxlint] src/case-13/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-13/sample.ts:1:65: typescript(no-unsafe-member-access): Unsafe member access .ignore on an \`any\` value.
error: [oxlint] src/case-14/sample.ts:1:10: eslint(no-unused-vars): Identifier 'orDie' is imported but never used.
error: [oxlint] src/case-15/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-15/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-16/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-16/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-16/sample.ts:1:76: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-17/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-18/sample.ts:1:61: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-19/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-19/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-19/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .orDie on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-2/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-2/sample.ts:1:43: eslint(no-unused-vars): Function 'test' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:48: eslint(no-shadow): 'Effect' is already declared in the upper scope.
error: [oxlint] src/case-2/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-2/sample.ts:1:65: typescript(no-unsafe-member-access): Unsafe member access .ignore on an \`any\` value.
error: [oxlint] src/case-20/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-20/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-20/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-20/sample.ts:1:43: eslint(no-unused-vars): Function 'test' is declared but never used.
error: [oxlint] src/case-20/sample.ts:1:48: eslint(no-shadow): 'Effect' is already declared in the upper scope.
error: [oxlint] src/case-20/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-20/sample.ts:1:65: typescript(no-unsafe-member-access): Unsafe member access .ignore on an \`any\` value.
error: [oxlint] src/case-21/sample.ts:1:10: eslint(no-unused-vars): Identifier 'orDie' is imported but never used.
error: [oxlint] src/case-22/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-22/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-23/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-23/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-23/sample.ts:1:76: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-24/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-25/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-25/sample.ts:1:39: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-26/sample.ts:1:19: eslint(no-unused-vars): Identifier 'wait' is imported but never used.
error: [oxlint] src/case-27/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-28/sample.ts:1:10: eslint(no-unused-vars): Identifier 'tick' is imported but never used.
error: [oxlint] src/case-29/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-29/sample.ts:1:34: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-29/sample.ts:1:41: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-3/sample.ts:1:10: eslint(no-unused-vars): Identifier 'orDie' is imported but never used.
error: [oxlint] src/case-30/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-30/sample.ts:1:50: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Stream<unknown, unknown, unknown>.
error: [oxlint] src/case-30/sample.ts:1:60: typescript(no-unsafe-assignment): Unsafe assignment of an error typed value.
error: [oxlint] src/case-31/sample.ts:1:10: eslint(no-unused-vars): Identifier 'throttleEffect' is imported but never used.
error: [oxlint] src/case-32/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-32/sample.ts:1:61: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (e: never) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-33/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-33/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-33/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .orDie on an \`error\` typed value.
error: [oxlint] src/case-34/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-34/sample.ts:1:10: eslint(no-unused-vars): Identifier 'Effect' is imported but never used.
error: [oxlint] src/case-34/sample.ts:1:34: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-34/sample.ts:1:43: eslint(no-unused-vars): Function 'test' is declared but never used.
error: [oxlint] src/case-34/sample.ts:1:48: eslint(no-shadow): 'Effect' is already declared in the upper scope.
error: [oxlint] src/case-34/sample.ts:1:58: typescript(no-unsafe-call): Unsafe call of a(n) \`any\` typed value.
error: [oxlint] src/case-34/sample.ts:1:65: typescript(no-unsafe-member-access): Unsafe member access .ignore on an \`any\` value.
error: [oxlint] src/case-35/sample.ts:1:10: eslint(no-unused-vars): Identifier 'orDie' is imported but never used.
error: [oxlint] src/case-36/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-36/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-37/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-37/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-37/sample.ts:1:76: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-38/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-38/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-38/sample.ts:1:77: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-39/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-39/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-39/sample.ts:1:82: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:49: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:40: eslint(no-unused-vars): Variable 'run' is declared but never used.
error: [oxlint] src/case-5/sample.ts:1:76: eslint(no-empty-function): Unexpected empty function
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:47: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:34: import(namespace): Unable to validate computed reference to imported namespace "Effect".
error: [oxlint] src/case-7/sample.ts:1:41: typescript(dot-notation): ["orDie"] is better written in dot notation.
error: [oxlint] src/case-7/sample.ts:1:50: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-8/sample.ts:1:42: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-8/sample.ts:1:47: typescript(no-unsafe-member-access): Unsafe member access .pipe on an \`error\` typed value.
error: [oxlint] src/case-9/sample.ts:1:19: eslint(no-unused-vars): Identifier 'crash' is imported but never used.`,
  unverifiedTypesStayInGrantedFiles: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:33: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-1/sample.ts:1:40: typescript(no-unsafe-member-access): Unsafe member access .declare on an \`error\` typed value.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:58: sshkeda(no-type-predicates): \`input is number\` is an unchecked type predicate
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:59: sshkeda(no-type-predicates): \`input is number\` is an unchecked type predicate
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:63: typescript(no-unsafe-argument): Unsafe argument of type error typed assigned to a parameter of type (u: unknown) => u is unknown.`,
  whileLoopsAreBanned: `error: [oxlint] src/case-0/sample.ts:1:12: eslint(no-unused-vars): Variable 'item' is declared but never used.
error: [oxlint] src/case-0/sample.ts:1:27: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-1/sample.ts:1:12: eslint(no-unused-vars): Variable 'key' is declared but never used.
error: [oxlint] src/case-1/sample.ts:1:27: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-10/sample.ts:1:23: typescript(no-unnecessary-condition): Unnecessary comparison between literal values.
error: [oxlint] src/case-10/sample.ts:1:31: eslint(no-magic-numbers): No magic number: 3
error: [oxlint] src/case-10/sample.ts:1:36: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-2/sample.ts:1:1: eslint(func-style): Expected a function expression.
error: [oxlint] src/case-2/sample.ts:1:16: eslint(no-unused-vars): Function 'run' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:41: eslint(no-unused-vars): Variable 'item' is declared but never used.
error: [oxlint] src/case-2/sample.ts:1:56: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-3/sample.ts:1:7: eslint(no-unused-vars): Variable 'source' is declared but never used.
error: [oxlint] src/case-3/sample.ts:1:7: sshkeda(no-loose-literal-constants): const source is not in CAPITAL_SNAKE_CASE
error: [oxlint] src/case-4/sample.ts:1:16: typescript(no-unsafe-member-access): Unsafe member access .length on an \`error\` typed value.
error: [oxlint] src/case-4/sample.ts:1:28: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-5/sample.ts:1:4: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-5/sample.ts:1:22: typescript(no-unsafe-member-access): Unsafe member access .length on an \`error\` typed value.
error: [oxlint] src/case-6/sample.ts:1:10: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-7/sample.ts:1:12: eslint(no-unused-vars): Variable 'start' is declared but never used.
error: [oxlint] src/case-7/sample.ts:1:27: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-8/sample.ts:1:16: typescript(no-unsafe-member-access): Unsafe member access .length on an \`error\` typed value.
error: [oxlint] src/case-8/sample.ts:1:30: eslint(no-empty): Unexpected empty block statements
error: [oxlint] src/case-9/sample.ts:1:7: eslint(no-constant-condition): Unexpected constant condition
error: [oxlint] src/case-9/sample.ts:1:7: typescript(no-unnecessary-condition): Unnecessary conditional, value is always truthy.
error: [oxlint] src/case-9/sample.ts:1:14: eslint(no-empty): Unexpected empty block statements`,
  workRunApartFromItsCallerNeedsAGrant: `error: [oxlint] src/case-0/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-0/sample.ts:1:112: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (exit: Exit<never, string>) => Effect<void, never, never>.
error: [oxlint] src/case-0/sample.ts:1:137: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (cause: Cause<string>) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-0/sample.ts:1:162: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (e: unknown) => Effect<unknown, unknown, unknown>.
error: [oxlint] src/case-1/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-1/sample.ts:1:81: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Layer<unknown, unknown, unknown>.
error: [oxlint] src/case-10/sample.ts:1:52: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-11/sample.ts:1:107: typescript(no-unsafe-call): Unsafe call of a(n) \`error\` type typed value.
error: [oxlint] src/case-11/sample.ts:1:107: typescript(no-unsafe-return): Unsafe return of a value of type error.
error: [oxlint] src/case-12/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-12/sample.ts:1:72: sshkeda(no-namespace-aliases): BunRuntime is used without naming a member, so the bans on its members can't see which one runs
error: [oxlint] src/case-12/sample.ts:1:128: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type { readonly disableErrorReporting?: boolean | undefined; readonly teardown?: Teardown | undefined; } | undefined.
error: [oxlint] src/case-13/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-13/sample.ts:1:93: typescript(strict-void-return): Value returned in a context where a void return is expected.
error: [oxlint] src/case-14/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-14/sample.ts:1:94: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type Stream<unknown, unknown, never>.
error: [oxlint] src/case-14/sample.ts:1:127: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type { readonly strategy?: QueuingStrategy<unknown> | undefined; } | undefined.
error: [oxlint] src/case-2/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-2/sample.ts:1:102: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type AsyncIterable<unknown>.
error: [oxlint] src/case-2/sample.ts:1:112: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (error: unknown) => unknown.
error: [oxlint] src/case-3/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-4/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-5/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-6/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-7/sample.ts:1:100: typescript(no-unsafe-argument): Unsafe argument of type any assigned to a parameter of type (queue: Queue<unknown, Done<void>>) => Effect<unknown, never, Scope>.
error: [oxlint] src/case-8/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.
error: [oxlint] src/case-9/sample.ts:1:1: import(newline-after-import): Expected 1 empty line after import statement not followed by another import.`,
  rejectsRetiredWordsInFileNames: "",
} as const;
