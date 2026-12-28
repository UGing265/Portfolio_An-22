// Where the camera and the aircraft are at each point of the flight. No imports: node runs the check on it.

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

export type TextSide = "left" | "right" | "center";

/**
 * One row of the shot table. The camera looks at `target` from `distance` away: `azimuth` 0 is ahead of the
 * nose, 90 off the left wing, 180 behind the tail; `elevation` is above the target. `frame` is half the width
 * of the world the screen shows at the target, so the lens follows: same frame and less distance is a dolly
 * zoom. `craft` is where the aircraft is, its nose towards -x. Degrees and model units (56 long, 64 across).
 */
type Key = {
  p: number;
  azimuth: number;
  elevation: number;
  distance: number;
  target: number[];
  frame: number;
  anchor: number[];
  bank?: number;
  craft?: number[];
  text?: TextSide;
  /** The camera comes to a stop here: text is being read. */
  rest?: boolean;
};

/** Every speed and duration of the flight. Distances are model units, `p` is the table's progress. */
export const MOTION = {
  /** Ground covered in the take-off run, and then through the cloud. */
  roll: 280,
  cruise: 220,
  /** How fast cloud, floor and streaks go past: 1 is the old pace. */
  air: 0.55,
  /** The scene glides after the scroll: the share of the gap closed a second, and its top speed in `p` a second.
      A long jump may go faster, at `far` times the gap, so it does not trail far behind the text. */
  ease: 3.5,
  top: 1.1,
  far: 1.2,
  /** Engines start this many seconds apart, each taking `spool` to come up: 7.5 s for all four. */
  engines: { every: 1.5, spool: 3, hurry: 4 },
  /** Propeller speed, radians a second: standing, and at take-off power. */
  idle: 8,
  power: 18,
  /** The flypast: where on the scroll it starts, when it counts as over, and when the headline comes. Its speed
      is flight-motion.ts's. */
  pass: { at: 8.8, seconds: 4, headline: 2 },
};

/* prettier-ignore */
const SHOTS: Key[] = [
  // The azimuth only ever rises: one way round the aircraft from the opening to the end.
  // 1. Opening: close on the nose and propellers, pulling back to the whole aircraft.
  { p: 0,    azimuth: 45.5, elevation: 3,   distance: 66,  target: [-15, 0, 0], frame: 21,   anchor: [0.73, 0.64], text: "left" },
  { p: 0.4,  azimuth: 45.5, elevation: 3.4, distance: 154, target: [0, 0, 0],   frame: 47.9, anchor: [0.69, 0.56] },
  // 2. Take-off: it stands a moment with the engines running, rolls, and the camera circles to its side.
  { p: 0.55, azimuth: 45.5, elevation: 3.4, distance: 154, target: [0, 0, 0],   frame: 47.9, anchor: [0.69, 0.56] },
  { p: 1,    azimuth: 104,  elevation: -4,  distance: 120, target: [0, 0, 0],   frame: 64,   anchor: [0.28, 0.48], text: "right", rest: true },
  // 3. In cloud: behind the tail, banking.
  { p: 2,    azimuth: 162,  elevation: 11,  distance: 92,  target: [-5, 0, 0],  frame: 40,   anchor: [0.5, 0.6],   bank: 15, text: "center", rest: true },
  // 4. Out of the cloud: the dolly zoom, from 3 to 3.6.
  { p: 3,    azimuth: 200,  elevation: 9,   distance: 240, target: [0, 0, 0],   frame: 70,   anchor: [0.5, 0.46],  text: "center", rest: true },
  { p: 3.6,  azimuth: 200,  elevation: 9,   distance: 92,   target: [0, 0, 0],   frame: 74,   anchor: [0.5, 0.46] },
  // 5. Projects: a slow drift, the same way.
  { p: 4,    azimuth: 238,   elevation: 15,  distance: 250, target: [0, 0, 0],   frame: 130,  anchor: [0.2, 0.22],  text: "left" },
  { p: 5,    azimuth: 253,   elevation: 9,   distance: 230, target: [0, 0, 0],   frame: 112,  anchor: [0.8, 0.22],  text: "right" },
  { p: 6,    azimuth: 268, elevation: 14,  distance: 300, target: [0, 0, 0],   frame: 180,  anchor: [0.2, 0.22],  text: "left" },
  { p: 7,    azimuth: 283, elevation: 16,  distance: 220, target: [0, 0, 0],   frame: 85,   anchor: [0.3, 0.42],  text: "right" },
  // 6. Quiet: the aircraft leaves and the camera settles level, facing the low sun.
  { p: 7.5,  azimuth: 322, elevation: 12,  distance: 170, target: [50, 5, 0],  frame: 90,   anchor: [0.5, 0.45],  craft: [-460, 30, 0] },
  // 7. The flypast starts from here and runs on time (flypast below), from behind the camera.
  { p: 8.3,  azimuth: 360, elevation: 0,   distance: 100, target: [100, 0, 0], frame: 55,   anchor: [0.5, 0.44],  craft: [-400, 30, 0], rest: true },
  { p: 9,    azimuth: 360, elevation: 0,   distance: 100, target: [100, 0, 0], frame: 55,   anchor: [0.5, 0.44],  craft: [-400, 30, 0], text: "center", rest: true },
];

/** Narrow screens: the same runway and take-off, then one calm view and a slow departure. */
const CALM: Key[] = [
  ...SHOTS.slice(0, 4),
  { p: 2, azimuth: 60, elevation: 6, distance: 220, target: [0, 0, 0], frame: 54, anchor: [0.5, 0.5] },
  { p: 8, azimuth: 60, elevation: 6, distance: 220, target: [0, 0, 0], frame: 54, anchor: [0.5, 0.5] },
  { p: 9, azimuth: 60, elevation: 6, distance: 220, target: [0, 0, 0], frame: 54, anchor: [0.5, 0.5], craft: [-500, 40, 0] },
];

export const LAST_SHOT = 9;

/** Which side the text takes at a resting point. */
export const textSide = (progress: number): TextSide => SHOTS.find((key) => key.p === progress)?.text ?? "left";

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** 0 before `from`, 1 after `to`, straight in between. */
const ramp = (from: number, to: number, value: number) => clamp((value - from) / (to - from));
export const smooth = (from: number, to: number, value: number) => {
  const t = ramp(from, to, value);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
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
  const away = calm ? 0 : smooth(7, 8, p);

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
    visible: calm || p < 7.47,
    /** In the cargo hold, and the light that covers its two doors (cargo.ts). */
    inside: false,
    hatch: 0,
    /** Turns the aircraft round for the pass. */
    about: 0,
    /** Darkness of its shadow coming over. */
    shade: 0,
    /** Stands back behind the project pictures. */
    dim: smooth(3.6, 4, p) - smooth(7, 7.5, p),
    /** The closing picture: sunset sky and cloud sea, ahead of the camera. */
    poster: calm ? 0 : smooth(7.5, 8.3, p),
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
