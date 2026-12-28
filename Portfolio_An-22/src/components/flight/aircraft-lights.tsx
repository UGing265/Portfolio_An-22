import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Points } from "three";
import { Halos } from "./halos";

// Measured on the model. The nose is -x, so the pilot's left is +z.
const TIP = 32.4;
const lamp = (color: string, size: number, ...points: number[][]) => ({
  color,
  positions: new Float32Array(points.flat()),
  diameters: new Float32Array(points.map(() => size)),
});
const STEADY = [
  lamp("#ff2a1f", 3.2, [-3.4, -0.4, TIP]),
  lamp("#1fff6a", 3.2, [-3.4, -0.4, -TIP]),
  lamp("#ffffff", 2.6, [29, 1.2, 0]),
];
const BEACONS = lamp("#ff2a1f", 4.5, [6, 1.3, 0], [0, -5.1, 0]);
const STROBES = lamp("#ffffff", 5.5, [-2.6, -0.3, TIP], [-2.6, -0.3, -TIP]);
/** Smallest a lamp is drawn, in pixels: far away it is what makes the aircraft noticeable. */
const MIN_PIXELS = 9;

/** Navigation lights, beacons and strobes: glows only, no light sources. Rides inside the aircraft's group. */
export function AircraftLights({ strength, still }: { strength: number; still?: boolean }) {
  const beacons = useRef<Points>(null);
  const strobes = useRef<Points>(null);
  const flashing = useMemo(() => !still, [still]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (beacons.current) beacons.current.visible = flashing && t % 1.1 < 0.14;
    // A short double blink, out of step with the beacons.
    const s = (t + 0.5) % 1.4;
    if (strobes.current) strobes.current.visible = flashing && (s < 0.06 || (s > 0.14 && s < 0.2));
  });

  return (
    <>
      {STEADY.map((light) => (
        <Halos key={light.positions.join()} {...light} strength={strength} minPixels={MIN_PIXELS} />
      ))}
      <Halos ref={beacons} {...BEACONS} strength={strength} minPixels={MIN_PIXELS} />
      <Halos ref={strobes} {...STROBES} strength={strength} minPixels={MIN_PIXELS} />
    </>
  );
}
