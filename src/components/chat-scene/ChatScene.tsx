import type { ChatMessage, ChatProject } from "../../domain/models";
import { getContact, isOutgoing } from "../../domain/selectors";
import { ChatHeader } from "./ChatHeader";
import { Composer } from "./Composer";
import { MessageBubble } from "./MessageBubble";

interface ChatSceneProps {
  project: ChatProject;
  /** Messages to show. Phase 3 will pass the timeline's visible messages here. */
  messages: ChatMessage[];
}

/** The 9:16 chat composition used by both the preview and (later) the export. */
export function ChatScene({ project, messages }: ChatSceneProps) {
  return (
    <div className="chat-scene">
      <ChatHeader contact={getContact(project)} />
      <div className="chat-body">
        <div className="chat-messages">
          <div className="day-separator"><span>Today</span></div>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} outgoing={isOutgoing(project, message)} />
          ))}
        </div>
      </div>
      <Composer />
    </div>
  );
}
