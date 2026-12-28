import { projects } from "../../content/projects.ts";

export type TextSide = "left" | "right" | "center";

/**
 * One row of the shot table. The camera looks at `target` from `distance` away: `azimuth` 0 is ahead of the
 * nose, 90 off the left wing, 180 behind the tail; `elevation` is above the target. `frame` is half the width
 * of the world the screen shows at the target, so the lens follows: same frame and less distance is a dolly
 * zoom. `craft` is where the aircraft is, its nose towards -x. Degrees and model units (56 long, 64 across).
 */
export type Key = {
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

/** One shot a project, from this `p` on. What follows them moves with the count. */
export const FIRST_PROJECT = 4;
export const LAST_PROJECT = FIRST_PROJECT + projects.length - 1;
export const LAST_SHOT = LAST_PROJECT + 2;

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
  pass: { at: LAST_PROJECT + 1.8, seconds: 4, headline: 2 },
};

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The drift past the projects, the same way round however many there are: it starts and ends where it does. */
function projectShots(): Key[] {
  /* prettier-ignore */
  const drift = [
    { azimuth: 238, elevation: 15, distance: 250, frame: 130, anchor: [0.2, 0.22] },
    { azimuth: 253, elevation: 9,  distance: 230, frame: 112, anchor: [0.8, 0.22] },
    { azimuth: 268, elevation: 14, distance: 300, frame: 180, anchor: [0.2, 0.22] },
    { azimuth: 283, elevation: 16, distance: 220, frame: 85,  anchor: [0.3, 0.42] },
  ];
  return projects.map((_, i) => {
    const at = (i / Math.max(1, projects.length - 1)) * (drift.length - 1);
    const k = Math.min(drift.length - 2, Math.floor(at));
    const between = (value: (key: (typeof drift)[number]) => number) => mix(value(drift[k]), value(drift[k + 1]), at - k);
    return {
      p: FIRST_PROJECT + i,
      azimuth: between((key) => key.azimuth),
      elevation: between((key) => key.elevation),
      distance: between((key) => key.distance),
      target: [0, 0, 0],
      frame: between((key) => key.frame),
      anchor: [between((key) => key.anchor[0]), between((key) => key.anchor[1])],
      text: i % 2 ? "right" : "left",
    };
  });
}

/* prettier-ignore */
export const SHOTS: Key[] = [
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
  ...projectShots(),
  // 6. Quiet: the aircraft leaves and the camera settles level, facing the low sun.
  { p: LAST_PROJECT + 0.5, azimuth: 322, elevation: 12,  distance: 170, target: [50, 5, 0],  frame: 90,   anchor: [0.5, 0.45],  craft: [-460, 30, 0] },
  // 7. The flypast starts from here and runs on time (flypast below), from behind the camera.
  { p: LAST_PROJECT + 1.3, azimuth: 360, elevation: 0,   distance: 100, target: [100, 0, 0], frame: 55,   anchor: [0.5, 0.44],  craft: [-400, 30, 0], rest: true },
  { p: LAST_SHOT, azimuth: 360, elevation: 0,   distance: 100, target: [100, 0, 0], frame: 55,   anchor: [0.5, 0.44],  craft: [-400, 30, 0], text: "center", rest: true },
];

/** Narrow screens: the same runway and take-off, then one calm view and a slow departure. */
export const CALM: Key[] = [
  ...SHOTS.slice(0, 4),
  { p: 2, azimuth: 60, elevation: 6, distance: 220, target: [0, 0, 0], frame: 54, anchor: [0.5, 0.5] },
  { p: LAST_SHOT - 1, azimuth: 60, elevation: 6, distance: 220, target: [0, 0, 0], frame: 54, anchor: [0.5, 0.5] },
  { p: LAST_SHOT, azimuth: 60, elevation: 6, distance: 220, target: [0, 0, 0], frame: 54, anchor: [0.5, 0.5], craft: [-500, 40, 0] },
];
