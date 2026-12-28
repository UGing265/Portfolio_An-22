// The livery, painted over the source model's own texture atlas. Change the colours here and run `npm run model`.
// Source space: Z up, nose towards -X, +Y is the right wing.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { each, mask, mix, paint, SIZE, triangles, UNIT } from "./atlas-canvas.mjs";
import { greyHatches, HATCH, redSpinners, SPINNER } from "./repaint-parts.mjs";

const COBALT = [31, 63, 143]; // --color-cobalt
const RED = [217, 43, 58];
const WHITE = [233, 235, 236];
const GREY = [190, 194, 198]; // below the stripe
const WING_TOP = [186, 191, 196];
const WING_UNDER = [134, 141, 150]; // the scene's lights add the shade
const BLACK = [12, 14, 18];
const DARK = [28, 34, 46]; // windows and lettering
const FLAG_RED = [204, 26, 34];
const GOLD = [255, 208, 46];
const FONT = fileURLToPath(new URL("fonts/SairaExtraCondensed-Bold.ttf", import.meta.url));

/**
 * The cobalt stripe on the side view, [x, z]: from under the cockpit, level above the cabin windows to a sharp
 * point behind the wing; a second line starts a little ahead of the point, just above it, and runs on to the tail.
 * White above, grey below.
 */
const STRIPE = [[-25.8, -0.9], [-23, -1.45], [11, -1.45], [9.5, -0.95], [27.5, 1.2]];
const [NOSE, , POINT, STEP, TAIL] = STRIPE;
const along = (x, [x0, z0], [x1, z1]) => z0 + ((x - x0) / (x1 - x0)) * (z1 - z0);

const white = (x, z) => {
  if (x < NOSE[0]) return false; // the nose cone is plain grey
  if (x < STRIPE[1][0]) return z > along(x, NOSE, STRIPE[1]);
  const climbed = x > STEP[0] && z > along(x, STEP, TAIL);
  const beforeStep = x < Math.max(STEP[0], Math.min(POINT[0], along(z, [POINT[1], POINT[0]], [STEP[1], STEP[0]])));
  return climbed || (z > POINT[1] && beforeStep);
};

/** Whether (x, z) is within `half` of the stripe's path. */
const onStripe = (x, z, half) =>
  STRIPE.slice(1).some(([x1, z1], i) => {
    const [x0, z0] = STRIPE[i];
    const t = Math.min(1, Math.max(0, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2)));
    return Math.hypot(x - x0 - t * (x1 - x0), z - z0 - t * (z1 - z0)) < half;
  });
// Behind the wing, just below the point of the step, where the real one carries its registration.
const WORD = { text: "SHIRORU", x: 6, top: -1.95, height: 0.85 };
// Large under the left wing, tops of the letters towards the tail: read from below as it flies away overhead.
const UNDER = { from: -27.5, to: -15.5 };
const FLAG = { hoist: 21.25, width: 1.8, top: 4.85, height: 1 };

// Hammer, sickle and star, in a flag 180 by 100 whose hoist is on the left: only the first 72 across is used.
const EMBLEM = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="500" viewBox="0 0 72 100">
  <rect width="72" height="100" fill="black"/>
  <g stroke="white" fill="none">
    <path d="M34 31C58 31 64 66 40 69C34 70 30 67 27 63" stroke-width="5.5"/>
    <path d="M27 63L17 74" stroke-width="7"/>
    <path d="M55 73L26 43" stroke-width="5.5"/>
    <path d="M19 47L33 34" stroke-width="10"/>
  </g>
  <path fill="white" d="M36 6l2.4 7h7.4l-6 4.5 2.3 7.1-6.1-4.4-6.1 4.4 2.3-7.1-6-4.5h7.4z"/>
