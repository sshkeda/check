import { Task } from "@sshkeda/task";
import { Effect, FileSystem, Schema } from "effect";

export const runTaskFile = (
  command: string,
  options: {
    readonly cwd: string;
    readonly taskStateDirectory: string;
    readonly env?: Readonly<Record<string, string>>;
    readonly arguments?: readonly string[];
  },
) =>
  Task.exec("sh", ["-c", `${command} "$@" 2>&1`, "task-file", ...(options.arguments ?? [])], {
    cwd: options.cwd,
    env: {
      SSHKEDA_TASK_WORKERS: "1",
      ...options.env,
      SSHKEDA_TASK_STATE_DIRECTORY: options.taskStateDirectory,
    },
  });

const RUN_DIRECTORY_LINE = /^run: (?<directory>\S+\/)$/mu;

const TRACE_FILE_NAME = "trace.jsonl";

export const traceFileOf = (printed: string) =>
  `${RUN_DIRECTORY_LINE.exec(printed)?.groups?.["directory"] ?? ""}${TRACE_FILE_NAME}`;

const SPAN_ATTRIBUTE = Schema.Struct({
  key: Schema.String,
  value: Schema.Struct({
    stringValue: Schema.optionalKey(Schema.String),
    intValue: Schema.optionalKey(Schema.Union([Schema.Int, Schema.String])),
  }),
});

const TRACE_LINE = Schema.fromJsonString(
  Schema.Struct({
    resourceSpans: Schema.optionalKey(
      Schema.Array(
        Schema.Struct({
          scopeSpans: Schema.Array(
            Schema.Struct({
              spans: Schema.Array(
                Schema.Struct({ name: Schema.String, attributes: Schema.Array(SPAN_ATTRIBUTE) }),
              ),
            }),
          ),
        }),
      ),
    ),
  }),
);

const decodeTraceLine = Schema.decodeEffect(TRACE_LINE);

const attributeOf = (
  attributes: readonly (typeof SPAN_ATTRIBUTE.Type)[],
  key: string,
): string | undefined => attributes.find((attribute) => attribute.key === key)?.value.stringValue;

const traceSpansOf = (printed: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const trace = yield* fileSystem.readFileString(traceFileOf(printed));
    const lines = yield* Effect.forEach(
      trace.split("\n").filter((line) => line !== ""),
      (line) => decodeTraceLine(line),
    );
    return lines
      .flatMap(({ resourceSpans = [] }) => resourceSpans)
      .flatMap(({ scopeSpans }) => scopeSpans)
      .flatMap(({ spans }) => spans);
  });

export const taskStatesOf = (printed: string) =>
  traceSpansOf(printed).pipe(
    Effect.map((spans) =>
      spans
        .filter(({ attributes }) => attributeOf(attributes, "sshkeda_task.span.role") === "task")
        .map(({ attributes }) => ({
          task: attributeOf(attributes, "sshkeda_task.task"),
          state: attributeOf(attributes, "sshkeda_task.state"),
        })),
    ),
  );

export const taskStatesOfRun = (printed: string) =>
  RUN_DIRECTORY_LINE.test(printed) ? taskStatesOf(printed) : Effect.succeed([]);

export const taskWorkersOf = (printed: string) =>
  traceSpansOf(printed).pipe(
    Effect.map((spans) => {
      const workers = new Map<string, string | undefined>();
      const startedWorkers: (string | undefined)[] = [];
      const workerLimits: (string | undefined)[] = [];
      for (const { attributes } of spans) {
        const role = attributeOf(attributes, "sshkeda_task.span.role");
        const intAttribute = (key: string) => {
          const value = attributes.find((attribute) => attribute.key === key)?.value.intValue;
          return value === undefined ? undefined : String(value);
        };
        if (role === "body") {
          workers.set(
            attributeOf(attributes, "sshkeda_task.task") ?? "<no task name>",
            intAttribute("sshkeda_task.worker"),
          );
        }
        if (role === "run") {
          startedWorkers.push(intAttribute("sshkeda_task.workers.started"));
          workerLimits.push(intAttribute("sshkeda_task.workers.limit"));
        }
      }
      return { workers, startedWorkers, workerLimits };
    }),
  );

export const checkWorkCountsOf = (printed: string) =>
  traceSpansOf(printed).pipe(
    Effect.map((spans) => {
      const counts = new Map<string, number>();
      for (const { name, attributes } of spans) {
        if (name === "typescript-api-requests") {
          const requests = attributes.find(({ key }) => key === "check.typescript.requests")?.value
            .intValue;
          counts.set(
            "typescriptRequests",
            (counts.get("typescriptRequests") ?? 0) + Number(requests),
          );
        }
        const isProcess =
          name === "start-tool-process" ||
          attributeOf(attributes, "sshkeda_task.span.role") === "process";
        const started = isProcess && attributes.some(({ key }) => key === "process.pid");
        const program = started
          ? (attributeOf(attributes, "process.executable.name") ?? name).replace(/\.exe$/u, "")
          : undefined;
        const work = name === "open-typescript-api-session" ? "typescriptSessions" : program;
        if (work !== undefined) {
          counts.set(work, (counts.get(work) ?? 0) + 1);
        }
      }
      return counts;
    }),
  );
