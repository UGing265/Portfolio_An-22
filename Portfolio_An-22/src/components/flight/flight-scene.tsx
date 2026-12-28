import { useThree } from "@react-three/fiber";
import { Suspense, useLayoutEffect } from "react";
import type { RefObject } from "react";
import { An22Model } from "./an-22-model";
import { CargoHold } from "./cargo-hold";
import { Clouds } from "./clouds";
import { PassSmoke } from "./pass-smoke";
import type { Flight } from "./flight-motion";
import type { Look } from "./looks";
import { Runway } from "./runway";
import { Scenery } from "./scenery";
import { SkyEnvironment } from "./sky-environment";

/** More pixels than this cost an ordinary laptop its frame rate. */
export const MAX_DPR = 1.5;
/** /xem-canh: a device measured below the first number drops to pixel ratio 1, once. */
export const FRAME_RATES = () => [45, 60] as [number, number];

type FlightSceneProps = {
  look: Look;
  /** The landing shot: lamps turned down where the text stands, buildings as dark silhouettes. */
  landing?: boolean;
  /** Keeps the propellers from turning. */
  still?: boolean;
  /** A slow device: no shadows, fewer cloud puffs. */
  lite?: boolean;
  flight?: RefObject<Flight>;
  step: (delta: number) => number;
  onReady: () => void;
};

/** Everything inside a canvas. The landing and /xem-canh share it; only their cameras differ. */
export function FlightScene({ look, landing, still, lite, flight, step, onReady }: FlightSceneProps) {
  const get = useThree((state) => state.get);

  // The landing's rig sets it every frame.
  useLayoutEffect(() => {
    get().gl.toneMappingExposure = look.exposure;
  }, [get, look]);

  return (
    <>
      {/* Remounted on a look change: shader uniforms and the environment map are built once. */}
      <group key={look.name}>
        <SkyEnvironment look={look} lite={lite} />
        {flight && <CargoHold look={look} flight={flight} />}
        {/* Dropped while the camera is in the hold. */}
        <group name="outside">
          <group name="world">
            <Scenery look={look} landing={landing} />
            <Runway look={look} dimTextSide={landing} flight={flight} />
          </group>
          {flight && <Clouds look={look} lite={lite} flight={flight} />}
          {flight && <PassSmoke look={look} lite={lite} flight={flight} />}
        </group>
      </group>
      <fog attach="fog" args={[look.fog.color, look.fog.near, look.fog.far]} />
      <Suspense fallback={null}>
        <An22Model look={look} still={still} flight={flight} step={step} onReady={onReady} />
      </Suspense>
    </>
  );
}
