import { ContactShadows } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { PerspectiveCamera } from "three";
import { An22Model } from "./an-22-model";
import { Runway } from "./runway";
import { GROUND_Y } from "./scene-constants";
import { SkyEnvironment } from "./sky-environment";

// Front three-quarter view: the nose points to -X.
const CAMERA_POSITION: [number, number, number] = [-108, 13, 110];
const HALF_WIDTH_TAN = 0.19; // horizontal field of view, the same at every size

/** Keeps the horizontal framing fixed, so the static image (object-fit: cover) lines up. */
function Framing() {
  const get = useThree((state) => state.get);
  const { width, height } = useThree((state) => state.size);

  useLayoutEffect(() => {
    const { camera } = get();
    if (!(camera instanceof PerspectiveCamera) || !height) return;
    camera.fov = (Math.atan((HALF_WIDTH_TAN * height) / width) * 360) / Math.PI;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [get, width, height]);

  return null;
}

/** False while the canvas is scrolled away or the tab is hidden. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    let intersecting = true;
    const update = () => setOnScreen(intersecting && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    if (ref.current) observer.observe(ref.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);

  return onScreen;
}

type FlightCanvasProps = { step: (delta: number) => number; onReady: () => void; onFail: () => void };

export default function FlightCanvas({ step, onReady, onFail }: FlightCanvasProps) {
  const container = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(container);
  const [maxDpr] = useState(() => (window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches ? 1.5 : 2));

  return (
    <div ref={container} className="absolute inset-0">
      <Canvas
        flat
        dpr={[1, maxDpr]}
        frameloop={onScreen ? "always" : "never"}
        camera={{ position: CAMERA_POSITION, near: 5, far: 2000 }}
        // R3F sets touch-action none on its wrapper; vertical swipes must scroll the page.
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener("webglcontextlost", () => {
            // Unmounting forces a context loss too; only a canvas still on the page has failed.
            if (gl.domElement.isConnected) onFail();
          })
        }
      >
        <Framing />
        <SkyEnvironment />
        <Runway />
        <Suspense fallback={null}>
          <An22Model step={step} onReady={onReady} />
          <ContactShadows position={[0, GROUND_Y, 0]} scale={80} far={14} blur={2.2} opacity={0.6} resolution={512} />
        </Suspense>
      </Canvas>
    </div>
  );
}
