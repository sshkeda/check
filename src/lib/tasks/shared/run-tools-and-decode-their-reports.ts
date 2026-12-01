import { open } from "node:fs/promises";

import type { Array as Arrays, Schema } from "effect";
import { Effect, FileSystem } from "effect";

import { exitCodeAfterStoppingDescendants, spawnedTool } from "./manage-tool-processes.ts";
import {
  ToolExited,
  ToolReportUndecodable,
  ToolStoppedBySignal,
} from "./project-config-and-tool-errors.ts";

const LINE_BREAK = "\n";

const KIBIBYTES_PER_RUN_A_QUARTER_OF_THE_MACOS_ARGUMENT_MAX = 256;
const BYTES_PER_KIBIBYTE = 1024;
const ARGUMENT_BYTES_PER_RUN_A_QUARTER_OF_THE_MACOS_ARGUMENT_MAX =
  KIBIBYTES_PER_RUN_A_QUARTER_OF_THE_MACOS_ARGUMENT_MAX * BYTES_PER_KIBIBYTE;

export const linesOf = (text: string) => text.split(LINE_BREAK).filter((line) => line !== "");

const bytesOnTheCommandLine = (toolArgument: string) => Buffer.byteLength(toolArgument) + 1;

export const argumentsInRunsOfBoundedSize = (toolArguments: readonly string[]) => {
  const runs: { readonly toolArguments: string[]; bytes: number }[] = [];
  for (const toolArgument of toolArguments) {
    const bytes = bytesOnTheCommandLine(toolArgument);
    const lastRun = runs.at(-1);
    const fitsTheLastRun =
      lastRun !== undefined &&
      lastRun.bytes + bytes <= ARGUMENT_BYTES_PER_RUN_A_QUARTER_OF_THE_MACOS_ARGUMENT_MAX;
    if (fitsTheLastRun) {
      lastRun.toolArguments.push(toolArgument);
      lastRun.bytes += bytes;
    } else {
      runs.push({ toolArguments: [toolArgument], bytes });
    }
  }
  return runs.map((run) => run.toolArguments);
};

export const mergedExit = (exits: Arrays.NonEmptyReadonlyArray<ToolExited>) => {
  const [firstExit] = exits;
  const highestCode = Math.max(...exits.map(({ code }) => code));
  const exitWithTheHighestCode = exits.find(({ code }) => code === highestCode) ?? firstExit;
  return new ToolExited({
    program: firstExit.program,
    command: exitWithTheHighestCode.command,
    code: exitWithTheHighestCode.code,
    standardOutput: exits.map(({ standardOutput }) => standardOutput).join(LINE_BREAK),
    standardError: [...new Set(exits.map(({ standardError }) => standardError))]
      .filter((standardError) => standardError !== "")
      .join(LINE_BREAK),
  });
};

const openedStandardOutputFile = (file: string) =>
  Effect.acquireRelease(
    Effect.promise(() => open(file, "w")),
    (handle) => Effect.promise(() => handle.close()),
  );

export const runToolForItsOutputBytes = (
  program: string,
  binary: string,
  toolArguments: readonly string[],
  launch: {
    readonly workingDirectory?: string;
    readonly environment?: Record<string, string>;
    readonly standardInput?: Uint8Array;
  } = {},
) =>
  Effect.scoped(
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const standardOutputFile = yield* fileSystem.makeTempFileScoped();
      const handle = yield* openedStandardOutputFile(standardOutputFile);
      const command = [binary, ...toolArguments].join(" ");
      const tool = program === "bun" ? [program, toolArguments[0]].join(" ") : program;
      const child = yield* spawnedTool(
        tool,
        command,
        binary,
        toolArguments,
        handle.fd,
        launch.workingDirectory,
        launch.environment,
        launch.standardInput,
      );
      const [standardError, code] = yield* Effect.all(
        [
          Effect.promise(() => new Response(child.stderr).text()),
          exitCodeAfterStoppingDescendants(child),
        ],
        { concurrency: "unbounded" },
      );
      const standardOutput = Buffer.from(yield* fileSystem.readFile(standardOutputFile));
      if (child.signalCode !== null) {
        return yield* new ToolStoppedBySignal({
          program,
          command,
          signal: `${child.signalCode}`,
          standardOutput: standardOutput.toString("utf8"),
          standardError: standardError.trim(),
        });
      }
      return { command, code, standardOutput, standardError };
    }),
  );

export const runTool = (
  program: string,
  binary: string,
  toolArguments: readonly string[],
  workingDirectory?: string,
  environment?: Record<string, string>,
) =>
  Effect.gen(function* () {
    const ran = yield* runToolForItsOutputBytes(program, binary, toolArguments, {
      ...(workingDirectory === undefined ? {} : { workingDirectory }),
      ...(environment === undefined ? {} : { environment }),
    });
    const standardOutput = ran.standardOutput.toString("utf8");
    if (ran.code !== 0) {
      return yield* new ToolExited({
        program,
        command: ran.command,
        code: ran.code,
        standardOutput,
        standardError: ran.standardError.trim(),
      });
    }
    return { standardOutput, standardError: ran.standardError };
  });

export const decodedReport = <Report, Requirements>(
  program: string,
  decode: (standardOutput: string) => Effect.Effect<Report, Schema.SchemaError, Requirements>,
  standardOutput: string,
) =>
  decode(standardOutput).pipe(
    Effect.mapError(
      (error) =>
        new ToolReportUndecodable({ program, reason: error.message, report: standardOutput }),
    ),
  );
