/** Playback state machine. Only elapsed time is stored; the frame is derived from it. */

export type PlaybackStatus = "paused" | "playing" | "ended";

export interface PlaybackState {
  status: PlaybackStatus;
  elapsedMs: number;
}

export const INITIAL_PLAYBACK: PlaybackState = { status: "paused", elapsedMs: 0 };

function clampTime(ms: number, durationMs: number): number {
  return Math.min(Math.max(0, ms), Math.max(0, durationMs));
}

/** Advances playback by a real-time delta, scaled by the playback rate. */
export function advancePlayback(state: PlaybackState, deltaMs: number, rate: number, durationMs: number): PlaybackState {
  if (state.status !== "playing") return state;
  const next = state.elapsedMs + Math.max(0, deltaMs) * rate;
  if (next >= durationMs) return { status: "ended", elapsedMs: durationMs };
  return { status: "playing", elapsedMs: next };
}

export function play(state: PlaybackState, durationMs: number): PlaybackState {
  if (state.status === "ended" || state.elapsedMs >= durationMs) {
    return { status: "playing", elapsedMs: 0 };
  }
  return { ...state, status: "playing" };
}

export function pause(state: PlaybackState): PlaybackState {
  return state.status === "playing" ? { ...state, status: "paused" } : state;
}

export function togglePlay(state: PlaybackState, durationMs: number): PlaybackState {
  return state.status === "playing" ? pause(state) : play(state, durationMs);
}

export function restart(): PlaybackState {
  return { status: "playing", elapsedMs: 0 };
}

/** Seeking keeps the current play/pause state, or ends playback if seeking to the end. */
export function seek(state: PlaybackState, elapsedMs: number, durationMs: number): PlaybackState {
  const target = clampTime(elapsedMs, durationMs);
  if (target >= durationMs && durationMs > 0) return { status: "ended", elapsedMs: durationMs };
  return { status: state.status === "playing" ? "playing" : "paused", elapsedMs: target };
}
