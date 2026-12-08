/** Domain models. Pure types: no React or browser imports. */

export type ReceiptState = "sending" | "sent" | "delivered" | "read";

export type MessageKind = "text" | "image" | "video" | "voice" | "system" | "deleted";

export interface Participant {
  id: string;
  name: string;
  avatarUrl?: string;
  statusText?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  kind: MessageKind;
  text?: string;
  mediaAssetId?: string;
  /** Display label, e.g. "9:41". Shown in the bubble. */
  timestampLabel: string;
  /** Pause before this message starts (used by the Phase 3 timeline). */
  delayBeforeMs: number;
  typingDurationMs?: number;
  /** Only meaningful for outgoing messages. */
  receiptState?: ReceiptState;
  replyToMessageId?: string;
}

export interface VideoSettings {
  width: number;
  height: number;
  fps: 30 | 60;
  playbackRate: number;
  showDeviceFrame: boolean;
  showStatusBar: boolean;
  soundEnabled: boolean;
}

export const CHAT_PROJECT_SCHEMA_VERSION = 1 as const;

export interface ChatProject {
  schemaVersion: typeof CHAT_PROJECT_SCHEMA_VERSION;
  id: string;
  title: string;
  /** The participant who is "me" (outgoing bubbles). */
  selfParticipantId: string;
  participants: Participant[];
  messages: ChatMessage[];
  settings: VideoSettings;
  createdAt: string;
  updatedAt: string;
}
