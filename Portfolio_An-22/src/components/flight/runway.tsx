import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, Object3D, type InstancedMesh } from "three";
import { GROUND, GROUND_Y, HORIZON } from "./scene-constants";

const HALF_WIDTH = 36;
const LIGHT_SPACING = 14;
const LIGHTS_PER_SIDE = 50;

const vertexShader = `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// Runway runs along X. Edge lines, dashed centre line, haze towards the horizon colour.
const fragmentShader = `
  uniform vec3 asphalt, paint, ground, haze;
  varying vec3 vWorld;
  float band(float value, float halfWidth) {
    float edge = fwidth(value);
    return 1.0 - smoothstep(halfWidth - edge, halfWidth + edge, abs(value));
  }
  void main() {
    float across = vWorld.z;
    float dash = step(0.5, fract(vWorld.x / 24.0));
    float lines = max(band(abs(across) - ${(HALF_WIDTH - 2).toFixed(1)}, 0.5), band(across, 0.6) * dash);
    vec3 color = mix(ground, mix(asphalt, paint, lines), band(across, ${HALF_WIDTH.toFixed(1)}));
    color = mix(color, haze, smoothstep(150.0, 700.0, length(vWorld.xz)));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export function Runway() {
  const lights = useRef<InstancedMesh>(null);
  const uniforms = useMemo(
    () => ({
      asphalt: { value: new Color("#4a515c") },
      paint: { value: new Color("#e9edf1") },
      ground: { value: new Color(GROUND) },
      haze: { value: new Color(HORIZON) },
    }),
    [],
  );

  useLayoutEffect(() => {
    const mesh = lights.current;
    if (!mesh) return;
    const dummy = new Object3D();
    for (let i = 0; i < LIGHTS_PER_SIDE * 2; i++) {
      const along = (Math.floor(i / 2) - LIGHTS_PER_SIDE / 2) * LIGHT_SPACING;
      dummy.position.set(along, GROUND_Y + 0.4, (i % 2 ? 1 : -1) * (HALF_WIDTH + 2));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y - 0.05}>
        <planeGeometry args={[2000, 2000]} />
        <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
      <instancedMesh ref={lights} args={[undefined, undefined, LIGHTS_PER_SIDE * 2]}>
        <boxGeometry args={[0.5, 0.6, 0.5]} />
        <meshBasicMaterial color="#ffc46b" />
      </instancedMesh>
    </>
  );
}
