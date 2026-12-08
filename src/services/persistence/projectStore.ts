import { DEMO_PROJECT } from "../../domain/demoProject";
import { CHAT_PROJECT_SCHEMA_VERSION, type ChatProject } from "../../domain/models";

const PROJECTS_KEY = "whatsapp-chat-studio.projects.v1";
const ACTIVE_KEY = "whatsapp-chat-studio.active-project.v1";

function migrateProject(value: unknown): ChatProject | null {
  if (!value || typeof value !== "object") return null;
  const project = value as Partial<ChatProject>;
  if (!Array.isArray(project.participants) || !Array.isArray(project.messages) || !project.settings) return null;
  return {
    schemaVersion: CHAT_PROJECT_SCHEMA_VERSION,
    id: typeof project.id === "string" ? project.id : crypto.randomUUID(),
    title: typeof project.title === "string" ? project.title : "Untitled fictional chat",
    selfParticipantId: typeof project.selfParticipantId === "string" ? project.selfParticipantId : project.participants[0]?.id ?? "self",
    participants: project.participants,
    messages: project.messages,
    settings: project.settings,
    createdAt: typeof project.createdAt === "string" ? project.createdAt : new Date().toISOString(),
    updatedAt: typeof project.updatedAt === "string" ? project.updatedAt : new Date().toISOString(),
  };
}

export function loadProjects(): { projects: ChatProject[]; activeId: string | null } {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const projects = parsed.map(migrateProject).filter((project): project is ChatProject => project !== null);
        if (projects.length > 0) {
          const activeId = localStorage.getItem(ACTIVE_KEY);
          return { projects, activeId: projects.some((project) => project.id === activeId) ? activeId : projects[0]!.id };
        }
      }
    }
  } catch {
    // A blocked or corrupted localStorage should not prevent the editor from opening.
  }
  return { projects: [DEMO_PROJECT], activeId: DEMO_PROJECT.id };
}

export function saveProjects(projects: ChatProject[], activeId: string): void {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    localStorage.setItem(ACTIVE_KEY, activeId);
  } catch {
    // Persistence is a convenience; editor state remains usable in-memory.
  }
}
