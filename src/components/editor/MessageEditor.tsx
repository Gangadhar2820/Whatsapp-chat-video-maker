import type { ChatMessage, ChatProject, ReceiptState } from "../../domain/models";
import { addMessage, DELAY_MAX_MS, deleteMessage, moveMessage, TYPING_MAX_MS, updateMessage } from "../../domain/projectOps";
import { findParticipant } from "../../domain/selectors";
import type { ValidationIssue } from "../../domain/validation";

interface Props {
  project: ChatProject;
  issues: ValidationIssue[];
  now: () => string;
  onChange: (project: ChatProject) => void;
}

const RECEIPTS: ReceiptState[] = ["sending", "sent", "delivered", "read"];

/** Parses a number input. Empty or invalid input becomes 0; validation reports out-of-range values. */
function toInt(raw: string): number {
  const n = Math.round(Number(raw));
  return Number.isFinite(n) ? n : 0;
}

export function MessageEditor({ project, issues, now, onChange }: Props) {
  const messages = project.messages;

  const update = (id: string, patch: Partial<Omit<ChatMessage, "id">>) =>
    onChange(updateMessage(project, id, patch, now()));

  return (
    <section className="panel">
      <h2 className="panel-title">Messages ({messages.length})</h2>

      <div className="add-row">
        {project.participants.map((p) => (
          <button key={p.id} type="button" className="btn btn-active" onClick={() => onChange(addMessage(project, p.id, now()))}>
            + Add as {p.name}
          </button>
        ))}
      </div>

      <ol className="stack">
        {messages.map((m, index) => {
          const outgoing = m.senderId === project.selfParticipantId;
          const errors = issues.filter((i) => i.scope === "message" && i.targetId === m.id);
          return (
            <li key={m.id} className="card">
              <div className="card-head">
                <span className="muted">#{index + 1}</span>
                <select
                  className="input input-small"
                  aria-label="Sender"
                  value={m.senderId}
                  onChange={(e) => update(m.id, { senderId: e.target.value })}
                >
                  {project.participants.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <div className="spacer" />
                <button type="button" className="btn btn-active btn-icon" aria-label="Move up" disabled={index === 0}
                  onClick={() => onChange(moveMessage(project, m.id, -1, now()))}>↑</button>
                <button type="button" className="btn btn-active btn-icon" aria-label="Move down" disabled={index === messages.length - 1}
                  onClick={() => onChange(moveMessage(project, m.id, 1, now()))}>↓</button>
                <button type="button" className="btn btn-danger" onClick={() => onChange(deleteMessage(project, m.id, now()))}>Delete</button>
              </div>

              <label className="field">
                <span>Text</span>
                <textarea
                  className="input"
                  rows={2}
                  value={m.text ?? ""}
                  onChange={(e) => update(m.id, { text: e.target.value })}
                />
              </label>

              <div className="field-row">
                <label className="field">
                  <span>Time label</span>
                  <input className="input" maxLength={12} value={m.timestampLabel}
                    onChange={(e) => update(m.id, { timestampLabel: e.target.value })} />
                </label>
                <label className="field">
                  <span>Delay (ms)</span>
                  <input className="input" type="number" min={0} max={DELAY_MAX_MS} value={m.delayBeforeMs}
                    onChange={(e) => update(m.id, { delayBeforeMs: toInt(e.target.value) })} />
                </label>
                <label className="field">
                  <span>Typing (ms)</span>
                  <input className="input" type="number" min={0} max={TYPING_MAX_MS} value={m.typingDurationMs ?? 0}
                    onChange={(e) => update(m.id, { typingDurationMs: toInt(e.target.value) })} />
                </label>
              </div>

              {outgoing && (
                <label className="field">
                  <span>Receipt (from {findParticipant(project, m.senderId)?.name ?? "sender"})</span>
                  <select className="input" value={m.receiptState ?? "sent"}
                    onChange={(e) => update(m.id, { receiptState: e.target.value as ReceiptState })}>
                    {RECEIPTS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </label>
              )}

              {errors.map((e) => (
                <p key={e.text} className="error">{e.text}</p>
              ))}
            </li>
          );
        })}
      </ol>
      {messages.length === 0 && <p className="note">No messages yet. Use “Add” above.</p>}
    </section>
  );
}
