// The source An-22 has its landing gear retracted. This lowers the wheels and adds struts.
// Source space: Z up, nose towards -X, +Y is the right wing.
import assert from "node:assert/strict";
import { addPivot, connectedParts, extract, removeParts } from "./mesh-parts.mjs";

const GEAR_NODES = /^Object_(1[0-6]|20)$/;
const TYRE_TRIANGLES = 1600;
// Just under the closed main gear doors (lowest hull point, -5.25), one main tyre down.
const TYRE_BOTTOM = -6.93;
// Strut tops, inside the hull.
const MAIN_TOP = -4.4;
const NOSE_TOP = -4.1;

/** An open tube from `from` to `to`; its ends are always hidden in a hub or the hull. */
function tube(doc, material, from, to, radius, sides = 12) {
  const axis = to.map((v, i) => v - from[i]);
  const length = Math.hypot(...axis);
  const [ax, ay, az] = axis.map((v) => v / length);
  // Two unit vectors at right angles to the axis.
  const u = Math.abs(az) < 0.9 ? [ay, -ax, 0] : [0, az, -ay];
  const uLength = Math.hypot(...u);
  u.forEach((_, i) => (u[i] /= uLength));
  const v = [ay * u[2] - az * u[1], az * u[0] - ax * u[2], ax * u[1] - ay * u[0]];

  const positions = [];
  const normals = [];
  const indices = [];
  for (let side = 0; side < sides; side++) {
    const angle = (side / sides) * Math.PI * 2;
    const normal = u.map((c, i) => c * Math.cos(angle) + v[i] * Math.sin(angle));
    for (const end of [from, to]) {
      positions.push(...end.map((c, i) => c + normal[i] * radius));
      normals.push(...normal);
    }
    const a = side * 2;
    const b = ((side + 1) % sides) * 2;
    indices.push(a, b, b + 1, a, b + 1, a + 1);
  }
  const accessor = (type, array) => doc.createAccessor().setType(type).setArray(array);
  return doc
    .createPrimitive()
    .setMaterial(material)
    .setAttribute("POSITION", accessor("VEC3", new Float32Array(positions)))
    .setAttribute("NORMAL", accessor("VEC3", new Float32Array(normals)))
    .setIndices(accessor("SCALAR", new Uint32Array(indices)));
}

/** One twin-wheel leg: two tyres moved down, an axle between them and a strut up into the hull. */
function leg(doc, material, tyres, top, origin) {
  const x = (tyres[0].center[0] + tyres[1].center[0]) / 2;
  const y = (tyres[0].center[1] + tyres[1].center[1]) / 2;
  const radius = (tyres[0].max[2] - tyres[0].min[2]) / 2;
  const axle = TYRE_BOTTOM + radius;
  const local = (point) => point.map((v, i) => v - origin[i]);

  const wheels = tyres.map((tyre) => {
    const drop = TYRE_BOTTOM - tyre.min[2];
    return extract(doc, tyre.prim, tyre.indices, [origin[0], origin[1], origin[2] - drop]);
  });
  return [
    ...wheels,
    tube(doc, material, local([x, tyres[0].center[1], axle]), local([x, tyres[1].center[1], axle]), 0.13),
    tube(doc, material, local([x, y, axle]), local([x, y, top]), 0.18),
  ];
}

/** Adds the pivot nodes `gear-main-left`, `gear-main-right` and `gear-nose` under `parent`. */
export function extendGear(doc, parent) {
  const nodes = doc.getRoot().listNodes().filter((node) => GEAR_NODES.test(node.getName()));
  const parts = nodes.flatMap((node) => node.getMesh().listPrimitives()).flatMap(connectedParts);
  const tyres = parts.filter((p) => p.triangles === TYRE_TRIANGLES && p.center[2] < -3);

  const nose = tyres.filter((p) => p.center[0] < -20);
  assert.equal(nose.length, 2, "expected two nose wheels");

  // Three twin-wheel legs on each side, each leg being one pair at the same station.
  const main = tyres.filter((p) => p.center[0] > -8 && p.center[0] < 1);
  const sides = { left: main.filter((p) => p.center[1] < 0), right: main.filter((p) => p.center[1] > 0) };
  const legs = {};
  for (const [side, own] of Object.entries(sides)) {
    own.sort((a, b) => a.center[0] - b.center[0]);
    legs[side] = [own.slice(0, 2), own.slice(2, 4), own.slice(4)];
    assert.equal(own.length, 6, `expected three twin main wheels on the ${side}`);
    for (const [a, b] of legs[side]) {
      assert.ok(Math.abs(a.center[0] - b.center[0]) < 0.1, `main wheels not paired on the ${side}`);
    }
  }

  // What is left of the folded nose strut; the new strut replaces it.
  const folded = parts.filter((p) => [128, 320].includes(p.triangles) && p.center[0] < -20 && p.center[2] < -3);
  assert.equal(folded.length, 2, "expected the folded nose strut and axle");

  const material = doc
    .createMaterial("gear-strut")
    .setBaseColorFactor([0.22, 0.24, 0.27, 1])
    .setMetallicFactor(0.3)
    .setRoughnessFactor(0.55);

  const built = Object.entries(legs).map(([side, pairs]) => {
    const origin = [pairs[1][0].center[0], (pairs[1][0].center[1] + pairs[1][1].center[1]) / 2, MAIN_TOP];
    return [`gear-main-${side}`, origin, pairs.flatMap((pair) => leg(doc, material, pair, MAIN_TOP, origin))];
  });
  const noseOrigin = [nose[0].center[0], 0, NOSE_TOP];
  built.push(["gear-nose", noseOrigin, leg(doc, material, nose, NOSE_TOP, noseOrigin)]);

  removeParts(doc, parts, [...main, ...nose, ...folded]);
  for (const [name, origin, primitives] of built) addPivot(doc, parent, name, origin, primitives);
}
