// Where the camera and the aircraft are at each point of the flight. No imports: node runs the check on it.

/** Same condition as the `wide` variant in globals.css. */
export const WIDE_QUERY = "(orientation: landscape) and (min-width: 35rem)";

export const CAMERA_POSITION: [number, number, number] = [-108, 9, 110];

/**
 * A view is a reference frame that the screen crops like object-fit: cover, keeping `anchor`
 * (where the aircraft sits) at the same fraction of the screen. The static images are renders of
 * these frames, placed with the same object-position (static-flight.tsx).
 */
export const VIEWS = {
  wide: { anchor: [0.69, 0.56], aspect: 4 / 3, halfWidthTan: 0.31 },
  portrait: { anchor: [0.5, 0.3], aspect: 375 / 812, halfWidthTan: 0.18 },
};

// One row per chapter, in page order. Progress 1 is the second chapter at rest.
const CAMERAS = [CAMERA_POSITION, [-45, 4, 150], [-85, 12, 85], [-100, 30, 125], [-100, 30, 125]];
const ZOOMS = [1, 1.3, 1.25, 1.6, 1.6];
const WIDE_ANCHORS = [VIEWS.wide.anchor, [0.73, 0.5], [0.69, 0.52], [0.76, 0.44], [0.62, 0.5]];
const PORTRAIT_ANCHORS = [VIEWS.portrait.anchor, [0.5, 0.3], [0.5, 0.3], [0.55, 0.28], [0.5, 0.3]];
export const LAST_CHAPTER = CAMERAS.length - 1;
/** Progress at each project's screen: the aircraft is out of sight beside a picture, back where there is none. */
export const PROJECT_PROGRESS = { pictured: 3.25, empty: 3.5 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** 0 before `from`, 1 after `to`, straight in between. */
const ramp = (from: number, to: number, value: number) => clamp((value - from) / (to - from));
const smooth = (from: number, to: number, value: number) => {
  const t = ramp(from, to, value);
  return t * t * (3 - 2 * t);
};

export function shotAt(progress: number): Shot {
  const p = Math.min(LAST_CHAPTER, Math.max(0, progress));
  const i = Math.min(LAST_CHAPTER - 1, Math.floor(p));
  // The last move waits until the projects are over.
  const t = smooth(i === 3 ? PROJECT_PROGRESS.empty : i, i + 1, p);
  const mix = (rows: number[][]) => rows[i].map((value, axis) => value + (rows[i + 1][axis] - value) * t);
  return {
    camera: mix(CAMERAS),
    zoom: ZOOMS[i] + (ZOOMS[i + 1] - ZOOMS[i]) * t,
    wideAnchor: mix(WIDE_ANCHORS),
    portraitAnchor: mix(PORTRAIT_ANCHORS),
    /** How much of the visitor's drag is left. Gone before the wheels move. */
    drag: 1 - smooth(0, 0.12, p),
    /** Distance rolled or flown. */
    travel: 520 * ramp(0.12, 1, p) ** 2 + 400 * ramp(1, 2, p),
    /** Nose up, in radians. */
    pitch: (9 * smooth(0.45, 0.56, p) - 4 * smooth(1, 2, p) - 5 * smooth(2, 3, p)) * (Math.PI / 180),
    /** How far the ground has dropped. The wheels leave it at 0.56. */
    altitude: 230 * ramp(0.56, 1, p) ** 2 + 170 * smooth(1, 2, p),
    gearUp: smooth(0.66, 0.9, p),
    /** Propeller speed, radians per second. */
    spin: 1.6 + 16 * smooth(0.05, 0.5, p),
    cloud: smooth(1.3, 1.95, p) - smooth(2.25, 2.95, p),
    /** Out on top: the cloud floor, the trail. */
    above: smooth(2.25, 2.95, p),
    /** 0 on the ground, 1 at cruise height. */
    high: smooth(0.6, 3, p),
    /** Turning away and receding in the last chapter. */
    away: smooth(PROJECT_PROGRESS.empty, 4, p),
    /** Height above its place, while the pictures pass. */
    lift: 150 * (smooth(3, 3.2, p) - smooth(3.35, PROJECT_PROGRESS.empty, p)),
  };
}

export type Shot = {
  camera: number[];
  zoom: number;
  wideAnchor: number[];
  portraitAnchor: number[];
  drag: number;
  travel: number;
  pitch: number;
  altitude: number;
  gearUp: number;
  spin: number;
  cloud: number;
  above: number;
  high: number;
  away: number;
  lift: number;
};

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

/** Lamps shine through fog, so they go out as the cloud closes in. */
export const lampsInSight = (shot: Shot) => shot.cloud < 0.3 && shot.altitude < 320;

/** Written by the scroll (target) and by the rig each frame (progress, shot). */
export type Flight = { target: number; progress: number; shot: Shot };

export type Point = { scroll: number; progress: number };

/** Progress for a scroll position, straight between the points where chapters really are. */
export function progressAt(scroll: number, points: Point[]) {
  const next = points.findIndex((point) => point.scroll > scroll);
  if (next === -1) return points.at(-1)?.progress ?? 0;
  if (next === 0) return points[0].progress;
  const [a, b] = [points[next - 1], points[next]];
  return a.progress + ((scroll - a.scroll) / (b.scroll - a.scroll)) * (b.progress - a.progress);
}
