import type { ChatMessage, ChatProject, Participant } from "./models";

export function findParticipant(project: ChatProject, id: string): Participant | undefined {
  return project.participants.find((p) => p.id === id);
}

/** The conversation partner shown in the chat header (first non-self participant). */
export function getContact(project: ChatProject): Participant | undefined {
  return project.participants.find((p) => p.id !== project.selfParticipantId);
}

export function isOutgoing(project: ChatProject, message: ChatMessage): boolean {
  return message.senderId === project.selfParticipantId;
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
