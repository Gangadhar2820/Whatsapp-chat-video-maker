import type { ChatMessage, ReceiptState } from "../../domain/models";
import { TickIcon } from "./icons";

interface MessageBubbleProps {
  message: ChatMessage;
  outgoing: boolean;
}

export function MessageBubble({ message, outgoing }: MessageBubbleProps) {
  const receipt: ReceiptState | undefined = outgoing ? (message.receiptState ?? "sent") : undefined;
  return (
    <div className={`bubble-row ${outgoing ? "bubble-row-out" : "bubble-row-in"}`}>
      <div className={`bubble ${outgoing ? "bubble-out" : "bubble-in"}`}>
        <span className="bubble-text">{message.text}</span>
        <span className="bubble-meta">
          <span className="bubble-time">{message.timestampLabel}</span>
          {receipt && <TickIcon state={receipt} />}
        </span>
      </div>
    </div>
  );
}
