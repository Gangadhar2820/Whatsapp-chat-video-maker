import { useEffect, useMemo, useState } from "react";
import { type FrameState, stateAt, type Timeline, nextStart, previousStart } from "../domain/timeline";
import {
  advancePlayback,
  INITIAL_PLAYBACK,
  type PlaybackState,
  restart,
  seek,
  togglePlay,
} from "../domain/playbackClock";

export interface PlaybackControls {
  togglePlay: () => void;
  restart: () => void;
  previous: () => void;
  next: () => void;
  seek: (elapsedMs: number) => void;
}

export interface PlaybackView {
  status: PlaybackState["status"];
  elapsedMs: number;
  durationMs: number;
  frame: FrameState;
  controls: PlaybackControls;
}

/**
 * Drives playback with requestAnimationFrame. The clock only stores elapsed time;
 * the visible frame is always recomputed from the timeline, so seeking is exact.
 */
export function usePlayback(timeline: Timeline, rate: number): PlaybackView {
  const durationMs = timeline.durationMs;
  const [clock, setClock] = useState<PlaybackState>(INITIAL_PLAYBACK);

  useEffect(() => {
    if (clock.status !== "playing") return;
    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = now - last;
      last = now;
      setClock((s) => advancePlayback(s, delta, rate, durationMs));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [clock.status, rate, durationMs]);

  // Clamp in case the timeline shrank while paused (e.g. a message was deleted).
  const elapsedMs = Math.min(clock.elapsedMs, durationMs);
  const status: PlaybackState["status"] = clock.status === "playing" && elapsedMs >= durationMs && durationMs > 0 ? "ended" : clock.status;
  const frame = useMemo(() => stateAt(timeline, elapsedMs), [timeline, elapsedMs]);

  const controls: PlaybackControls = {
    togglePlay: () => setClock((s) => togglePlay({ ...s, elapsedMs }, durationMs)),
    restart: () => setClock(restart()),
    previous: () => setClock((s) => seek(s, previousStart(timeline, elapsedMs), durationMs)),
    next: () => setClock((s) => seek(s, nextStart(timeline, elapsedMs), durationMs)),
    seek: (target) => setClock((s) => seek(s, target, durationMs)),
  };

  return { status, elapsedMs, durationMs, frame, controls };
}

