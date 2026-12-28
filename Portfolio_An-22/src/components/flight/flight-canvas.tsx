import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { DefaultLoadingManager } from "three";
import { FlightScene, MAX_DPR } from "./flight-scene";
import { FlightRig } from "./flight-rig";
import { FrameLoop } from "./frame-loop";
import { HoldHud } from "./hold-hud";
import { CAMERA_POSITION } from "./framing";
import { lookFromPage } from "./looks";
import { useScrollFlight } from "./use-scroll-flight";

/** Pixel ratio at each step down for a slow device (frame-rate.ts). */
const DPR: (number | [number, number])[] = [[1, MAX_DPR], 1, 0.75];

// The cover's line (loading.css): four tenths for this chunk, then what the scene has loaded.
const loaded = (share: number) => document.documentElement.style.setProperty("--loaded", String(share));
loaded(0.4);
DefaultLoadingManager.onProgress = (_url, done, total) => loaded(0.4 + (0.5 * done) / total);

type FlightCanvasProps = {
  drag: (delta: number) => number;
  /** Steps taken down, below the one that gives up 3D. */
  step: number;
  ready: boolean;
  onReady: () => void;
  onSlow: () => void;
  onFail: () => void;
};

export default function FlightCanvas({ drag, step, ready, onReady, onSlow, onFail }: FlightCanvasProps) {
  const [look] = useState(lookFromPage);
  const { flight, advance } = useScrollFlight();

  return (
    <div className="absolute inset-0">
      <Canvas
        shadows="percentage"
        dpr={DPR[step]}
        frameloop="never"
        camera={{ position: CAMERA_POSITION, near: 5, far: 8000 }}
        // R3F sets touch-action none on its wrapper; vertical swipes must scroll the page.
        style={{ touchAction: "pan-y" }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener("webglcontextlost", () => {
            // Unmounting forces a context loss too; only a canvas still on the page has failed.
            if (gl.domElement.isConnected) onFail();
          })
        }
      >
        <FrameLoop step={step} measure={ready} onSlow={onSlow} />
        <FlightRig flight={flight} advance={advance} look={look} />
        <FlightScene look={look} landing lite={step >= 2} flight={flight} step={drag} onReady={onReady} />
      </Canvas>
      <div className="vignette" />
      <HoldHud />
    </div>
  );
}
