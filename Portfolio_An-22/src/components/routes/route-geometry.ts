/** The three curves of the map and the places along them. Plain maths, so the server draws the stops too. */
import type { RouteSlug } from "../../content/routes.ts";

export const MAP = { width: 700, height: 720, zero: { x: 70, y: 650 } };

type Cubic = readonly [number, number, number, number, number, number, number, number];

// Two cubic pieces per route, both leaving "zero"; the second continues the first smoothly.
const CURVES: Record<RouteSlug, Cubic[]> = {
  se: [[70, 650, 70, 480, 60, 330, 170, 240], [170, 240, 280, 150, 400, 190, 470, 60]],
  cs: [[70, 650, 190, 560, 210, 430, 340, 420], [340, 420, 470, 410, 560, 400, 630, 230]],
  en: [[70, 650, 230, 680, 330, 560, 440, 590], [440, 590, 550, 620, 600, 640, 660, 500]],
};

export const pathOf = (slug: RouteSlug) =>
  CURVES[slug].map(([x0, y0, ...rest], index) => `${index ? "" : `M${x0} ${y0}`}C${rest.join(" ")}`).join("");

const STEPS = 100;

function measure(curves: Cubic[]) {
  const points: { x: number; y: number; length: number }[] = [];
  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of curves) {
    for (let step = points.length ? 1 : 0; step <= STEPS; step++) {
      const t = step / STEPS;
      const u = 1 - t;
      const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      const x = a * x0 + b * x1 + c * x2 + d * x3;
      const y = a * y0 + b * y1 + c * y2 + d * y3;
      const last = points.at(-1);
      points.push({ x, y, length: last ? last.length + Math.hypot(x - last.x, y - last.y) : 0 });
    }
  }
  return points;
}

const MEASURED = { se: measure(CURVES.se), cs: measure(CURVES.cs), en: measure(CURVES.en) };

/** The point at a share (0 to 1) of the route's length, and the heading there in degrees. */
export function pointAt(slug: RouteSlug, share: number) {
  const points = MEASURED[slug];
  const target = Math.min(Math.max(share, 0), 1) * points[points.length - 1].length;
  let index = 1;
  while (index < points.length - 1 && points[index].length < target) index++;
  const from = points[index - 1];
  const to = points[index];
  const along = Math.min(Math.max((target - from.length) / (to.length - from.length || 1), 0), 1);
  return {
    x: from.x + (to.x - from.x) * along,
    y: from.y + (to.y - from.y) * along,
    angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI,
  };
}

/** Where the stops sit: spread over the whole route, the last one at its end. A lone stop sits halfway. */
export const stopShares = (count: number) =>
  Array.from({ length: count }, (_, index) => (count === 1 ? 0.5 : 1 - (0.92 * (count - 1 - index)) / (count - 1)));
