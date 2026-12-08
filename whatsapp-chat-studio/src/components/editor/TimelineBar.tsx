/** Playback controls are placeholders until the Phase 3 timeline engine exists. They are disabled, not fake. */
export function TimelineBar() {
  const labels = ["Restart", "Previous", "Play", "Next"];
  return (
    <div className="timeline-bar">
      <div className="transport">
        {labels.map((label) => (
          <button key={label} type="button" className="btn" disabled title="Available in Phase 3">
            {label}
          </button>
        ))}
      </div>
      <div className="scrubber" aria-hidden="true"><div className="scrubber-track" /></div>
      <div className="timecode">0:00 / —</div>
    </div>
  );
}
