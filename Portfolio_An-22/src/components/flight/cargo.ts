// The cargo hold on the flight: where the camera goes through it. No imports from three: node runs the check on it.
import { projects } from "../../content/projects.ts";
import { FIRST_PROJECT, LAST_PROJECT, mix, smooth, type Shot } from "./framing.ts";

/** Where each crate stands, one a project, left and right in turn (-z is screen right). */
export const CRATES = projects.map((_, i) => ({ x: 26 - 22 * i, z: (i % 2 ? 1 : -1) * (i < 2 ? 4.6 : 2.8) }));
/** The floor and the camera's height. The hold reaches as far back as its last crate needs. */
export const HOLD = { floor: -5, eye: 1.5, halfWidth: 9, ceiling: 7, from: CRATES[CRATES.length - 1].x - 30, to: 62 };

/** Where the outside is swapped for the hold and back, each hidden by a burst of light and cloud. */
const [IN, OUT] = [FIRST_PROJECT - 0.15, LAST_PROJECT + 0.35];
/** Camera depth along the hold by progress. It moves slowly and straight, 20 behind the crate it rests at. */
const PATH = [[IN, 58], ...CRATES.map(({ x }, i) => [FIRST_PROJECT + i, x + 20]), [OUT, HOLD.from + 4]];

const depth = (p: number) => {
  const i = Math.max(1, PATH.findIndex(([at]) => at >= p));
  const [[a, x], [b, y]] = [PATH[i - 1], PATH[i]];
  return mix(x, y, Math.min(1, Math.max(0, (p - a) / (b - a))));
};

/** Lays the hold over the outside shot. Wide screens only: phones keep the flight and the project list. */
export function inHold(shot: Shot, p: number, time: number, calm: boolean, near = { crate: 0, amount: 0 }): Shot {
  if (calm || p <= 3.35 || p >= OUT + 0.25) return shot;
  const hatch = smooth(3.62, IN, p) - smooth(IN, FIRST_PROJECT, p) + smooth(OUT - 0.23, OUT, p) - smooth(OUT, OUT + 0.23, p);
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
