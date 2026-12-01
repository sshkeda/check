import { describePluginRule } from "./describe-check-plugin-rules.ts";
import { PERMISSION_GRANTS } from "./register-permission-grants.ts";

const TIMERS = PERMISSION_GRANTS.waitsOnTimers.name;
const SCHEDULES = PERMISSION_GRANTS.pollsWithADeadline.name;
export const CLOCK_SLEEP_ALLOWED = "allowed";
export const SCHEDULES_ALLOWED_WITH_DEADLINE = "allowedWithDeadline";

const SCHEDULE_MESSAGES = {
  polling: "{{usage}} polls on a timer",
  deadline: "{{usage}} polls without a deadline",
  retrying: "{{usage}} retries on a timer",
  scheduleEvenWhenGranted: "{{usage}} is a timed schedule no file may use",
} as const;

const DATE_TIME_FORMAT = "DateTimeFormat";

const CLOCK_PROPERTIES = [
  { object: "process", property: "hrtime" },
  { object: "process", property: "uptime" },
  { object: "Bun", property: "nanoseconds" },
  { object: "AbortSignal", property: "timeout" },
  { object: "Bun", property: "sleepSync" },
  { object: "Temporal", property: "Now" },
] as const;

const POLLING_OPERATIONS: ReadonlySet<string> = new Set([
  "retry",
  "repeat",
  "retryOrElse",
  "repeatOrElse",
  "schedule",
  "scheduleFrom",
]);
const DEADLINE_OPERATIONS: ReadonlySet<string> = new Set([
  "timeout",
  "timeoutOption",
  "timeoutOrElse",
]);

export const TIMING_RULES = {
  clock: describePluginRule("no-clock-reads-and-sleeps", {
    meta: {
      type: "problem",
      messages: {
        dateCall: "calling the Date constructor is banned",
        currentDate: "new Date() reads the current time",
        clockRead: "{{usage}} reads the current time outside Effect Clock",
        restrictedProperty: "{{usage}} is banned",
        formatsNow: "{{method}}() of Intl.DateTimeFormat without a date formats the current time",
        timedWait: "Atomics.{{method}} with a timeout sleeps",
        neverTimeout: "{{usage}} on Effect.never sleeps",
      },
    },
    properties: CLOCK_PROPERTIES,
    dateTimeFormat: DATE_TIME_FORMAT,
    timedWaits: new Set(["wait", "waitAsync"]),
    grant: {
      name: TIMERS,
      setting: () => ["error", { clockServiceSleeps: CLOCK_SLEEP_ALLOWED }] as const,
    },
  }),
  schedules: describePluginRule("no-schedules", {
    meta: {
      type: "problem",
      messages: SCHEDULE_MESSAGES,
    },
    pollingOperations: POLLING_OPERATIONS,
    deadlineOperations: DEADLINE_OPERATIONS,
    fileKindOverride: { kind: "test", order: 2, setting: "off" },
    grant: {
      name: SCHEDULES,
      setting: () => ["error", { timedSchedules: SCHEDULES_ALLOWED_WITH_DEADLINE }] as const,
    },
  }),
  instantRetries: describePluginRule("no-instant-retries", {
    meta: {
      type: "problem",
      messages: {
        instant: "{{usage}} retries at once, with no wait between attempts",
      },
    },
  }),
  testTimeouts: describePluginRule("no-test-timeouts", {
    meta: {
      type: "problem",
      messages: { ...SCHEDULE_MESSAGES, timeout: "{{usage}} sets a deadline inside a test" },
    },
    enabledByDefault: false,
    fileKindOverride: { kind: "test", order: 3, setting: "error" },
    grant: { name: SCHEDULES, setting: () => "off" as const },
  }),
} as const;
