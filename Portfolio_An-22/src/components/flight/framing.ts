// Where the camera and the aircraft are at each point of the flight. No three.js: node runs the check on it.
import { CALM, FIRST_PROJECT, LAST_PROJECT, LAST_SHOT, mix, MOTION, SHOTS, type Key, type TextSide } from "./shot-table.ts";

export { FIRST_PROJECT, LAST_PROJECT, LAST_SHOT, mix, MOTION };

/** Same condition as the `wide` variant in globals.css. */
export const WIDE_QUERY = "(orientation: landscape) and (min-width: 35rem)";

/** Where the parked camera stands. The runway, buildings and lamps are laid out from it. */
export const CAMERA_POSITION: [number, number, number] = [-108, 9, 110];

/**
 * A view is a reference frame that the screen crops like object-fit: cover, keeping `anchor`
 * (where the camera's target sits) at the same fraction of the screen. The static images are renders of
 * these frames, placed with the same object-position (static-flight.tsx).
 */
export const VIEWS = {
  wide: { anchor: [0.69, 0.56], aspect: 4 / 3, halfWidthTan: 0.31 },
  portrait: { anchor: [0.5, 0.3], aspect: 375 / 812, halfWidthTan: 0.18 },
};

/** Which side the text takes at a resting point. */
export const textSide = (progress: number): TextSide => SHOTS.find((key) => key.p === progress)?.text ?? "left";

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** 0 before `from`, 1 after `to`, straight in between. */
const ramp = (from: number, to: number, value: number) => clamp((value - from) / (to - from));
export const smooth = (from: number, to: number, value: number) => {
  const t = ramp(from, to, value);
  return t * t * (3 - 2 * t);
};
const radians = Math.PI / 180;

/**
 * A smooth curve through the table's rows: speed is continuous at every row, it never overshoots one, and it
 * eases to a stop where a value turns round or holds (monotone cubic).
 */
export function along<K extends { p: number; rest?: boolean }>(keys: K[], p: number, value: (key: K) => number) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1].p <= p) i++;
  const slope = (k: number) => {
    if (k === 0 || k === keys.length - 1 || keys[k].rest) return 0;
    const [before, after] = [keys[k].p - keys[k - 1].p, keys[k + 1].p - keys[k].p];
    const [a, b] = [(value(keys[k]) - value(keys[k - 1])) / before, (value(keys[k + 1]) - value(keys[k])) / after];
    if (a * b <= 0) return 0;
    const [u, v] = [2 * after + before, after + 2 * before];
    return (u + v) / (u / a + v / b);
  };
  const width = keys[i + 1].p - keys[i].p;
  const t = clamp((p - keys[i].p) / width);
  const [t2, t3] = [t * t, t * t * t];
  return (
    value(keys[i]) * (2 * t3 - 3 * t2 + 1) +
    value(keys[i + 1]) * (3 * t2 - 2 * t3) +
    width * (slope(i) * (t3 - 2 * t2 + t) + slope(i + 1) * (t3 - t2))
  );
}

export function shotAt(progress: number, calm = false) {
  const p = Math.min(LAST_SHOT, Math.max(0, progress));
  const keys = calm ? CALM : SHOTS;
  const at = (value: (key: Key) => number) => along(keys, p, value);
  const azimuth = at((k) => k.azimuth) * radians;
  const elevation = at((k) => k.elevation) * radians;
  const distance = at((k) => k.distance);
  const target = [0, 1, 2].map((axis) => at((k) => k.target[axis]));
  const flat = Math.cos(elevation) * distance;
  const away = calm ? 0 : smooth(LAST_PROJECT, LAST_PROJECT + 1, p);

  return {
    camera: [target[0] - Math.cos(azimuth) * flat, target[1] + Math.sin(elevation) * distance, target[2] + Math.sin(azimuth) * flat],
    target,
    /** Tangent of half the horizontal view, on a wide screen. */
    lens: at((k) => k.frame) / distance,
    roll: 0,
    wideAnchor: [at((k) => k.anchor[0]), at((k) => k.anchor[1])],
    portraitAnchor: [VIEWS.portrait.anchor[0], VIEWS.portrait.anchor[1]],
    craft: [0, 1, 2].map((axis) => at((k) => k.craft?.[axis] ?? 0)),
    bank: at((k) => k.bank ?? 0) * radians,
    /** Gone, until it comes back over the camera (flypast). */
    visible: calm || p < LAST_PROJECT + 0.47,
    /** In the cargo hold, and the light that covers its two doors (cargo.ts). */
    inside: false,
    hatch: 0,
    /** Turns the aircraft round for the pass. */
    about: 0,
    /** Darkness of its shadow coming over. */
    shade: 0,
    /** Stands back behind the project pictures. */
    dim: smooth(3.6, 4, p) - smooth(LAST_PROJECT, LAST_PROJECT + 0.5, p),
    /** The closing picture: sunset sky and cloud sea, ahead of the camera. */
    poster: calm ? 0 : smooth(LAST_PROJECT + 0.5, LAST_PROJECT + 1.3, p),
    /** Clear air, so the far dot shows. */
    quiet: away,
    /** Heading of the sun's glow: follows the camera until out of the cloud, then stays in the world. */
    sun: mix(-(p < 3 ? at((k) => k.azimuth) : calm ? 93 : 200) * radians, -Math.PI, away),
    /** How much of the visitor's drag is left. Gone before the wheels move. */
    drag: 1 - smooth(0, 0.12, p),
    /** Distance rolled or flown. */
    travel: MOTION.roll * ramp(0.55, 1, p) ** 2 + MOTION.cruise * ramp(1, 2, p),
    /** Nose up, in radians. */
    pitch: (9 * smooth(0.74, 0.86, p) - 4 * smooth(1, 2, p) - 5 * smooth(2, 3, p)) * radians,
    /** How far the ground has dropped. The wheels leave it at 0.84, and it stays near until the take-off shot is over. */
    altitude: 24 * ramp(0.84, 1, p) ** 2 + 376 * smooth(1, 2, p),
    gearUp: smooth(0.92, 1, p),
    /** Propeller speed, radians per second, once an engine is up. */
    spin: mix(MOTION.idle, MOTION.power, smooth(0.45, 0.7, p)),
    cloud: smooth(1.3, 1.95, p) - smooth(2.25, 2.95, p),
    /** The bank that swallows the picture on the way into the cloud, and again on the way out. */
    veil: smooth(1.15, 1.5, p) - smooth(1.58, 1.95, p) + smooth(2.25, 2.55, p) - smooth(2.63, 2.98, p),
    /** Out on top: the cloud floor, the trail. */
    above: smooth(2.25, 2.95, p),
    /** 0 on the ground, 1 at cruise height. */
    high: smooth(0.6, 3, p),
  };
}

export type Shot = ReturnType<typeof shotAt>;

/** Lamps shine through fog, so they go out as the cloud closes in. */
export const lampsInSight = (shot: Shot) => shot.cloud < 0.3 && shot.altitude < 320;
