/**
 * Deterministic conversation timeline.
 *
 * Everything the preview (and later the exporter) shows is a pure function of
 * (project, elapsedMs). There are no timers here: seeking to any time yields the
 * same state regardless of the path taken to get there.
 */
import type { ChatProject, ReceiptState } from "./models.ts";

export const RECEIPT_STEP_MS = 600;
export const END_HOLD_MS = 1500;
/** Within this window after a message starts, "previous" jumps to the message before it. */
export const PREVIOUS_SNAP_MS = 250;

const RECEIPT_ORDER: readonly ReceiptState[] = ["sending", "sent", "delivered", "read"];

export interface ReceiptStep {
  atMs: number;
  state: ReceiptState;
}

export interface MessageSchedule {
  messageId: string;
  senderId: string;
  outgoing: boolean;
  text: string;
  timestampLabel: string;
  /** Where this message's sequence begins (typing start, or appearance if there is no typing). */
  startMs: number;
  /** Null when the message has no typing phase. */
  typingStartMs: number | null;
  typingEndMs: number | null;
  appearAtMs: number;
  receiptSteps: ReceiptStep[];
}

export interface Timeline {
  schedules: MessageSchedule[];
  durationMs: number;
}

export interface VisibleMessage {
  messageId: string;
  senderId: string;
  outgoing: boolean;
  text: string;
  timestampLabel: string;
  receipt?: ReceiptState;
}

export interface FrameState {
  elapsedMs: number;
  visibleMessages: VisibleMessage[];
  /** Set while an incoming message is being typed. Outgoing typing is not shown. */
  typing: { senderId: string } | null;
}

/** Empty or non-text messages are skipped; validation reports the empty ones. */
function isPlayable(text: string | undefined, kind: string): boolean {
  return kind === "text" && (text ?? "").trim() !== "";
}

export function buildTimeline(project: ChatProject): Timeline {
  const schedules: MessageSchedule[] = [];
  let cursor = 0;

  for (const m of project.messages) {
    if (!isPlayable(m.text, m.kind)) continue;

    const outgoing = m.senderId === project.selfParticipantId;
    const startMs = cursor + m.delayBeforeMs;
    const typing = m.typingDurationMs ?? 0;
    const typingStartMs = typing > 0 ? startMs : null;
    const typingEndMs = typing > 0 ? startMs + typing : null;
    const appearAtMs = typingEndMs ?? startMs;

    const target = m.receiptState ?? "sent";
    const reached = Math.max(0, RECEIPT_ORDER.indexOf(target));
    const receiptSteps: ReceiptStep[] = outgoing
      ? RECEIPT_ORDER.slice(0, reached + 1).map((state, k) => ({ atMs: appearAtMs + k * RECEIPT_STEP_MS, state }))
      : [];

    schedules.push({
      messageId: m.id,
      senderId: m.senderId,
      outgoing,
      text: m.text ?? "",
      timestampLabel: m.timestampLabel,
      startMs,
      typingStartMs,
      typingEndMs,
      appearAtMs,
      receiptSteps,
    });
    cursor = appearAtMs;
  }

  if (schedules.length === 0) return { schedules, durationMs: 0 };

  const lastReceipt = Math.max(...schedules.map((s) => s.receiptSteps.at(-1)?.atMs ?? 0));
  return { schedules, durationMs: Math.max(cursor, lastReceipt) + END_HOLD_MS };
}

function receiptAt(schedule: MessageSchedule, elapsedMs: number): ReceiptState | undefined {
  return schedule.receiptSteps.filter((step) => step.atMs <= elapsedMs).at(-1)?.state;
}

export function stateAt(timeline: Timeline, elapsedMs: number): FrameState {
  const visibleMessages: VisibleMessage[] = [];
  let typing: FrameState["typing"] = null;

  for (const s of timeline.schedules) {
    if (s.appearAtMs <= elapsedMs) {
      visibleMessages.push({
        messageId: s.messageId,
        senderId: s.senderId,
        outgoing: s.outgoing,
        text: s.text,
        timestampLabel: s.timestampLabel,
        receipt: s.outgoing ? receiptAt(s, elapsedMs) : undefined,
      });
    } else if (
      !s.outgoing &&
      s.typingStartMs !== null &&
      s.typingEndMs !== null &&
      elapsedMs >= s.typingStartMs
    ) {
      typing = { senderId: s.senderId };
    }
  }

  return { elapsedMs, visibleMessages, typing };
}

/** Start times used by previous/next navigation, in ascending order. */
export function messageStartTimes(timeline: Timeline): number[] {
  return timeline.schedules.map((s) => s.startMs);
}

export function previousStart(timeline: Timeline, elapsedMs: number): number {
  let target = 0;
  for (const start of messageStartTimes(timeline)) {
    if (start < elapsedMs - PREVIOUS_SNAP_MS) target = start;
  }
  return target;
}

export function nextStart(timeline: Timeline, elapsedMs: number): number {
  return messageStartTimes(timeline).find((start) => start > elapsedMs) ?? timeline.durationMs;
}

/** e.g. 3250 → "0:03.2". */
export function formatTimecode(ms: number): string {
  const safe = Math.max(0, ms);
  const totalTenths = Math.floor(safe / 100);
  const seconds = Math.floor(totalTenths / 10);
  const tenths = totalTenths % 10;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}.${tenths}`;
}
