import { joinPrimitives } from "@gltf-transform/functions";

/** Triangles of a primitive grouped into connected parts (vertices welded by position). */
export function connectedParts(prim) {
  const position = prim.getAttribute("POSITION");
  const indices = prim.getIndices().getArray();
  const welded = new Map();
  const parent = [];
  const vertex = Array.from({ length: position.getCount() }, (_, i) => {
    const key = position.getElement(i, []).map((v) => Math.round(v * 1000)).join();
    if (!welded.has(key)) welded.set(key, parent.push(parent.length) - 1);
    return welded.get(key);
  });
  const find = (a) => {
    while (parent[a] !== a) a = parent[a] = parent[parent[a]];
    return a;
  };
  for (let t = 0; t < indices.length; t += 3) {
    for (const k of [1, 2]) parent[find(vertex[indices[t + k]])] = find(vertex[indices[t]]);
  }

  const parts = new Map();
  for (let t = 0; t < indices.length; t += 3) {
    const id = find(vertex[indices[t]]);
    if (!parts.has(id)) parts.set(id, { indices: [], min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
    const part = parts.get(id);
    for (const i of [indices[t], indices[t + 1], indices[t + 2]]) {
      part.indices.push(i);
      position.getElement(i, []).forEach((v, axis) => {
        part.min[axis] = Math.min(part.min[axis], v);
        part.max[axis] = Math.max(part.max[axis], v);
      });
    }
  }
  return [...parts.values()].map((part) => ({
    ...part,
    prim,
    triangles: part.indices.length / 3,
    center: part.min.map((v, axis) => (v + part.max[axis]) / 2),
  }));
}

/** Copy of the listed vertices as a new primitive, positions relative to `origin`. */
export function extract(doc, prim, indices, origin) {
  const remap = new Map();
  const newIndices = indices.map((i) => remap.get(i) ?? remap.set(i, remap.size).get(i));
  const out = doc.createPrimitive().setMaterial(prim.getMaterial());
  for (const semantic of prim.listSemantics()) {
    const source = prim.getAttribute(semantic);
    const array = new Float32Array(remap.size * source.getElementSize());
    for (const [from, to] of remap) {
      const element = source.getElement(from, []);
      if (semantic === "POSITION") element.forEach((v, axis) => (element[axis] = v - origin[axis]));
      array.set(element, to * element.length);
    }
    out.setAttribute(semantic, doc.createAccessor().setType(source.getType()).setArray(array));
  }
  return out.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(newIndices)));
}

/** Removes the triangles of `used` from their primitives. `all` must hold every part of those primitives. */
export function removeParts(doc, all, used) {
  for (const prim of new Set(used.map((p) => p.prim))) {
    const dropped = new Set(used.filter((p) => p.prim === prim).map((p) => p.indices));
    const kept = all.filter((p) => p.prim === prim && !dropped.has(p.indices)).flatMap((p) => p.indices);
    prim.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(kept)));
  }
}

/** A named node at `origin` holding `primitives` (already relative to it), one per material. */
export function addPivot(doc, parent, name, origin, primitives) {
  const mesh = doc.createMesh(name);
  for (const material of new Set(primitives.map((p) => p.getMaterial()))) {
    const same = primitives.filter((p) => p.getMaterial() === material);
    mesh.addPrimitive(same.length > 1 ? joinPrimitives(same) : same[0]);
    if (same.length > 1) same.forEach((p) => p.dispose());
  }
  // Pivot node stays untouched; quantization only rewrites the child's transform.
  const pivot = doc.createNode(name).setTranslation(origin);
  pivot.addChild(doc.createNode(`${name}-mesh`).setMesh(mesh));
  parent.addChild(pivot);
}
