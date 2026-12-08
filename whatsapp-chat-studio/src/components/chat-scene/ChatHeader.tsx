import type { Participant } from "../../domain/models";
import { initialsOf } from "../../domain/selectors";
import { BackIcon, MoreIcon, PhoneIcon, VideoIcon } from "./icons";

export function ChatHeader({ contact }: { contact: Participant | undefined }) {
  const name = contact?.name ?? "Contact";
  return (
    <header className="chat-header">
      <BackIcon />
      <div className="avatar avatar-sm" aria-hidden="true">{initialsOf(name)}</div>
      <div className="chat-header-text">
        <div className="chat-header-name">{name}</div>
        <div className="chat-header-status">{contact?.statusText ?? ""}</div>
      </div>
      <VideoIcon />
      <PhoneIcon />
      <MoreIcon />
    </header>
  );
}
