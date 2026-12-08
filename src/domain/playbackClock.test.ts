import { test } from "node:test";
import assert from "node:assert/strict";
import { advancePlayback, INITIAL_PLAYBACK, pause, play, restart, seek, togglePlay } from "./playbackClock.ts";

test("advancing scales real time by the playback rate", () => {
  const s = advancePlayback(play(INITIAL_PLAYBACK, 10_000), 100, 2, 10_000);
  assert.equal(s.elapsedMs, 200);
  assert.equal(s.status, "playing");
});

test("paused playback does not advance", () => {
  assert.equal(advancePlayback(INITIAL_PLAYBACK, 500, 1, 10_000).elapsedMs, 0);
});

test("reaching the duration ends playback at exactly the duration", () => {
  const s = advancePlayback({ status: "playing", elapsedMs: 9_900 }, 500, 1, 10_000);
  assert.deepEqual(s, { status: "ended", elapsedMs: 10_000 });
});

test("pause and resume keep the position", () => {
  const playing = play(INITIAL_PLAYBACK, 10_000);
  const paused = pause(advancePlayback(playing, 300, 1, 10_000));
  assert.deepEqual(paused, { status: "paused", elapsedMs: 300 });
  assert.equal(togglePlay(paused, 10_000).status, "playing");
  assert.equal(togglePlay(paused, 10_000).elapsedMs, 300);
});

test("play after the end restarts from zero", () => {
  assert.deepEqual(play({ status: "ended", elapsedMs: 10_000 }, 10_000), { status: "playing", elapsedMs: 0 });
});

test("restart always plays from zero", () => {
  assert.deepEqual(restart(), { status: "playing", elapsedMs: 0 });
});

test("seek clamps and preserves play state", () => {
  assert.deepEqual(seek({ status: "playing", elapsedMs: 0 }, 4_000, 10_000), { status: "playing", elapsedMs: 4_000 });
  assert.deepEqual(seek({ status: "paused", elapsedMs: 0 }, -50, 10_000), { status: "paused", elapsedMs: 0 });
  assert.deepEqual(seek({ status: "playing", elapsedMs: 0 }, 99_999, 10_000), { status: "ended", elapsedMs: 10_000 });
});
