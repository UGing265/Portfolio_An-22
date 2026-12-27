import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { PerspectiveCamera } from "three";
import { FlightScene, FRAME_RATES, MAX_DPR } from "./flight-scene";
import { CAMERA_POSITION, VIEWS, WIDE_QUERY } from "./framing";
import { lookFromPage } from "./looks";

/** Crops the current view to the canvas like object-fit: cover (framing.ts). */
function Framing() {
  const get = useThree((state) => state.get);
  const { width, height } = useThree((state) => state.size);

  useLayoutEffect(() => {
    const { camera } = get();
    if (!(camera instanceof PerspectiveCamera) || !height) return;
    const { anchor, aspect, halfWidthTan } = window.matchMedia(WIDE_QUERY).matches ? VIEWS.wide : VIEWS.portrait;
    const halfWidth = halfWidthTan * Math.min(1, width / height / aspect);
    camera.fov = (Math.atan((halfWidth * height) / width) * 360) / Math.PI;
    camera.lookAt(0, 0, 0);
    // Shifts the projection so the aircraft sits at the anchor instead of the centre.
    camera.setViewOffset(width, height, (0.5 - anchor[0]) * width, (0.5 - anchor[1]) * height, width, height);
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
  const [look] = useState(lookFromPage);
  const [slow, setSlow] = useState(false);

  return (
    <div ref={container} className="absolute inset-0">
      <Canvas
        shadows="percentage"
        dpr={slow ? 1 : [1, MAX_DPR]}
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
        <PerformanceMonitor bounds={FRAME_RATES} onDecline={() => setSlow(true)} />
        <Framing />
        <FlightScene look={look} landing step={step} onReady={onReady} />
      </Canvas>
      <div className="vignette" />
    </div>
  );
}
