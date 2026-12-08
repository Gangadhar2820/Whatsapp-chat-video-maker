import { CHAT_PROJECT_SCHEMA_VERSION, type ChatProject } from "./models";

/** A fictional demo conversation. Not a real chat record. */
export const DEMO_PROJECT: ChatProject = {
  schemaVersion: CHAT_PROJECT_SCHEMA_VERSION,
  id: "demo-weekend-plans",
  title: "Weekend plans (fictional demo)",
  selfParticipantId: "alex",
  participants: [
    { id: "alex", name: "Alex" },
    { id: "sam", name: "Sam", statusText: "online" },
  ],
  messages: [
    { id: "m1", senderId: "sam", kind: "text", text: "Are we still on for Saturday?", timestampLabel: "9:41", delayBeforeMs: 800, typingDurationMs: 1200 },
    { id: "m2", senderId: "alex", kind: "text", text: "Yes! Still planning the picnic.", timestampLabel: "9:42", delayBeforeMs: 1000, typingDurationMs: 900, receiptState: "read" },
    { id: "m3", senderId: "sam", kind: "text", text: "Perfect. Should I bring the blanket?", timestampLabel: "9:42", delayBeforeMs: 700, typingDurationMs: 1000 },
    { id: "m4", senderId: "alex", kind: "text", text: "Yes please 🧺", timestampLabel: "9:43", delayBeforeMs: 600, typingDurationMs: 500, receiptState: "delivered" },
    { id: "m5", senderId: "sam", kind: "text", text: "Great, see you at 11 🌤️", timestampLabel: "9:43", delayBeforeMs: 900, typingDurationMs: 800 },
  ],
  settings: {
    width: 1080,
    height: 1920,
    fps: 30,
    playbackRate: 1,
    showDeviceFrame: false,
    showStatusBar: true,
    soundEnabled: false,
  },
  createdAt: "2026-12-08T00:00:00.000Z",
  updatedAt: "2026-12-08T00:00:00.000Z",
};
