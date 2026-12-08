import type { ReceiptState } from "../../domain/models";
import type { VisibleMessage } from "../../domain/timeline";
import { TickIcon } from "./icons";

export function MessageBubble({ message }: { message: VisibleMessage }) {
  const outgoing = message.outgoing;
  return (
    <div className={`bubble-row ${outgoing ? "bubble-row-out" : "bubble-row-in"}`}>
      <div className={`bubble ${outgoing ? "bubble-out" : "bubble-in"}`}>
        <span className="bubble-text">{message.text}</span>
        <span className="bubble-meta">
          <span className="bubble-time">{message.timestampLabel}</span>
          {outgoing && message.receipt && <TickIcon state={message.receipt as ReceiptState} />}
        </span>
      </div>
    </div>
  );
}

/** Shown while an incoming message is being typed. */
export function TypingBubble() {
  return (
    <div className="bubble-row bubble-row-in" aria-label="typing">
      <div className="bubble bubble-in typing">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    </div>
  );
}
