/** Original, minimal inline SVG icons (no third-party assets). */

export function TickIcon({ state }: { state: "sending" | "sent" | "delivered" | "read" }) {
  const color = state === "read" ? "#53bdeb" : "#8696a0";
  if (state === "sending") {
    return (
      <svg className="tick" width="12" height="12" viewBox="0 0 12 12" aria-label="Sending">
        <circle cx="6" cy="6" r="4.5" fill="none" stroke={color} strokeWidth="1.2" />
        <path d="M6 3.5V6l1.8 1.2" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  const double = state === "delivered" || state === "read";
  return (
    <svg className="tick" width={double ? 16 : 12} height="12" viewBox={double ? "0 0 16 12" : "0 0 12 12"} aria-label={state}>
      <path d="M1 6.2l3 3L10 2.5" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {double && (
        <path d="M5.5 6.2l3 3L15 2.5" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" fill="none" stroke="#e9edef" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VideoIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="6.5" width="13" height="11" rx="2" fill="none" stroke="#e9edef" strokeWidth="1.8" />
      <path d="M15.5 10.5l6-3v9l-6-3z" fill="none" stroke="#e9edef" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.6 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.9 5.9l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7 2 2 0 0 1 6.6 3.5z" fill="none" stroke="#e9edef" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="1.8" fill="#e9edef" />
      <circle cx="12" cy="12" r="1.8" fill="#e9edef" />
      <circle cx="12" cy="19" r="1.8" fill="#e9edef" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="#8696a0" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function SmileIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="#8696a0" strokeWidth="1.6" />
      <path d="M8.5 13.5c.9 1.4 2 2 3.5 2s2.6-.6 3.5-2M9 9.5h.01M15 9.5h.01" fill="none" stroke="#8696a0" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function MicIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="#e9edef" strokeWidth="1.7" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="#e9edef" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
