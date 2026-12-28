// How often the landing draws, and when a device is too slow for it. No imports: node runs the check on it.

/** Milliseconds between frames: at most 60 a second, on every screen. */
export const FRAME_MS = 1000 / 60;

/** Frames a second below which each step down is left behind (flight-stage.tsx). The last one gives up 3D. */
export const MIN_FPS = [45, 45, 20];
export const STILLS_STEP = MIN_FPS.length;

/** The next frame's due time. A display's ticks rarely land on 1/60 s, so early ones within 3 ms count. */
export function frameDue(now: number, due: number) {
  return now < due - 3 ? null : Math.max(due + FRAME_MS, now);
}

/** Whether one window of gaps between frames is too slow for `step`. The worst tenth are hitches and do not count. */
export function tooSlow(gaps: number[], step: number) {
  const kept = [...gaps].sort((a, b) => a - b).slice(0, gaps.length - Math.ceil(gaps.length / 10));
  return kept.reduce((sum, gap) => sum + gap, 0) / kept.length > 1000 / MIN_FPS[step];
}
