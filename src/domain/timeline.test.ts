import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_PROJECT } from "./demoProject.ts";
import { buildTimeline, END_HOLD_MS, formatTimecode, nextStart, previousStart, RECEIPT_STEP_MS, stateAt } from "./timeline.ts";
import { addMessage, updateMessage } from "./projectOps.ts";
import type { ChatProject } from "./models.ts";

const NOW = "2026-12-08T10:00:00.000Z";
const timeline = buildTimeline(DEMO_PROJECT);

test("messages are scheduled sequentially using delay and typing time", () => {
  // m1: start 800, typing 800..2000, appears 2000
  const [m1, m2] = timeline.schedules;
  assert.equal(m1?.typingStartMs, 800);
  assert.equal(m1?.typingEndMs, 2000);
  assert.equal(m1?.appearAtMs, 2000);
  // m2: cursor 2000 + delay 1000 = start 3000, typing 900 → appears 3900
  assert.equal(m2?.startMs, 3000);
  assert.equal(m2?.appearAtMs, 3900);
});

test("nothing is visible before the first message appears", () => {
  const frame = stateAt(timeline, 1000);
  assert.equal(frame.visibleMessages.length, 0);
  assert.deepEqual(frame.typing, { senderId: "sam" });
});

test("the typing indicator is hidden while the user is typing", () => {
  assert.equal(stateAt(timeline, 2500).typing, null, "m2 is typed by Alex (outgoing): no indicator");
  assert.equal(stateAt(timeline, 3100).typing, null);
});

test("messages appear once their typing phase ends", () => {
  const frame = stateAt(timeline, 2000);
  assert.deepEqual(frame.visibleMessages.map((m) => m.messageId), ["m1"]);
});

test("receipts progress sending → sent → delivered → read over time", () => {
  const m2 = timeline.schedules[1]!; // outgoing, target "read"
  const t = m2.appearAtMs;
  assert.equal(stateAt(timeline, t).visibleMessages[1]?.receipt, "sending");
  assert.equal(stateAt(timeline, t + RECEIPT_STEP_MS).visibleMessages[1]?.receipt, "sent");
  assert.equal(stateAt(timeline, t + 2 * RECEIPT_STEP_MS).visibleMessages[1]?.receipt, "delivered");
  assert.equal(stateAt(timeline, t + 3 * RECEIPT_STEP_MS).visibleMessages[1]?.receipt, "read");
});

test("incoming messages never carry a receipt", () => {
  const frame = stateAt(timeline, timeline.durationMs);
  for (const m of frame.visibleMessages) {
    if (!m.outgoing) assert.equal(m.receipt, undefined);
  }
});

test("seeking backwards and forwards gives identical states (determinism)", () => {
  const times = Array.from({ length: 60 }, (_, i) => Math.round((i * timeline.durationMs) / 59));
  const forward = times.map((t) => JSON.stringify(stateAt(timeline, t)));
  const backward = [...times].reverse().map((t) => JSON.stringify(stateAt(timeline, t))).reverse();
  assert.deepEqual(forward, backward);
});

test("no message is ever duplicated in a frame", () => {
  for (let t = 0; t <= timeline.durationMs; t += 137) {
    const ids = stateAt(timeline, t).visibleMessages.map((m) => m.messageId);
    assert.equal(new Set(ids).size, ids.length, `duplicate at ${t}ms`);
  }
});

test("duration covers the last appearance, the last receipt, plus the end hold", () => {
  // Last message (incoming) appears at 8400ms; last receipt is m4's "read" at 7900ms.
  const lastAppear = timeline.schedules.at(-1)!.appearAtMs;
  const lastReceipt = Math.max(...timeline.schedules.map((s) => s.receiptSteps.at(-1)?.atMs ?? 0));
  assert.equal(lastAppear, 8400);
  assert.equal(lastReceipt, 7900);
  assert.equal(timeline.durationMs, Math.max(lastAppear, lastReceipt) + END_HOLD_MS);
  assert.equal(timeline.durationMs, 9900);
});

test("empty messages are skipped in the timeline", () => {
  const broken = updateMessage(DEMO_PROJECT, "m3", { text: "" }, NOW);
  const t = buildTimeline(broken);
  assert.equal(t.schedules.length, timeline.schedules.length - 1);
  assert.ok(!t.schedules.some((s) => s.messageId === "m3"));
});

test("an empty project has zero duration and no visible messages", () => {
  const empty: ChatProject = { ...DEMO_PROJECT, messages: [] };
  const t = buildTimeline(empty);
  assert.equal(t.durationMs, 0);
  assert.equal(stateAt(t, 0).visibleMessages.length, 0);
});

test("adding an empty message does not change the timeline until it has text", () => {
  const empty = addMessage(DEMO_PROJECT, "sam", NOW);
  assert.equal(buildTimeline(empty).schedules.length, timeline.schedules.length);
  const filled = updateMessage(empty, empty.messages.at(-1)!.id, { text: "Hello" }, NOW);
  const t = buildTimeline(filled);
  assert.equal(t.schedules.length, timeline.schedules.length + 1);
  assert.ok(t.durationMs > timeline.durationMs);
});

test("previous/next navigate between message starts", () => {
  const starts = timeline.schedules.map((s) => s.startMs);
  assert.equal(nextStart(timeline, 0), starts[0]);
  assert.equal(nextStart(timeline, starts[1]! - 1), starts[1]);
  assert.equal(nextStart(timeline, starts.at(-1)!), timeline.durationMs);
  // Just after a start, "previous" goes to the message before it.
  assert.equal(previousStart(timeline, starts[2]! + 10), starts[1]);
  // Well inside a message, "previous" still returns to the previous one's start if it is far away.
  assert.equal(previousStart(timeline, starts[1]!), starts[0]);
  assert.equal(previousStart(timeline, 0), 0);
});

test("formatTimecode renders m:ss.t", () => {
  assert.equal(formatTimecode(0), "0:00.0");
  assert.equal(formatTimecode(3250), "0:03.2");
  assert.equal(formatTimecode(65_900), "1:05.9");
});
