import type { ChatProject } from "../../domain/models";
import { updateParticipant } from "../../domain/projectOps";
import { initialsOf } from "../../domain/selectors";
import type { ValidationIssue } from "../../domain/validation";

interface Props {
  project: ChatProject;
  issues: ValidationIssue[];
  now: () => string;
  onChange: (project: ChatProject) => void;
}

export function ParticipantEditor({ project, issues, now, onChange }: Props) {
  return (
    <section className="panel">
      <h2 className="panel-title">Participants</h2>
      <div className="stack">
        {project.participants.map((p) => {
          const role = p.id === project.selfParticipantId ? "Me (outgoing)" : "Contact (incoming)";
          const errors = issues.filter((i) => i.scope === "participant" && i.targetId === p.id);
          return (
            <div key={p.id} className="card">
              <div className="card-head">
                <div className="avatar avatar-xs" aria-hidden="true">{initialsOf(p.name)}</div>
                <span className="muted">{role}</span>
              </div>
              <label className="field">
                <span>Name</span>
                <input
                  className="input"
                  value={p.name}
                  maxLength={40}
                  onChange={(e) => onChange(updateParticipant(project, p.id, { name: e.target.value }, now()))}
                />
              </label>
              <label className="field">
                <span>Status</span>
                <input
                  className="input"
                  value={p.statusText ?? ""}
                  maxLength={60}
                  placeholder="e.g. online"
                  onChange={(e) => onChange(updateParticipant(project, p.id, { statusText: e.target.value }, now()))}
                />
              </label>
              {errors.map((e) => (
                <p key={e.text} className="error">{e.text}</p>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
