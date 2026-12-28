// The cargo hold on the flight: where the camera goes through it. No imports from three: node runs the check on it.
import { mix, smooth, type Shot } from "./framing.ts";

/** The floor, the camera's height, and where each of the four crates stands (-z is screen right). */
export const HOLD = { floor: -5, eye: 1.5, halfWidth: 9, ceiling: 7, from: -70, to: 62 };
export const CRATES: { x: number; z: number }[] = [
  { x: 26, z: -4.6 },
  { x: 4, z: 4.6 },
  { x: -18, z: -2.8 },
  { x: -40, z: 2.8 },
];

/** Camera depth along the hold by progress. It moves slowly and straight; project `i` rests at p = 4 + i. */
const PATH = [
  [3.85, 58],
  [4, 46],
  [5, 24],
  [6, 2],
  [7, -20],
  [7.35, -66],
];
/** Where the outside is swapped for the hold and back, each hidden by a burst of light and cloud. */
const [IN, OUT] = [3.85, 7.35];

const depth = (p: number) => {
  const i = Math.max(1, PATH.findIndex(([at]) => at >= p));
  const [[a, x], [b, y]] = [PATH[i - 1], PATH[i]];
  return mix(x, y, Math.min(1, Math.max(0, (p - a) / (b - a))));
};

/** Lays the hold over the outside shot. Wide screens only: phones keep the flight and the project list. */
export function inHold(shot: Shot, p: number, time: number, calm: boolean, near = { crate: 0, amount: 0 }): Shot {
  if (calm || p <= 3.35 || p >= 7.6) return shot;
  const hatch = smooth(3.62, IN, p) - smooth(IN, 4, p) + smooth(7.12, OUT, p) - smooth(OUT, 7.58, p);
  if (p >= OUT) return { ...shot, hatch };
  if (p < IN) {
    // The dive to the open tail ramp.
    const t = smooth(3.35, IN, p);
    const to = (from: number[], end: number[]) => from.map((value, axis) => mix(value, end[axis], t));
    return {
      ...shot,
      camera: to(shot.camera, [38, 0.5, 0]),
      target: to(shot.target, [10, 0, 0]),
      lens: mix(shot.lens, 0.6, t),
      wideAnchor: to(shot.wideAnchor, [0.5, 0.5]),
      hatch,
    };
  }
  // A light tremble: the aircraft is flying.
  const shake = 0.025 * Math.sin(time * 23) + 0.015 * Math.sin(time * 37);
  const x = depth(p);
  const crate = CRATES[near.crate];
  return {
    ...shot,
    camera: [mix(x, crate.x + 11, near.amount), HOLD.eye + shake, mix(0, crate.z * 0.3, near.amount)],
    target: [mix(x - 20, crate.x, near.amount), mix(HOLD.eye - 0.6, HOLD.floor + 2, near.amount) + shake, crate.z * near.amount],
    lens: 0.66,
    wideAnchor: [0.5, 0.5],
    visible: false,
    inside: true,
    hatch,
  };
}
