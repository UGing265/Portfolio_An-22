// Painting on the model's texture atlas, by place in the atlas or by place on the aircraft.

export const SIZE = 2048; // twice the source's: clean stripe edges and readable lettering
export const UNIT = SIZE / 1024; // coordinates given to `each` are the source atlas's

/** A greyscale mask and how much of it is white at (u, v), both 0 to 1. */
export async function mask(image) {
  const { data, info } = await image.extractChannel(0).raw().toBuffer({ resolveWithObject: true });
  const at = (u, v) => (u < 0 || v < 0 || u >= 1 || v >= 1 ? 0 : data[Math.floor(v * info.height) * info.width + Math.floor(u * info.width)] / 255);
  return { at, aspect: info.width / info.height };
}

export const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

/** Every triangle of the painted material: its corners in the atlas and on the aircraft. */
export function triangles(doc) {
  const all = [];
  for (const node of doc.getRoot().listNodes()) {
    for (const prim of node.getMesh()?.listPrimitives() ?? []) {
      if (prim.getMaterial().getName() !== "DefaultWhite") continue;
      const uv = prim.getAttribute("TEXCOORD_0");
      const position = prim.getAttribute("POSITION");
      const indices = prim.getIndices().getArray();
      for (let i = 0; i < indices.length; i += 3) {
        const corner = [indices[i], indices[i + 1], indices[i + 2]];
        all.push({ node: node.getName(), uv: corner.map((k) => uv.getElement(k, []).map((v) => v * SIZE)), at: corner.map((k) => position.getElement(k, [])) });
      }
    }
  }
  return all;
}

/**
 * Paints the atlas where `list` lies on it, by place on the aircraft: `color(point, triangle)` gives a colour,
 * or nothing to leave the atlas as it is. Nine samples a pixel, so that edges stay smooth.
 */
export function paint(pixels, list, color) {
  const sum = new Float32Array(SIZE * SIZE * 3);
  const count = new Uint8Array(SIZE * SIZE);
  for (const triangle of list) {
    const [a, b, c] = triangle.uv;
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-6) continue;
    const range = (k) => [Math.max(0, Math.floor(Math.min(a[k], b[k], c[k]))), Math.min(SIZE - 1, Math.ceil(Math.max(a[k], b[k], c[k])))];
    const [left, right] = range(0);
    const [top, bottom] = range(1);
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        for (let n = 0; n < 9; n++) {
          const px = x + ((n % 3) + 0.5) / 3;
          const py = y + (Math.floor(n / 3) + 0.5) / 3;
          const s = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / area;
          const t = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / area;
          if (s < -1e-3 || t < -1e-3 || s + t > 1.001) continue;
          const i = y * SIZE + x;
          const point = triangle.at[0].map((v, axis) => v + s * (triangle.at[1][axis] - v) + t * (triangle.at[2][axis] - v));
          const found = color(point, triangle);
          if (!found || count[i] === 255) continue;
          count[i]++;
          for (let k = 0; k < 3; k++) sum[i * 3 + k] += found[k];
        }
      }
    }
  }
  for (let i = 0; i < count.length; i++) {
    // The nose's black stays black.
    if (!count[i] || pixels[i * 3] + pixels[i * 3 + 1] + pixels[i * 3 + 2] < 150) continue;
    for (let k = 0; k < 3; k++) pixels[i * 3 + k] = sum[i * 3 + k] / count[i];
  }
}

/** Every pixel inside a rectangle of the source atlas, given to `color(pixel, row)` to change. */
export function each(pixels, [left, top, right, bottom], color) {
  for (let y = top * UNIT; y < bottom * UNIT; y++) {
    for (let x = left * UNIT; x < right * UNIT; x++) {
      const i = (y * SIZE + x) * 3;
      const next = color([pixels[i], pixels[i + 1], pixels[i + 2]], y / UNIT);
      if (next) pixels.set(next.map(Math.round), i);
    }
  }
}

