import { formatTimecode } from "../../domain/timeline";
import type { PlaybackView } from "../../hooks/usePlayback";

export function TimelineBar({ playback }: { playback: PlaybackView }) {
  const { status, elapsedMs, durationMs, controls } = playback;
  const hasContent = durationMs > 0;
  const playLabel = status === "playing" ? "Pause" : status === "ended" ? "Replay" : "Play";
  const onPlayPause = () => (status === "ended" ? controls.restart() : controls.togglePlay());

  return (
    <div className="timeline-bar">
      <div className="transport">
        <button type="button" className="btn btn-active" onClick={controls.restart} disabled={!hasContent}>Restart</button>
        <button type="button" className="btn btn-active" onClick={controls.previous} disabled={!hasContent}>Previous</button>
        <button type="button" className="btn btn-primary" onClick={onPlayPause} disabled={!hasContent}>{playLabel}</button>
        <button type="button" className="btn btn-active" onClick={controls.next} disabled={!hasContent}>Next</button>
      </div>
      <input
        className="scrubber"
        type="range"
        aria-label="Playback position"
        min={0}
        max={Math.max(durationMs, 1)}
        step={10}
        value={elapsedMs}
        disabled={!hasContent}
        onChange={(e) => controls.seek(Number(e.target.value))}
      />
      <div className="timecode">{formatTimecode(elapsedMs)} / {formatTimecode(durationMs)}</div>
    </div>
  );
}
