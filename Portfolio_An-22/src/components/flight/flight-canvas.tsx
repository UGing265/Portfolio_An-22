import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { FlightScene, FRAME_RATES, MAX_DPR } from "./flight-scene";
import { FlightRig } from "./flight-rig";
import { CAMERA_POSITION } from "./framing";
import { lookFromPage } from "./looks";
import { useScrollFlight } from "./use-scroll-flight";

/** False while the tab is hidden. The canvas itself is always on screen. */
function useTabVisible() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return visible;
}

type FlightCanvasProps = { step: (delta: number) => number; onReady: () => void; onFail: () => void };

export default function FlightCanvas({ step, onReady, onFail }: FlightCanvasProps) {
  const visible = useTabVisible();
  const [look] = useState(lookFromPage);
  const [slow, setSlow] = useState(false);
  const { flight, advance } = useScrollFlight();

  return (
    <div className="absolute inset-0">
      <Canvas
        shadows="percentage"
        dpr={slow ? 1 : [1, MAX_DPR]}
        frameloop={visible ? "always" : "never"}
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
        <FlightRig advance={advance} look={look} />
        <FlightScene look={look} landing flight={flight} step={step} onReady={onReady} />
      </Canvas>
      {/* Darkens behind the text in and above the cloud; clouds.tsx sets how much. */}
      <div className="scrim" data-scrim />
      <div className="vignette" />
    </div>
  );
}
