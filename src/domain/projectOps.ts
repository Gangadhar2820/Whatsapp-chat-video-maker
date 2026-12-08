/** Pure, immutable edit operations on a ChatProject. No React or DOM imports. */
import type { ChatMessage, ChatProject, Participant, ReceiptState } from "./models";

export const DELAY_MAX_MS = 60_000;
export const TYPING_MAX_MS = 30_000;
export const DEFAULT_DELAY_MS = 1000;
export const DEFAULT_TYPING_MS = 1000;

export type ParticipantPatch = Partial<Pick<Participant, "name" | "statusText">>;
export type MessagePatch = Partial<Omit<ChatMessage, "id">>;

export function createId(prefix: string): string {
  return `${prefix}-${globalThis.crypto.randomUUID().slice(0, 8)}`;
}

function touch(project: ChatProject, now: string): ChatProject {
  return { ...project, updatedAt: now };
}

/** Outgoing messages carry a receipt state; incoming messages never do. */
function withReceipt(message: ChatMessage, outgoing: boolean, receipt?: ReceiptState): ChatMessage {
  if (!outgoing) {
    const { receiptState: _ignored, ...rest } = message;
    return rest;
  }
  return { ...message, receiptState: receipt ?? message.receiptState ?? "sent" };
}

export function updateParticipant(
  project: ChatProject,
  participantId: string,
  patch: ParticipantPatch,
  now: string,
): ChatProject {
  return touch(
    {
      ...project,
      participants: project.participants.map((p) => (p.id === participantId ? { ...p, ...patch } : p)),
    },
    now,
  );
}

/** The participant who should send the next message: the other side of the last message. */
export function nextSenderId(project: ChatProject): string {
  const last = project.messages.at(-1);
  if (!last) return project.selfParticipantId;
  const other = project.participants.find((p) => p.id !== last.senderId);
  return other?.id ?? last.senderId;
}

export function addMessage(project: ChatProject, senderId: string, now: string): ChatProject {
  const last = project.messages.at(-1);
  const message: ChatMessage = {
    id: createId("m"),
    senderId,
    kind: "text",
    text: "",
    timestampLabel: last?.timestampLabel ?? "9:00",
    delayBeforeMs: DEFAULT_DELAY_MS,
    typingDurationMs: DEFAULT_TYPING_MS,
  };
  const outgoing = senderId === project.selfParticipantId;
  return touch({ ...project, messages: [...project.messages, withReceipt(message, outgoing)] }, now);
}

export function updateMessage(project: ChatProject, messageId: string, patch: MessagePatch, now: string): ChatProject {
  const messages = project.messages.map((m) => {
    if (m.id !== messageId) return m;
    const merged: ChatMessage = { ...m, ...patch, id: m.id };
    const outgoing = merged.senderId === project.selfParticipantId;
    return withReceipt(merged, outgoing, merged.receiptState);
  });
  return touch({ ...project, messages }, now);
}

export function deleteMessage(project: ChatProject, messageId: string, now: string): ChatProject {
  return touch({ ...project, messages: project.messages.filter((m) => m.id !== messageId) }, now);
}

/** Moves a message one step up (-1) or down (+1). Out-of-range moves are no-ops. */
export function moveMessage(project: ChatProject, messageId: string, step: -1 | 1, now: string): ChatProject {
  const from = project.messages.findIndex((m) => m.id === messageId);
  const to = from + step;
  if (from < 0 || to < 0 || to >= project.messages.length) return project;
  const messages = [...project.messages];
  const [moved] = messages.splice(from, 1);
  if (!moved) return project;
  messages.splice(to, 0, moved);
  return touch({ ...project, messages }, now);
}

export function createProject(now: string): ChatProject {
  const id = createId("project");
  return {
    schemaVersion: 1,
    id,
    title: "Untitled fictional chat",
    selfParticipantId: "self",
    participants: [
      { id: "self", name: "Me", statusText: "online" },
      { id: "contact", name: "New contact", statusText: "online" },
    ],
    messages: [],
    settings: {
      width: 1080,
      height: 1920,
      fps: 30,
      playbackRate: 1,
      showDeviceFrame: false,
      showStatusBar: true,
      soundEnabled: false,
    },
    createdAt: now,
    updatedAt: now,
  };
}
