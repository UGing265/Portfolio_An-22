import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { MathUtils, Vector3 } from "three";
import type { ViewId } from "@/content/explore";
import { FlightScene, FRAME_RATES, MAX_DPR } from "../flight/flight-scene";
import { CAMERA_POSITION } from "../flight/framing";
import type { Look } from "../flight/looks";
import { ahead, FORWARD, GROUND_Y } from "../flight/scene-constants";

// Limits. The camera stays inside the sky dome (radius 1000) and the near hills (700),
// above the ground, and in front of the building row, whose backs are blank boxes.
const MAX_DISTANCE = 220;
const MAX_TARGET_RADIUS = 170;
const MAX_TARGET_HEIGHT = 15;
const AIRCRAFT_RADIUS = 34; // no closer to its middle, or the camera ends up inside it
const MAX_CAMERA_RADIUS = 600;
const MAX_DEPTH = 390; // along FORWARD from the landing camera; the buildings stand at 430

const [terminalX, terminalZ] = ahead(300, 50);
const [gateX, gateZ] = ahead(200, 25);

/** Camera position and the point it looks at. Nose of the aircraft points to -x. */
const VIEWS: Record<ViewId, { from: [number, number, number]; to: [number, number, number] }> = {
  all: { from: [-112, 26, 114], to: [0, -2, 0] },
  plane: { from: [-52, 8, 50], to: [0, -1, 0] },
  cockpit: { from: [-44, 4, 14], to: [-23, 0, 0] },
  terminal: { from: [gateX, 10, gateZ], to: [terminalX, GROUND_Y + 12, terminalZ] },
  runway: { from: [-135, 3, -6], to: [0, -1, 0] },
};

function holdInside(p: Vector3, radius: number) {
  const length = Math.hypot(p.x, p.z);
  if (length > radius) p.set((p.x * radius) / length, p.y, (p.z * radius) / length);
}

/** Orbit controls plus the glide between the named views. */
function ViewRig({ view, still }: { view: { id: ViewId }; still: boolean }) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const get = useThree((state) => state.get);
  const goal = useRef<{ from: Vector3; to: Vector3 } | null>(null);
  const started = useRef(false);
  const unclamped = useRef(new Vector3());

  useEffect(() => {
    const { camera, size } = get();
    const from = new Vector3(...VIEWS[view.id].from);
    const to = new Vector3(...VIEWS[view.id].to);
    // Tall screens see little sideways, so they stand further back.
    const back = Math.max(1, (1.2 * size.height) / size.width);
    from.sub(to).multiplyScalar(back).clampLength(0, MAX_DISTANCE).add(to);
    goal.current = { from, to };
    // Jump on arrival and when motion is reduced.
    if (!started.current || still) {
      camera.position.copy(from);
      controls.current?.target.copy(to);
      controls.current?.update();
      goal.current = null;
    }
    started.current = true;
  }, [view, still, get]);

  useFrame(({ camera }, delta) => {
    const orbit = controls.current;
    if (!orbit) return;
    if (goal.current) {
      const t = 1 - Math.exp(-4 * Math.min(delta, 0.05));
      camera.position.lerp(goal.current.from, t);
      orbit.target.lerp(goal.current.to, t);
      const arrived = camera.position.distanceTo(goal.current.from) < 0.3 && orbit.target.distanceTo(goal.current.to) < 0.3;
      if (arrived) goal.current = null;
    }
    unclamped.current.copy(orbit.target);
    holdInside(orbit.target, MAX_TARGET_RADIUS);
    orbit.target.y = MathUtils.clamp(orbit.target.y, GROUND_Y, MAX_TARGET_HEIGHT);
    // The camera moves back with the target, so a pan stops at the limit instead of turning.
    camera.position.add(orbit.target).sub(unclamped.current);
    holdInside(camera.position, MAX_CAMERA_RADIUS);
    camera.position.y = Math.max(camera.position.y, GROUND_Y + 2);
    const depth =
      (camera.position.x - CAMERA_POSITION[0]) * FORWARD[0] + (camera.position.z - CAMERA_POSITION[2]) * FORWARD[1];
    const beyond = depth - MAX_DEPTH;
    if (beyond > 0) {
      camera.position.x -= FORWARD[0] * beyond;
      camera.position.z -= FORWARD[1] * beyond;
    }
    // Not during a glide, which may have to pass over the aircraft.
    if (!goal.current && camera.position.length() < AIRCRAFT_RADIUS) camera.position.setLength(AIRCRAFT_RADIUS);
    camera.lookAt(orbit.target);
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping={!still}
      minDistance={8}
      maxDistance={MAX_DISTANCE}
      // Never tilted past the horizon leaving the screen (half the 40 degree view): dark ground alone is a black screen.
      minPolarAngle={Math.PI * 0.42}
      maxPolarAngle={Math.PI * 0.56}
      // The visitor takes over from a glide.
      onStart={() => (goal.current = null)}
    />
  );
}

const noTurn = () => 0;

type ExploreCanvasProps = { look: Look; view: { id: ViewId }; still: boolean; onReady: () => void; onFail: () => void };

export default function ExploreCanvas({ look, view, still, onReady, onFail }: ExploreCanvasProps) {
  const [slow, setSlow] = useState(false);

  return (
    <>
    <Canvas
      shadows="percentage"
      dpr={slow ? 1 : [1, MAX_DPR]}
      camera={{ position: VIEWS.all.from, fov: 40, near: 1, far: 2500 }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", () => {
          if (gl.domElement.isConnected) onFail();
        })
      }
    >
      <PerformanceMonitor bounds={FRAME_RATES} onDecline={() => setSlow(true)} />
      <ViewRig view={view} still={still} />
      <FlightScene look={look} still={still} step={noTurn} onReady={onReady} />
    </Canvas>
    <div className="vignette" />
    </>
  );
}
