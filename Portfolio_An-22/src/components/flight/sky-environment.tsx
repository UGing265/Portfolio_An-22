import { useMemo } from "react";
import { BackSide, Color } from "three";
import { HORIZON, SKY_TOP } from "./scene-constants";

const vertexShader = `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform vec3 top, horizon;
  varying vec3 vDirection;
  void main() {
    gl_FragColor = vec4(mix(horizon, top, smoothstep(0.0, 0.13, vDirection.y)), 1.0);
    #include <colorspace_fragment>
  }
`;

/** Dawn: gradient sky dome, soft sky light and a low warm sun from the front side. */
export function SkyEnvironment() {
  const uniforms = useMemo(
    () => ({ top: { value: new Color(SKY_TOP) }, horizon: { value: new Color(HORIZON) } }),
    [],
  );

  return (
    <>
      <mesh>
        <sphereGeometry args={[1000, 32, 16]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <hemisphereLight args={["#dbe9f8", "#6d6660", 1.7]} />
      <directionalLight position={[-60, 28, 70]} color="#ffd9ae" intensity={2} />
      <directionalLight position={[40, 30, -60]} color="#9fc0ea" intensity={0.8} />
    </>
  );
}
