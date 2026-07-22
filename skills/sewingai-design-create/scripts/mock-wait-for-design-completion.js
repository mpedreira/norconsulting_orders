#!/usr/bin/env node

const args = process.argv.slice(2);

function readArg(name, fallback) {
  const prefix = `--${name}=`;
  const match = args.find((arg) => arg.startsWith(prefix));
  if (!match) {
    return fallback;
  }
  return match.slice(prefix.length);
}

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function fail(message) {
  process.stdout.write(
    `${JSON.stringify({ status: "invalid-request", message }, null, 2)}\n`
  );
  process.exit(1);
}

function waitForMs(durationMs) {
  if (durationMs <= 0) {
    return;
  }

  const shared = new SharedArrayBuffer(4);
  const signal = new Int32Array(shared);
  Atomics.wait(signal, 0, 0, durationMs);
}

function evaluateStatus(nowMs) {
  const elapsedMs = Math.max(0, nowMs - startedAtMs);
  const nextRecommendedCheckAtMs = startedAtMs + initialDelayMs;

  let status = "waiting-initial-delay";
  let done = false;
  let shouldPollDesign = false;
  let reason = "Initial quiet window has not elapsed yet.";

  if (elapsedMs >= timeoutMs) {
    status = "timed-out";
    done = true;
    reason = "Mock wait exceeded timeout before completion.";
  } else if (elapsedMs >= completeAfterMs) {
    status = "completed";
    done = true;
    shouldPollDesign = true;
    reason = "Mock completion threshold elapsed; caller may fetch screens now.";
  } else if (elapsedMs >= initialDelayMs) {
    status = "poll-ready";
    shouldPollDesign = true;
    reason = "Initial quiet window elapsed; caller may perform one design status check.";
  }

  return {
    status,
    done,
    shouldPollDesign,
    reason,
    elapsedMs,
    nextRecommendedCheckAtMs,
  };
}

const designId = readArg("design-id", "").trim();
const startedAt = readArg("started-at", "").trim();
const initialDelayMs = toInt(readArg("initial-delay-ms", "30000"), 30000);
const pollIntervalMs = toInt(readArg("poll-interval-ms", "15000"), 15000);
const timeoutMs = toInt(readArg("timeout-ms", "180000"), 180000);
const completeAfterMs = toInt(readArg("complete-after-ms", "45000"), 45000);

if (!designId) {
  fail("Missing required argument: --design-id=<uuid>");
}

if (!startedAt) {
  fail("Missing required argument: --started-at=<iso-date-or-epoch-ms>");
}

let startedAtMs;
if (/^\d+$/.test(startedAt)) {
  startedAtMs = Number.parseInt(startedAt, 10);
} else {
  startedAtMs = Date.parse(startedAt);
}

if (!Number.isFinite(startedAtMs)) {
  fail("Invalid --started-at value. Use ISO-8601 or epoch milliseconds.");
}

let nowMs = Date.now();
const initialDelayAtMs = startedAtMs + initialDelayMs;
const timeoutAtMs = startedAtMs + timeoutMs;
const completionAtMs = startedAtMs + completeAfterMs;

if (nowMs < initialDelayAtMs && nowMs < completionAtMs && nowMs < timeoutAtMs) {
  const wakeAtMs = Math.min(initialDelayAtMs, completionAtMs, timeoutAtMs);
  waitForMs(wakeAtMs - nowMs);
}

nowMs = Date.now();
const evaluation = evaluateStatus(nowMs);

const response = {
  status: evaluation.status,
  designId,
  startedAt,
  startedAtMs,
  now: new Date(nowMs).toISOString(),
  nowMs,
  elapsedMs: evaluation.elapsedMs,
  initialDelayMs,
  pollIntervalMs,
  timeoutMs,
  completeAfterMs,
  shouldPollDesign: evaluation.shouldPollDesign,
  done: evaluation.done,
  nextRecommendedCheckAt: new Date(
    evaluation.nextRecommendedCheckAtMs
  ).toISOString(),
  nextRecommendedPollAt:
    evaluation.status === "poll-ready"
      ? new Date(nowMs + pollIntervalMs).toISOString()
      : new Date(evaluation.nextRecommendedCheckAtMs).toISOString(),
  reason: evaluation.reason,
};

process.stdout.write(`${JSON.stringify(response, null, 2)}\n`);
