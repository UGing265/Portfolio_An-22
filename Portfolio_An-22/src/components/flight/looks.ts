// Every lighting number lives here (docs/LIGHTING.md).

import type { LookName } from "./look-hours";

const night = {
  name: "a" as LookName,
  exposure: 1,
  sky: { top: "#03060f", horizon: "#0f1c36", glow: "#24406e", glowStrength: 0.5 },
  stars: 0.9,
  fog: { color: "#0c1528", near: 260, far: 1100 },
  ground: { earth: "#05080f", asphalt: "#0b111d", paint: "#8290ab", streak: 0.9 },
  scenery: { hillFar: "#0b1427", hillNear: "#060b16", building: "#03060c", window: "#ffb45e", wall: "#0b1427", windowGlow: 2.6, windowSize: [1.7, 1.1] as [number, number] },
  runwayLight: { color: "#ffb45e", strength: 5 },
  hemisphere: { sky: "#5570a8", ground: "#0a0c12", intensity: 0.55 },
  key: { color: "#7c9ccb", intensity: 1.1, position: [-80, 50, 30] as [number, number, number] },
  /** The key light casts the aircraft's shadow. Only in daylight. */
  shadow: false,
  fill: { color: "#4a5f8f", intensity: 0.3 },
  rim: { color: "#7c9ccb", intensity: 1.6 },
  edge: { color: "#6f95d6", strength: 0.55 },
  warm: { color: "#ffb067", intensity: 500 },
  environment: 0.7,
  halo: { strength: 0.65, size: 0.45 },
  /** Light on the undersides, so wings and tailplane stand off the sky. */
  under: { color: "#5f7fb8", intensity: 0.7 },
  /** How bright the aircraft's own lights glow: faint by day. */
  lights: 1,
  /** The sunlit side of the flypast's smoke. */
  contrail: "#9fb4dc",
  vapour: "#566890",
  /** The closing picture: sky, the sun (or moon) on the horizon, and how much the cloud sea is dimmed for the text. */
  poster: { top: "#030713", horizon: "#1b2a47", sun: "#b9ccf5", sea: 1 },
  /** Cloud as the screen shows it: the lit top and the shadowed hollows of the floor, and the puffs. */
  cloud: { lit: "#2b3b60", shade: "#0b1224", puff: "#34456a" },
  /** The air inside the cloud: what the sky and the fog turn to. */
  air: "#0c1528",
  /** How dark it gets behind the text in and above the cloud. */
  scrim: 0.5,
  /** Sky above the cloud. Without it, the ground sky dimmed by FLIGHT_SKY.dim. */
  above: undefined as { top: string; horizon: string } | undefined,
};

export type Look = typeof night;

/** Star brightness. Stars pass behind text, so they stay faint enough for 4.5:1 contrast. */
export const STAR_OPACITY = 0.45;

/** What changes as the aircraft climbs, on top of the hour's look. */
export const FLIGHT_SKY = {
  /** Sky brightness at cruise height, against the ground. */
  dim: 0.55,
  /** How fast the horizon glow dies with elevation: ground, cruise (higher is thinner). */
  glowFall: [26, 60],
  /** Where the glow sits, radians right of where the camera looks: ground, cruise. */
  glowSide: [0.283, 0.14],
  /** Fog at the thickest part of the cloud, in distance from the camera. */
  cloud: { near: 40, far: 190 },
};

const rimDawn: Look = {
  ...night,
  name: "b",
  sky: { top: "#040915", horizon: "#1b2947", glow: "#ff7f35", glowStrength: 1.15 },
  stars: 0.7,
  fog: { color: "#141c31", near: 280, far: 1100 },
  ground: { earth: "#060911", asphalt: "#0d131f", paint: "#93a0ba", streak: 1 },
  scenery: { hillFar: "#141a2e", hillNear: "#080c17", building: "#03050a", window: "#ffc273", wall: "#141a2e", windowGlow: 2.6, windowSize: [1.7, 1.1] as [number, number] },
  key: { ...night.key, intensity: 1.4 },
  rim: { color: "#ffb067", intensity: 3 },
  edge: { color: "#ffa254", strength: 1.5 },
  cloud: { lit: "#6e4a55", shade: "#121a30", puff: "#4a4766" },
  under: { color: "#e08a6a", intensity: 0.9 },
  contrail: "#ffc4a0",
  vapour: "#8f7688",
  air: "#141c31",
  poster: { top: "#0b1228", horizon: "#63404a", sun: "#ff8a3c", sea: 0.85 },
  scrim: 0.6,
};

