import type { ChatProject } from "../../domain/models";
import { getContact } from "../../domain/selectors";
import type { FrameState } from "../../domain/timeline";
import { ChatHeader } from "./ChatHeader";
import { Composer } from "./Composer";
import { MessageBubble, TypingBubble } from "./MessageBubble";

interface ChatSceneProps {
  project: ChatProject;
  /** The derived frame from the timeline. The scene renders it and holds no timing state. */
  frame: FrameState;
}

/**
 * The 9:16 chat composition. Used by the preview now and by the video renderer later.
 * The message list is bottom-anchored, so the newest message stays visible (auto-scroll).
 */
export function ChatScene({ project, frame }: ChatSceneProps) {
  return (
    <div className="chat-scene">
      <ChatHeader contact={getContact(project)} typing={frame.typing !== null} />
      <div className="chat-body">
        <div className="chat-messages">
          <div className="day-separator"><span>Today</span></div>
          {frame.visibleMessages.map((message) => (
            <MessageBubble key={message.messageId} message={message} />
          ))}
          {frame.typing && <TypingBubble />}
        </div>
      </div>
      <Composer />
    </div>
  );
}
