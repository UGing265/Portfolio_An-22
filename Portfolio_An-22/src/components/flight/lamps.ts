import { Object3D, type InstancedMesh } from "three";
import { GROUND_Y } from "./scene-constants";

export const HALF_WIDTH = 36;
export const LIGHT_Z = HALF_WIDTH + 2;
export const LIGHT_SPACING = 16;
const LIGHTS_PER_SIDE = 80;

// In the wide view the text stands left of the aircraft, so lamps and streaks seen there are removed or turned down.
// "across" is the sideways angle from the middle of the aircraft, negative to the left.
export const TEXT_SIDE = { from: -0.15, to: -0.06, level: 0.002 };

// A dimmed lamp reads as a brown disc on the ground, so lamps behind the text are left out.
function behindText(x: number, z: number, camera: number[]) {
  const [dx, dz] = [x - camera[0], z - camera[2]];
  const length = Math.hypot(camera[0], camera[2]);
  const [fx, fz] = [-camera[0] / length, -camera[2] / length];
  const across = (dz * fx - dx * fz) / Math.max(dx * fx + dz * fz, 1);
  return across < (TEXT_SIDE.from + TEXT_SIDE.to) / 2;
}

/** Keeps a moving row of lamps endless: they come round again far off, in the fog. */
function wrap(x: number) {
  const length = LIGHTS_PER_SIDE * LIGHT_SPACING;
  return ((((x + length / 2) % length) + length) % length) - length / 2;
}

export type Lamps = { positions: Float32Array; scales: Float32Array; diameters: Float32Array };

export function createLamps(): Lamps {
  const count = LIGHTS_PER_SIDE * 2;
  return { positions: new Float32Array(count * 3), scales: new Float32Array(count), diameters: new Float32Array(count) };
}

/** Lamp positions and sizes after `travel`, seen from `camera`, written into `lamps`. Hidden lamps get size 0. */
export function placeLamps(lamps: Lamps, travel: number, camera: number[], hideText: boolean, haloSize: number) {
  for (let i = 0; i < lamps.scales.length; i++) {
    const x = wrap((Math.floor(i / 2) - LIGHTS_PER_SIDE / 2) * LIGHT_SPACING + travel);
    const z = (i % 2 ? 1 : -1) * LIGHT_Z;
    lamps.positions[i * 3] = x;
    lamps.positions[i * 3 + 1] = GROUND_Y + 0.5;
    lamps.positions[i * 3 + 2] = z;
    // Far lamps grow a little so they stay visible points instead of flickering away.
    const scale = Math.max(1, Math.hypot(x - camera[0], z - camera[2]) / 230);
    lamps.scales[i] = hideText && behindText(x, z, camera) ? 0 : scale;
    lamps.diameters[i] = lamps.scales[i] * (3 + 4 * haloSize);
  }
  return lamps;
}

const dummy = new Object3D();

export function setLamps(mesh: InstancedMesh, { positions, scales }: Lamps) {
  for (let i = 0; i < scales.length; i++) {
    dummy.position.fromArray(positions, i * 3);
    dummy.scale.setScalar(scales[i]);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}
