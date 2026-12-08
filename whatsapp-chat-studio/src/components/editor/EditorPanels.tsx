import type { ChatProject } from "../../domain/models";
import { findParticipant, initialsOf } from "../../domain/selectors";

export function ParticipantsPanel({ project }: { project: ChatProject }) {
  return (
    <section className="panel">
      <h2 className="panel-title">Participants</h2>
      <ul className="list">
        {project.participants.map((p) => (
          <li key={p.id} className="list-item">
            <div className="avatar avatar-xs" aria-hidden="true">{initialsOf(p.name)}</div>
            <div>
              <div className="list-primary">
                {p.name}
                {p.id === project.selfParticipantId && <span className="tag">me</span>}
              </div>
              <div className="list-secondary">{p.statusText ?? "No status"}</div>
            </div>
          </li>
        ))}
      </ul>
      <p className="note">Editing participants arrives in Phase 2.</p>
    </section>
  );
}

export function MessagesPanel({ project }: { project: ChatProject }) {
  return (
    <section className="panel">
      <h2 className="panel-title">Messages ({project.messages.length})</h2>
      <ol className="list">
        {project.messages.map((m, i) => (
          <li key={m.id} className="list-item list-item-col">
            <div className="list-secondary">
              #{i + 1} · {findParticipant(project, m.senderId)?.name ?? "Unknown"} · {m.timestampLabel} · delay {m.delayBeforeMs} ms
            </div>
            <div className="list-primary">{m.text}</div>
          </li>
        ))}
      </ol>
      <p className="note">Adding, editing and reordering arrives in Phase 2.</p>
    </section>
  );
}