</svg>`;

const blue = ([r, , b]) => b - r > 30;

export async function repaint(doc) {
  const texture = doc.getRoot().listMaterials().find((m) => m.getName() === "DefaultWhite").getBaseColorTexture();
  redSpinners(doc);
  const pixels = await sharp(texture.getImage()).resize(SIZE, SIZE).removeAlpha().raw().toBuffer();
  const word = await mask(sharp({ text: { text: WORD.text, font: "Saira Extra Condensed Bold", fontfile: FONT, dpi: 1200 } }));
  const emblem = await mask(sharp(Buffer.from(EMBLEM)));
  const all = triangles(doc);
  const body = all.filter((t) => t.node === "Object_9");
  assert.ok(body.length > 1000, "expected the fuselage in Object_9");

  each(pixels, [0, 0, 1024, 1024], (pixel) => blue(pixel) && COBALT);
  each(pixels, [SPINNER.u - 30, SPINNER.v - 20, SPINNER.u + 30, SPINNER.v + 20], () => RED);
  each(pixels, [HATCH.u - 20, HATCH.v - 20, HATCH.u + 20, HATCH.v + 20], () => GREY);

  // Rudders: panel rows with seams, so that they are not flat plastic up close. The old flags go.
  each(pixels, [0, 128, 240, 470], (pixel, row) => {
    if (pixel[0] - pixel[2] > 80) return WHITE;
    if (!blue(pixel)) return;
    const seam = row % 22 < 1;
    return COBALT.map((v) => v * (seam ? 0.7 : Math.floor(row / 22) % 2 ? 1.07 : 0.96));
  });

  // Fuselage: white all over, then everything else placed on the aircraft itself.
  each(pixels, [0, 740, 1024, 1024], ([r, g, b]) => r + g + b >= 150 && WHITE);
  const length = WORD.height * word.aspect;
  // Panel seams and a little wear, so that it is not plastic.
  const worn = (color, x, z) => {
    const seam = (x + 30) % 2.4 < 0.05 || (z + 6) % 1.7 < 0.04;
    const wear = 1 + 0.025 * Math.sin(x * 3.1 + Math.sin(z * 5.3)) * Math.sin(z * 2.3 + x * 0.7) - (seam ? 0.09 : 0);
    return color.map((v) => Math.min(255, v * wear));
  };
  paint(pixels, body, ([x, y, z], { at: [a, b, c] }) => {
    // The stripe and the white belong to the sides and the top; what faces the ground is grey.
    const [u, v] = [b, c].map((p) => p.map((value, axis) => value - a[axis]));
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const under = normal[2] < -0.8 * Math.hypot(...normal);
    if (!under && onStripe(x, z, 0.13)) return COBALT;
    if (!under && onStripe(x, z + 0.27, 0.06)) return RED;
    const side = Math.abs(y) > 2.5; // the wheel fairings stand out from the body
    // One straight line along each fairing. The model has no intake, so none is painted.
    if (side && x > -12.4 && x < 4 && Math.abs(z + 3.65) < 0.09) return COBALT;
    // From either side the word reads from left to right.
    const run = y > 0 ? WORD.x + length - x : x - WORD.x;
    const ink = Math.abs(y) > 0.5 ? word.at(run / length, (WORD.top - z) / WORD.height) : 0;
    // The belly darkens a little towards the rear.
    const grey = GREY.map((v) => v * (1 - 0.1 * Math.min(1, Math.max(0, x / 20))));
    return worn(mix(!under && white(x, z) ? WHITE : grey, DARK, ink), x, z);
  });

  // Doors and panels set into the body share its part of the atlas: the same grey.
  const panels = all.filter(
    ({ node, uv, at }) =>
      node !== "Object_9" &&
      (uv.every(([, v]) => v > 750 * UNIT) || (uv.every(([, v]) => v > 130 * UNIT) && at.every(([, y, z]) => Math.abs(y) < 4.5 && z < -2.5))),
  );
  paint(pixels, panels, ([x, , z]) => worn(GREY, x, z));

  // Nacelles: white on top, grey below, a thin cobalt line between.
  const nacelles = all.filter((t) => t.node === "Object_21");
  assert.ok(nacelles.length > 1000, "expected the engine nacelles");
  paint(pixels, nacelles, ([x, , z]) => (Math.abs(z + 0.45) < 0.07 ? COBALT : worn(z > -0.45 ? WHITE : GREY, x, z)));

  // Wings and tailplane: light above, darker below.
  const flat = all.filter(({ node, at }) => node !== "Object_9" && at.every(([x, y, z]) => Math.abs(y) > 1.9 && ((x > -8 && x < 1 && z > -0.6 && z < 1.5) || (x > 20 && z > 1.3 && z < 2 && Math.abs(y) < 10))));
  assert.ok(flat.length > 500, "expected the wings and tailplane");
  // The lettering sits midway between the leading and trailing edge at its two ends.
  const chord = (y) => {
    const cut = flat.flatMap(({ at }) =>
      at.flatMap((a, i) => {
        const b = at[(i + 1) % 3];
        return (a[1] - y) * (b[1] - y) < 0 ? [a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])] : [];
      }),
    );
    assert.ok(cut.length > 1, "no wing to letter");
    return (Math.min(...cut) + Math.max(...cut)) / 2;
  };
  const [outer, inner] = [chord(UNDER.from), chord(UNDER.to)];
  const tall = (UNDER.to - UNDER.from) / word.aspect;
  paint(pixels, flat, ([x, y], { at: [a, b, c] }) => {
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    const seam = Math.abs(y) % 3.2 < 0.07 ? 0.9 : 1;
    const run = (y - UNDER.from) / (UNDER.to - UNDER.from);
    const middle = outer + run * (inner - outer);
    const ink = !up && y < 0 ? word.at(run, (middle + tall / 2 - x) / tall) : 0;
    return mix(up ? WING_TOP : WING_UNDER, BLACK, ink).map((v) => v * seam);
  });

  // The flag on the outer face of each fin, its hoist towards the nose.
  const fins = all.filter((t) => t.at.every(([x, y]) => x > 19 && Math.abs(y) > 6.5 && Math.abs(y) < 7.5));
  paint(pixels, fins, ([x, y, z], { at }) => {
    const [a, b, c] = at;
    const outward = ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) * y > 0;
    const h = ((x - FLAG.hoist) / FLAG.width) * 180;
    const t = (FLAG.top - z) / FLAG.height;
    if (!outward || h < 0 || h > 180 || t < 0 || t > 1) return;
    // The emblem is never mirrored, whichever side the hoist is seen on.
    return mix(FLAG_RED, GOLD, h < 72 ? emblem.at((y > 0 ? 72 - h : h) / 72, t) : 0);
  });

  // Last: the painting above still reads their old place in the atlas.
  greyHatches(doc);

  texture.setImage(await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 3 } }).png().toBuffer()).setMimeType("image/png");
  return pixels;
}