const mist: Look = {
  ...night,
  name: "c",
  exposure: 1.05,
  sky: { top: "#121a2b", horizon: "#4b5167", glow: "#c8957a", glowStrength: 0.6 },
  stars: 0.25,
  fog: { color: "#3a4054", near: 190, far: 800 },
  ground: { earth: "#141824", asphalt: "#171c29", paint: "#9aa3b8", streak: 1.2 },
  scenery: { hillFar: "#2b3144", hillNear: "#1a1f2e", building: "#0c0f18", window: "#ffc98a", wall: "#2b3144", windowGlow: 2.6, windowSize: [1.7, 1.1] as [number, number] },
  hemisphere: { sky: "#9aa6c0", ground: "#2a2a30", intensity: 0.9 },
  key: { ...night.key, color: "#c3cee3" },
  rim: { color: "#ffd0a8", intensity: 1.8 },
  edge: { color: "#e8d2c4", strength: 0.6 },
  warm: { color: "#ffb067", intensity: 800 },
  halo: { strength: 1, size: 0.8 },
  cloud: { lit: "#8a8598", shade: "#343a50", puff: "#8b90a3" },
  under: { color: "#d9c3bd", intensity: 0.8 },
  contrail: "#f0e2de",
  vapour: "#9298ac",
  air: "#3a4054",
  poster: { top: "#1b2336", horizon: "#77707c", sun: "#e6d8cc", sea: 0.6 },
  scrim: 0.68,
};

const day: Look = {
  ...night,
  name: "d",
  // Noon: a clear blue sky and green fields, mid tones so that the light text stays readable.
  sky: { top: "#1c6fd0", horizon: "#69aae8", glow: "#000000", glowStrength: 0 },
  stars: 0,
  fog: { color: "#6b9fd0", near: 500, far: 1800 },
  ground: { earth: "#66803c", asphalt: "#4b525e", paint: "#d5d9e0", streak: 0 },
  scenery: { hillFar: "#5b86b4", hillNear: "#4a6e48", building: "#a39b8c", window: "#1b2a3d", wall: "#a39b8c", windowGlow: 1, windowSize: [2.9, 3.2] },
  runwayLight: { color: "#000000", strength: 0 },
  hemisphere: { sky: "#cfe2ff", ground: "#7d735c", intensity: 1.2 },
  key: { color: "#fff0d8", intensity: 2.6, position: [-50, 90, 60] },
  shadow: true,
  fill: { color: "#9db8e0", intensity: 0.3 },
  rim: { color: "#ffffff", intensity: 0.3 },
  edge: { color: "#000000", strength: 0 },
  warm: { color: "#000000", intensity: 0 },
  environment: 0.7,
  halo: { strength: 0, size: 0 },
  under: { color: "#fff1dc", intensity: 1.5 },
  lights: 0.55,
  contrail: "#ffffff",
  vapour: "#b3c6dd",
  // Pale by day, under dark text.
  air: "#a9c3df",
  poster: { top: "#123a6b", horizon: "#a6c1dc", sun: "#fff0cf", sea: 1 },
  cloud: { lit: "#f2f6fb", shade: "#a8c2de", puff: "#e3ecf6" },
  scrim: 0.72,
  above: { top: "#1c63bd", horizon: "#8cc0ee" },
};

export const LOOKS: Record<LookName, Look> = { a: night, b: rimDawn, c: mist, d: day };

/** The look the head script chose before first paint (app/layout.tsx). Browser only. */
export function lookFromPage() {
  return LOOKS[document.documentElement.dataset.look as LookName] ?? rimDawn;
}
