// What happens to the shot table's numbers over time and scroll. Node runs the check on it too.
import { clamp, MOTION, mix, smooth, VIEWS, type Shot } from "./framing.ts";

/** A slow wander, never twice the same: waves whose periods share no beat. -1 to 1. */
export const drift = (time: number, seed: number) =>
  (Math.sin(time * 0.31 + seed) + Math.sin(time * 0.73 + seed * 2.3) * 0.5 + Math.sin(time * 1.37 + seed * 4.1) * 0.25) / 1.75;

/** How far engine `i` (0 to 3) has spooled up, `seconds` after the start: 0 stands still, 1 is running. */
export const engineAt = (seconds: number, i: number) => {
  const { every, spool } = MOTION.engines;
  return smooth(i * every, i * every + spool, seconds);
};

/** The next progress of the scene, gliding after the scroll (MOTION). */
export function glide(progress: number, target: number, delta: number) {
  const gap = target - progress;
  const step = Math.min(Math.abs(gap) * (1 - Math.exp(-MOTION.ease * delta)), Math.max(MOTION.top, Math.abs(gap) * MOTION.far) * delta);
  return Math.abs(gap) < 1e-4 ? target : progress + Math.sign(gap) * step;
}

/**
 * The pass, seconds and model units: at top speed from the first moment, then slower for ever. From just behind
 * the camera, `d0 + k * ln(1 + t / tau)`: the speed `k / (tau + t)` always falls and never reaches zero.
 */
const PASS = { d0: -20, k: 765, tau: 1.5 };

/** Where the aircraft is along its line `s` seconds into the pass. The smoke is born along the same line. */
export const passX = (s: number) => PASS.d0 + PASS.k * Math.log1p(Math.max(0, s) / PASS.tau);

const bump = (s: number, at: number, width: number) => Math.exp(-(((s - at) / width) ** 2));

/**
 * The quiet shot with the flypast `s` seconds in: its shadow darkens the picture and a tremble starts, the
 * belly fills the top of the frame, the camera shakes and tilts up after it, late, then settles as it shrinks
 * into the sun.
 */
export function flypast(shot: Shot, s: number, time: number): Shot {
  if (s <= 0) return shot;
  const craft = [passX(s), mix(21, 34, smooth(1, 4, s)), 0];
  // Everything hits at once, with the aircraft, and dies away with its speed.
  const rush = smooth(0, 0.1, s) * (PASS.tau / (PASS.tau + s)) ** 4;
  const shake = 0.012 * rush;
  const pitch = 0.14 * smooth(0, 0.3, s) * bump(s, 0.5, 0.45) + Math.sin(time * 61) * shake;
  const yaw = Math.sin(time * 47) * shake;
  const target = [shot.camera[0] + 100, shot.camera[1] + 100 * pitch, shot.camera[2] + 100 * yaw];
  return {
    ...shot,
    craft,
    target,
    roll: Math.sin(time * 39) * shake,
    visible: true,
    about: Math.PI,
    shade: rush,
    // The lens opens a few degrees and comes back.
    lens: shot.lens * (1 + 0.1 * rush),
    // A dark shape against the sun.
    dim: 1.6 * smooth(1.8, 4, s),
  };
}

/**
 * How solid a text column is on a narrow screen, where it scrolls up towards the aircraft: whole at rest,
 * gone before it reaches the aircraft. `top` and `restTop` are shares of the screen height.
 */
export function textOpacity(top: number, restTop: number, screenAspect: number) {
  // Under the aircraft. It grows with the width on screens wider than the portrait view.
  const gone = 0.31 + 0.09 * Math.max(1, screenAspect / VIEWS.portrait.aspect);
  const whole = Math.min(restTop, gone + 0.12);
  return whole > gone ? clamp((top - gone) / (whole - gone)) : 1;
}

/**
 * Written by the scroll (target) and by the rig each frame. `pass` is seconds into the flypast, `time` seconds
 * of drawing: it stands still in a hidden tab.
 */
export type Flight = { target: number; progress: number; calm: boolean; pass: number; time: number; shot: Shot };

export type Point = { scroll: number; progress: number };

/** Progress for a scroll position, straight between the points where chapters really are. */
export function progressAt(scroll: number, points: Point[]) {
  const next = points.findIndex((point) => point.scroll > scroll);
  if (next === -1) return points.at(-1)?.progress ?? 0;
  if (next === 0) return points[0].progress;
  const [a, b] = [points[next - 1], points[next]];
  return a.progress + ((scroll - a.scroll) / (b.scroll - a.scroll)) * (b.progress - a.progress);
}
