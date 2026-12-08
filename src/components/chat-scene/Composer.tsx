import { MicIcon, PlusIcon, SmileIcon } from "./icons";

/** Visual composer only. Input is not interactive in the preview. */
export function Composer() {
  return (
    <footer className="composer" aria-hidden="true">
      <div className="composer-pill">
        <PlusIcon />
        <div className="composer-field">
          <span className="composer-placeholder">Message</span>
        </div>
        <SmileIcon />
      </div>
      <div className="composer-mic">
        <MicIcon />
      </div>
    </footer>
  );
}
