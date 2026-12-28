import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, CustomBlending, OneFactor, Vector2, ZeroFactor, type InstancedMesh, type Points } from "three";
import type { Flight } from "./flight-motion";
import { CAMERA_POSITION, lampsInSight, WIDE_QUERY } from "./framing";
import { Halos } from "./halos";
import { createLamps, HALF_WIDTH, LIGHT_SPACING, LIGHT_Z, placeLamps, setLamps, TEXT_SIDE } from "./lamps";
import type { Look } from "./looks";
import { FORWARD, GROUND_Y } from "./scene-constants";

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
  uniform float streak, fogNear, fogFar, textSide, travel, air, fade;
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
    // Position along the runway, which slides under the aircraft as it rolls.
    float along0 = vWorld.x - travel;
    float dash = step(0.5, fract(along0 / 24.0));
    float lines = max(band(abs(across) - ${(HALF_WIDTH - 2).toFixed(1)}, 0.35), band(across, 0.45) * dash);
    vec2 fromCamera = vWorld.xz - cameraPosition.xz;
    float sideways = dot(fromCamera, vec2(-forward.y, forward.x)) / max(dot(fromCamera, forward), 1.0);
    float level = mix(1.0, mix(${TEXT_SIDE.level}, 1.0, smoothstep(${TEXT_SIDE.from}, ${TEXT_SIDE.to}, sideways)), textSide);
    // Paint stays faintly visible behind the text.
    vec3 color = mix(earth, mix(asphalt, paint, lines * max(level, 0.5)), onRunway);

    float wet = 0.35 + 0.65 * noise(vec2(along0, vWorld.z) * vec2(0.11, 0.17));
    float shine = 0.0;
    // Dry ground (daylight) skips the lamp loop.
    for (int row = 0; row < 2 && streak > 0.0; row++) {
      float z = row == 0 ? ${LIGHT_Z.toFixed(1)} : -${LIGHT_Z.toFixed(1)};
      // The streaks run diagonally across the rows, so look a few lamps either way.
      for (int k = -3; k <= 3; k++) {
        float x = (floor(along0 / ${LIGHT_SPACING.toFixed(1)}) + float(k)) * ${LIGHT_SPACING.toFixed(1)} + travel;
        vec2 towards = normalize(cameraPosition.xz - vec2(x, z));
        vec2 offset = vWorld.xz - vec2(x, z);
        float along = dot(offset, towards);
        float side = offset.x * towards.y - offset.y * towards.x;
        shine += exp(-side * side * 0.5) * exp(-abs(along - 7.0) / 10.0) * smoothstep(-4.0, 2.0, along);
      }
    }
    color += lamp * shine * streak * wet * mix(0.25, 0.8, onRunway) * level;

    float far = smoothstep(fogNear, fogFar, distance(vWorld.xz, cameraPosition.xz));
    color = mix(color, haze, far);
    gl_FragColor = vec4(color, fade * (1.0 - air * far));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

type RunwayProps = { look: Look; dimTextSide?: boolean; flight?: RefObject<Flight> };

export function Runway({ look, dimTextSide = false, flight }: RunwayProps) {
  const lights = useRef<InstancedMesh>(null);
  const halos = useRef<Points>(null);
  const placed = useRef(0);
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
      travel: { value: 0 },
      air: { value: 0 },
      fade: { value: 1 },
    }),
    [look, wide],
  );
  const glow = useMemo(
    () => new Color(look.runwayLight.color).multiplyScalar(look.runwayLight.strength),
    [look],
  );

  const lamps = useMemo(() => placeLamps(createLamps(), 0, CAMERA_POSITION, wide, look.halo.size), [wide, look]);

  useLayoutEffect(() => {
    placed.current = 0;
    if (lights.current) setLamps(lights.current, lamps);
  }, [lamps]);

  useFrame(() => {
    const shot = flight?.current.shot;
    const mesh = lights.current;
    // Nothing to do while the lamps are standing still or out of sight.
    if (!shot || !mesh || shot.travel === placed.current || !lampsInSight(shot)) return;
    placed.current = shot.travel;
    setLamps(mesh, placeLamps(lamps, shot.travel, shot.camera, wide, look.halo.size));
    const geometry = halos.current?.geometry;
    if (!geometry) return;
    for (const name of ["position", "diameter"]) geometry.attributes[name].needsUpdate = true;
  });

  return (
    <>
      {/* No depth: otherwise the ground cuts every lamp glow in half. Nothing lies below it. */}
      <mesh name="ground" rotation-x={-Math.PI / 2} position-y={GROUND_Y - 0.05} renderOrder={-1}>
        <planeGeometry args={[2000, 2000]} />
        <shaderMaterial key={String(wide)} depthWrite={false} blending={CustomBlending} blendSrcAlpha={ZeroFactor} blendDstAlpha={OneFactor} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
      </mesh>
      {look.shadow && (
        <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y} receiveShadow>
          <planeGeometry args={[120, 120]} />
          <shadowMaterial opacity={0.5} />
        </mesh>
      )}
      {/* Switched off means not drawn: a dark lamp is a brown disc. */}
      {look.runwayLight.strength > 0 && (
        <group name="lamps">
          <instancedMesh ref={lights} args={[undefined, undefined, lamps.scales.length]}>
            <sphereGeometry args={[0.32, 8, 6]} />
            <meshBasicMaterial color={glow} fog={false} />
          </instancedMesh>
          <Halos
            ref={halos}
            positions={lamps.positions}
            diameters={lamps.diameters}
            color={look.runwayLight.color}
            strength={look.halo.strength}
          />
        </group>
      )}
    </>
  );
}
