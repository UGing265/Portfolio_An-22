/** Contour lines as on a map, drawn from a string: the same seed always gives the same picture. */

function random(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) + 0x6d2b79f5;
    return (state >>> 0) / 4294967296;
  };
}

/** A closed smooth line through the midpoints of `points`. */
function loop(points: [number, number][]) {
  const middle = (a: [number, number], b: [number, number]) => `${Math.round((a[0] + b[0]) / 2)} ${Math.round((a[1] + b[1]) / 2)}`;
  const curves = points.map((point, index) => `Q${Math.round(point[0])} ${Math.round(point[1])} ${middle(point, points[(index + 1) % points.length])}`);
  return `M${middle(points[points.length - 1], points[0])}${curves.join("")}Z`;
}

function draw(seed: string) {
  const next = random(seed);
  const thin: string[] = [];
  const strong: string[] = [];
  // Three hills, one in each third of the width. Rings of a hill share its shape, so they never cross.
  for (let hill = 0; hill < 3; hill++) {
    const x = hill * 400 + next() * 400;
    const y = 80 + next() * 590;
    const waves = [2, 3, 5].map((count) => ({ count, size: (0.5 + next()) * (0.3 / count), turn: next() * 2 * Math.PI }));
    const gap = 26 + next() * 22;
    for (let ring = 1; ring <= 11; ring++) {
      const points = Array.from({ length: 28 }, (_, step): [number, number] => {
        const angle = (step / 28) * 2 * Math.PI;
        const bulge = waves.reduce((sum, wave) => sum + wave.size * Math.sin(wave.count * angle + wave.turn), 1);
        return [x + Math.cos(angle) * ring * gap * bulge, y + Math.sin(angle) * ring * gap * bulge];
      });
      (ring % 4 === 0 ? strong : thin).push(loop(points));
    }
  }
  return { thin: thin.join(""), strong: strong.join("") };
}

export function ContourCover({ seed, className = "" }: { seed: string; className?: string }) {
  const { thin, strong } = draw(seed);
  return (
    <svg aria-hidden viewBox="0 0 1200 750" preserveAspectRatio="xMidYMid slice" className={`block size-full bg-night fill-none ${className}`}>
      <path d={thin} className="stroke-cobalt" strokeWidth="1.5" />
      <path d={strong} className="stroke-sky" strokeWidth="1.5" />
    </svg>
  );
}
