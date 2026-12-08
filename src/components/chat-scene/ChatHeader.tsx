import type { Participant } from "../../domain/models";
import { initialsOf } from "../../domain/selectors";
import { BackIcon, MoreIcon, PhoneIcon, VideoIcon } from "./icons";

interface ChatHeaderProps {
  contact: Participant | undefined;
  typing: boolean;
}

export function ChatHeader({ contact, typing }: ChatHeaderProps) {
  const name = contact?.name ?? "Contact";
  const subtitle = typing ? "typing…" : (contact?.statusText ?? "");
  return (
    <header className="chat-header">
      <BackIcon />
      <div className="avatar avatar-sm" aria-hidden="true">{initialsOf(name)}</div>
      <div className="chat-header-text">
        <div className="chat-header-name">{name}</div>
        <div className="chat-header-status">{subtitle}</div>
      </div>
      <VideoIcon />
      <PhoneIcon />
      <MoreIcon />
    </header>
  );
}
