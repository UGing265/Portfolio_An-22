import { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { Color, Object3D, Vector2, type InstancedMesh } from "three";
import { CAMERA_POSITION, WIDE_QUERY } from "./framing";
import { Halos } from "./halos";
import type { Look } from "./looks";
import { FORWARD, GROUND_Y } from "./scene-constants";

const HALF_WIDTH = 36;
const LIGHT_Z = HALF_WIDTH + 2;
const LIGHT_SPACING = 16;
const LIGHTS_PER_SIDE = 80;

// In the wide view the text stands left of the aircraft, so lamps and streaks seen there are removed or turned down.
// "across" is the sideways angle from the middle of the aircraft, negative to the left.
const TEXT_SIDE = { from: -0.15, to: -0.06, level: 0.002 };

// A dimmed lamp reads as a brown disc on the ground, so lamps behind the text are left out.
function behindText(x: number, z: number) {
  const [dx, dz] = [x - CAMERA_POSITION[0], z - CAMERA_POSITION[2]];
  const across = (dz * FORWARD[0] - dx * FORWARD[1]) / Math.max(dx * FORWARD[0] + dz * FORWARD[1], 1);
  return across < (TEXT_SIDE.from + TEXT_SIDE.to) / 2;
}

const vertexShader = `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// Runway along X. Wet look: each edge lamp leaves a streak on the ground pointing at the camera.
const fragmentShader = `
  uniform vec3 earth, asphalt, paint, lamp, haze;
  uniform float streak, fogNear, fogFar, textSide;
  uniform vec2 forward;
  varying vec3 vWorld;

  float band(float value, float halfWidth) {
    float edge = max(fwidth(value), 0.001);
    return 1.0 - smoothstep(halfWidth - edge, halfWidth + edge, abs(value));
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    vec4 h = fract(sin(vec4(0.0, 1.0, 57.0, 58.0) + dot(i, vec2(1.0, 57.0))) * 43758.5453);
    return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
  }

  void main() {
    float across = vWorld.z;
    float onRunway = band(across, ${HALF_WIDTH.toFixed(1)});
    float dash = step(0.5, fract(vWorld.x / 24.0));
    float lines = max(band(abs(across) - ${(HALF_WIDTH - 2).toFixed(1)}, 0.35), band(across, 0.45) * dash);
    vec2 fromCamera = vWorld.xz - cameraPosition.xz;
    float sideways = dot(fromCamera, vec2(-forward.y, forward.x)) / max(dot(fromCamera, forward), 1.0);
    float level = mix(1.0, mix(${TEXT_SIDE.level}, 1.0, smoothstep(${TEXT_SIDE.from}, ${TEXT_SIDE.to}, sideways)), textSide);
    // Paint stays faintly visible behind the text.
    vec3 color = mix(earth, mix(asphalt, paint, lines * max(level, 0.5)), onRunway);

    float wet = 0.35 + 0.65 * noise(vWorld.xz * vec2(0.11, 0.17));
    float shine = 0.0;
    // Dry ground (daylight) skips the lamp loop.
    for (int row = 0; row < 2 && streak > 0.0; row++) {
      float z = row == 0 ? ${LIGHT_Z.toFixed(1)} : -${LIGHT_Z.toFixed(1)};
      // The streaks run diagonally across the rows, so look a few lamps either way.
      for (int k = -3; k <= 3; k++) {
        float x = (floor(vWorld.x / ${LIGHT_SPACING.toFixed(1)}) + float(k)) * ${LIGHT_SPACING.toFixed(1)};
        vec2 towards = normalize(cameraPosition.xz - vec2(x, z));
        vec2 offset = vWorld.xz - vec2(x, z);
        float along = dot(offset, towards);
        float side = offset.x * towards.y - offset.y * towards.x;
        shine += exp(-side * side * 0.5) * exp(-abs(along - 7.0) / 10.0) * smoothstep(-4.0, 2.0, along);
      }
    }
    color += lamp * shine * streak * wet * mix(0.25, 0.8, onRunway) * level;

    color = mix(color, haze, smoothstep(fogNear, fogFar, distance(vWorld.xz, cameraPosition.xz)));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function Runway({ look, dimTextSide = false }: { look: Look; dimTextSide?: boolean }) {
  const lights = useRef<InstancedMesh>(null);
  // Re-read whenever the canvas changes, so rotating the phone moves the dimmed side too.
  const wide = useThree(() => dimTextSide && window.matchMedia(WIDE_QUERY).matches);
  const uniforms = useMemo(
    () => ({
      earth: { value: new Color(look.ground.earth) },
      asphalt: { value: new Color(look.ground.asphalt) },
      paint: { value: new Color(look.ground.paint).multiplyScalar(0.6) },
      lamp: { value: new Color(look.runwayLight.color) },
      haze: { value: new Color(look.fog.color) },
      streak: { value: look.ground.streak },
      fogNear: { value: look.fog.near },
      fogFar: { value: look.fog.far },
      textSide: { value: wide ? 1 : 0 },
      forward: { value: new Vector2(...FORWARD) },
    }),
    [look, wide],
  );
  const glow = useMemo(
    () => new Color(look.runwayLight.color).multiplyScalar(look.runwayLight.strength),
    [look],
  );

  const lamps = useMemo(() => {
    const [cx, , cz] = CAMERA_POSITION;
    const positions: number[] = [];
    const scales: number[] = [];
    for (let i = 0; i < LIGHTS_PER_SIDE * 2; i++) {
      const x = (Math.floor(i / 2) - LIGHTS_PER_SIDE / 2) * LIGHT_SPACING;
      const z = (i % 2 ? 1 : -1) * LIGHT_Z;
      if (wide && behindText(x, z)) continue;
      positions.push(x, GROUND_Y + 0.5, z);
      // Far lamps grow a little so they stay visible points instead of flickering away.
      scales.push(Math.max(1, Math.hypot(x - cx, z - cz) / 230));
    }
    return {
      positions: new Float32Array(positions),
      scales,
      diameters: new Float32Array(scales.map((scale) => scale * (3 + 4 * look.halo.size))),
    };
  }, [wide, look]);

  useLayoutEffect(() => {
    const mesh = lights.current;
    if (!mesh) return;
    const dummy = new Object3D();
    lamps.scales.forEach((scale, i) => {
      dummy.position.fromArray(lamps.positions, i * 3);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [lamps]);

  return (
    <>
      {/* No depth: otherwise the ground cuts every lamp glow in half. Nothing lies below it. */}
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y - 0.05} renderOrder={-1}>
        <planeGeometry args={[2000, 2000]} />
        <shaderMaterial key={String(wide)} depthWrite={false} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
      {look.shadow && (
        <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y} receiveShadow>
          <planeGeometry args={[120, 120]} />
          <shadowMaterial opacity={0.5} />
        </mesh>
      )}
      {/* Switched off means not drawn: a dark lamp is a brown disc. */}
      {look.runwayLight.strength > 0 && (
        <>
          <instancedMesh key={lamps.scales.length} ref={lights} args={[undefined, undefined, lamps.scales.length]}>
            <sphereGeometry args={[0.32, 8, 6]} />
            <meshBasicMaterial color={glow} fog={false} />
          </instancedMesh>
          <Halos
            positions={lamps.positions}
            diameters={lamps.diameters}
            color={look.runwayLight.color}
            strength={look.halo.strength}
          />
        </>
      )}
    </>
  );
}
