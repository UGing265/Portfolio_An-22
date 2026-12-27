import { CAMERA_POSITION } from "./framing";

export const MODEL_URL = "/models/an-22.glb";

/** Height of the runway: the bottom of the tyres (scripts/extend-gear.mjs). */
export const GROUND_Y = -6.93;

const [cx, , cz] = CAMERA_POSITION;
const length = Math.hypot(cx, cz);
/** Horizontal direction the camera looks in, and its right-hand side. */
export const FORWARD = [-cx / length, -cz / length] as const;
const RIGHT = [-FORWARD[1], FORWARD[0]] as const;

/** A point on the ground plane `distance` ahead of the camera and `side` to the right. */
export function ahead(distance: number, side: number): [number, number] {
  return [cx + FORWARD[0] * distance + RIGHT[0] * side, cz + FORWARD[1] * distance + RIGHT[1] * side];
}
