import { useThree } from "@react-three/fiber";
import { useMemo, type Ref } from "react";
import { AdditiveBlending, Color, type Points } from "three";

const vertexShader = `
  attribute float diameter;
  uniform float pixelsPerUnit, minPixels;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = max(minPixels, diameter * pixelsPerUnit * projectionMatrix[1][1] / -view.z);
  }
`;

const fragmentShader = `
  uniform vec3 color;
  void main() {
    float fromCentre = length(gl_PointCoord - 0.5) * 2.0;
    float glow = exp(-fromCentre * fromCentre * 6.0) - exp(-6.0);
    // No colour-space conversion: it would inflate the faint outer part of the glow.
    gl_FragColor = vec4(color * max(glow, 0.0), 1.0);
  }
`;

type HalosProps = {
  /** x, y, z of each lamp. */
  positions: Float32Array;
  /** Width of each glow in world units. */
  diameters: Float32Array;
  color: string;
  strength: number;
  minPixels?: number;
  /** For a caller that moves the lamps: it updates the two buffers itself. */
  ref?: Ref<Points>;
};

/** The soft light around lamps: one sprite each, far cheaper than a bloom pass over the whole screen. */
export function Halos({ positions, diameters, color, strength, minPixels = 0, ref }: HalosProps) {
  const pixelsPerUnit = useThree((state) => (state.size.height * state.viewport.dpr) / 2);
  const uniforms = useMemo(
    () => ({ color: { value: new Color(color).multiplyScalar(strength) }, pixelsPerUnit: { value: 0 }, minPixels: { value: minPixels } }),
    [color, strength, minPixels],
  );

  return (
    // The buffers are rebuilt whole when the lamp count changes (rotating a phone).
    <points ref={ref} key={positions.length} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-diameter" args={[diameters, 1]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        uniforms-pixelsPerUnit-value={pixelsPerUnit}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
