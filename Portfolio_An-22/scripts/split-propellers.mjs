// Cuts the An-22 propellers out of the airframe meshes, by connected geometry and position.
// Source space: Z up, nose towards -X, +Y is the right wing.
import assert from "node:assert/strict";
import { addPivot, connectedParts, extract, removeParts } from "./mesh-parts.mjs";

const MIXED_NODES = /^Object_(16|17|18|19|20)$/;
const TRIANGLES = { blade: 104, root: 320, spinner: 416 };

/** Removes propeller triangles from the airframe and adds eight pivot nodes under `parent`. */
export function splitPropellers(doc, parent) {
  const parts = doc
    .getRoot()
    .listNodes()
    .filter((node) => MIXED_NODES.test(node.getName()))
    .flatMap((node) => node.getMesh().listPrimitives())
    .flatMap(connectedParts);

  // One spinner per engine marks the propeller axis.
  const spinners = parts.filter((p) => p.triangles === TRIANGLES.spinner && p.center[0] < -11);
  assert.equal(spinners.length, 4, "expected four engine spinners");

  const propellers = new Map();
  const used = [];
  for (const part of parts) {
    const [x, y, z] = part.center;
    if (x < -12.2 || x > -10.2 || !Object.values(TRIANGLES).includes(part.triangles)) continue;
    const spinner = spinners.find((s) => Math.hypot(y - s.center[1], z - s.center[2]) < 2.5);
    if (!spinner) continue;
    // Front propeller sits inside the spinner's length, rear one behind it.
    const front = x < spinner.max[0] - 0.1;
    const side = spinner.center[1] > 0 ? "right" : "left";
    const slot = Math.abs(spinner.center[1]) > 10 ? "outer" : "inner";
    const name = `prop-${side}-${slot}-${front ? "front" : "rear"}`;
    if (!propellers.has(name)) propellers.set(name, { name, axis: spinner.center, parts: [] });
    propellers.get(name).parts.push(part);
    used.push(part);
  }

  assert.equal(propellers.size, 8, "expected eight propellers");
  for (const { name, parts: own } of propellers.values()) {
    const count = (kind) => own.filter((p) => p.triangles === TRIANGLES[kind]).length;
    assert.deepEqual(
      [count("blade"), count("root"), count("spinner")],
      [4, 4, name.endsWith("front") ? 1 : 0],
      `unexpected parts in ${name}`,
    );
  }

  const built = [...propellers.values()].map(({ name, axis, parts: own }) => {
    const planeX = own.reduce((sum, p) => sum + (p.triangles === TRIANGLES.blade ? p.center[0] : 0), 0) / 4;
    const origin = [planeX, axis[1], axis[2]];
    const primitives = own.map((p) => extract(doc, p.prim, p.indices, origin));
    return { name, origin, primitives };
  });

  removeParts(doc, parts, used);
  for (const { name, origin, primitives } of built) addPivot(doc, parent, name, origin, primitives);
}
