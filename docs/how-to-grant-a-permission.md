# How to Grant a Permission

Grant a permission to one file or directory in `oxlint.config.ts`. Use a literal path from the directory that holds `oxlint.config.ts`. Each name in `permissions` lifts one ban for that path only. List in `declaresServices` each service that the file declares. Check reports a listed service that the file does not declare.

```ts
import { lintConfig } from "@sshkeda/check";

export default lintConfig({
  "src/internal/run-tools.ts": { permissions: ["spawnsCommands", "readsConfig"] },
  "src/internal/create-the-module-resolver.ts": { declaresServices: ["ModuleResolvers"] },
});
```

Move the code that needs a grant into its own small file and grant that file. A grant covers the whole file, so Check stops reporting that ban for everything else in it.

- `readsConfig`: Allows Effect `Config`, `process.env` and `process.argv`.
- `spawnsCommands`: Allows Effect `ChildProcess`, `Bun.spawn` and `spawn` from `node:child_process`.
- `opensFileHandles`: Allows `open` from `node:fs/promises` and `constants` from `node:fs`, for file handles such as locks.
- `importsDynamically`: Allows `import()` and `createRequire(…).resolve`.
- `exitsTheProcess`: Allows `process.exit`.
- `usesSqlDatabases`: Allows Effect SQL.
- `writesToTheTerminal`: Allows Effect `Stdio`.
- `usesAbbreviations`: Allows abbreviations in variable, function, type and other declared names.
- `pollsWithADeadline`: Allows `Effect.repeat` and `Effect.retry` with `Schedule.spaced` or `Schedule.exponential`, under a deadline. `Schedule.exponential` may be wrapped in or piped through `Schedule.jittered`.
- `waitsOnTimers`: Allows `Effect.sleep`, `Effect.delay`, `Clock.sleep` and the Stream operations that wait on a timer, such as `Stream.tick`.
- `hasAnUnlistedFileType`: Allows a file type Check doesn't list, such as Markdown outside `docs/`. Markdown in `docs/` and the root `README.md` pass as they are.
- `isAnUnlistedDirectory`: Allows a directory Check doesn't list, such as `.github`. Check doesn't apply its directory-shape rules inside it, but files there still need their own `hasAnUnlistedFileType` grant.
- `patchesADependency`: Allows a patch file from `bun patch`. Grant each patch file by its path.
- `trustsUnverifiedTypes`: Allows trusting a value's type without checking it, through `Schema.declare`.
- `handlesEveryFailure`: Allows catching every error, through `Effect.catch`, `Effect.exit`, a forked fiber, `Effect.runPromise` or `BunRuntime.runMain`.
- `fallsBackToFixedValues`: Allows answering every failure, or a whole error that an installed package declares, such as `PlatformError` from `effect`, with a fixed value that never reads the failure. Errors the project declares itself need no grant.
- `replacesTheConsole`: Allows `Console` from `node:console`, and reading, calling and assigning these members of the global `console` by name: `log`, `warn`, `error`, `info`, `debug`, `dir`, `dirxml`, `table`, `trace`, `assert`, `clear`, `count`, `countReset`, `group`, `groupCollapsed`, `groupEnd`, `time`, `timeEnd` and `timeLog`.
- `sendsRawProcessSignals`: Allows `process.kill`. When the code holds the process handle, call `subprocess.kill()` instead.
- `isGeneratedByATool`: Check's lint, format and layout rules skip this path, so it can't have any other permission. A generated source file must still be in the TypeScript program, and its imports are still checked.
