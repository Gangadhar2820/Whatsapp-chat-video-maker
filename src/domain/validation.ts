import { DELAY_MAX_MS, TYPING_MAX_MS } from "./projectOps.ts";
import type { ChatProject } from "./models.ts";

export interface ValidationIssue {
  scope: "project" | "participant" | "message";
  /** Participant or message id the issue belongs to, if any. */
  targetId?: string;
  text: string;
}

const MAX_TIMESTAMP_LENGTH = 12;

export function validateProject(project: ChatProject): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const p of project.participants) {
    if (p.name.trim() === "") {
      issues.push({ scope: "participant", targetId: p.id, text: "Name is required." });
    }
  }

  if (project.messages.length === 0) {
    issues.push({ scope: "project", text: "Add at least one message." });
  }

  for (const m of project.messages) {
    if (m.kind === "text" && (m.text ?? "").trim() === "") {
      issues.push({ scope: "message", targetId: m.id, text: "Message text is empty." });
    }
    if (m.timestampLabel.trim() === "" || m.timestampLabel.length > MAX_TIMESTAMP_LENGTH) {
      issues.push({ scope: "message", targetId: m.id, text: `Timestamp must be 1–${MAX_TIMESTAMP_LENGTH} characters.` });
    }
    if (!Number.isInteger(m.delayBeforeMs) || m.delayBeforeMs < 0 || m.delayBeforeMs > DELAY_MAX_MS) {
      issues.push({ scope: "message", targetId: m.id, text: `Delay must be a whole number from 0 to ${DELAY_MAX_MS} ms.` });
    }
    if (m.typingDurationMs !== undefined && (!Number.isInteger(m.typingDurationMs) || m.typingDurationMs < 0 || m.typingDurationMs > TYPING_MAX_MS)) {
      issues.push({ scope: "message", targetId: m.id, text: `Typing time must be a whole number from 0 to ${TYPING_MAX_MS} ms.` });
    }
  }

  return issues;
}
