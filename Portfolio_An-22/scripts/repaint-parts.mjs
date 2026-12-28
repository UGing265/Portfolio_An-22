// Small parts moved to their own patch of the atlas, so that they take a colour their neighbours do not.
import assert from "node:assert/strict";
import { connectedParts, extract } from "./mesh-parts.mjs";

export const SPINNER = { u: 900, v: 40, triangles: 416 }; // a free patch of the atlas, painted red for the spinners

// Hatches under the belly share their part of the atlas with the white side of the body.
export const HATCH = { u: 985, v: 40, triangles: 122 };

export function greyHatches(doc) {
  const hatch = (p) => p[2] < -4.6 && Math.abs(p[1]) < 2.3 && p[0] > -16 && p[0] < -1;
  let found = 0;
  for (const node of doc.getRoot().listNodes()) {
    if (node.getName() !== "Object_9") continue;
    for (const prim of node.getMesh().listPrimitives()) {
      const position = prim.getAttribute("POSITION");
      const [own, rest] = [[], []];
      const indices = prim.getIndices().getArray();
      for (let i = 0; i < indices.length; i += 3) {
        const triangle = [...indices.slice(i, i + 3)];
        (triangle.every((v) => hatch(position.getElement(v, []))) ? own : rest).push(...triangle);
      }
      if (!own.length) continue;
      found += own.length / 3;
      // A copy of its vertices, so that the neighbours keep their place in the atlas.
      const grey = extract(doc, prim, own, [0, 0, 0]);
      const uv = grey.getAttribute("TEXCOORD_0");
      for (let i = 0; i < uv.getCount(); i++) uv.setElement(i, [HATCH.u / 1024, HATCH.v / 1024]);
      prim.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(rest)));
      node.getMesh().addPrimitive(grey);
    }
  }
  assert.equal(found, HATCH.triangles, "expected the belly hatches");
}

/** Spinners take their colour from the red patch. */
export function redSpinners(doc) {
  let found = 0;
  for (const node of doc.getRoot().listNodes()) {
    for (const prim of node.getMesh()?.listPrimitives() ?? []) {
      if (prim.getMaterial().getName() !== "DefaultWhite") continue;
      const uv = prim.getAttribute("TEXCOORD_0");
      for (const part of connectedParts(prim)) {
        if (part.triangles !== SPINNER.triangles || part.center[0] > -11) continue;
        found++;
        for (const i of new Set(part.indices)) uv.setElement(i, [SPINNER.u / 1024, SPINNER.v / 1024]);
      }
    }
  }
  assert.equal(found, 4, "expected four spinners");
}
