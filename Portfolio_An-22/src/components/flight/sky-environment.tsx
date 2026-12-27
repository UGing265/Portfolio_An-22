import { Environment } from "@react-three/drei";
import { useMemo } from "react";
import { BackSide, Color, Vector2 } from "three";
import type { Look } from "./looks";
import { ahead, FORWARD, GROUND_Y } from "./scene-constants";

const vertexShader = `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// The glow sits low, behind the aircraft and to the right, so the text side stays dark.
const fragmentShader = `
  uniform vec3 top, horizon, glow;
  uniform float glowStrength;
  uniform vec2 sunward;
  varying vec3 vDirection;
  #include <common>
  #include <dithering_pars_fragment>
  void main() {
    float height = max(vDirection.y, 0.0);
    vec3 color = mix(horizon, top, smoothstep(0.0, 0.2, height));
    float towards = max(dot(normalize(vDirection.xz), sunward), 0.0);
    color += glow * glowStrength * exp(-height * 26.0) * pow(towards, 14.0);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <dithering_fragment>
  }
`;

const STAR_COUNT = 260;
// Stars pass behind the navigation text, so they stay faint enough for 4.5:1 contrast.
const STAR_DIM = 0.45;

function Sky({ look, radius }: { look: Look; radius: number }) {
  const uniforms = useMemo(() => {
    const [x, z] = ahead(600, 130);
    return {
      top: { value: new Color(look.sky.top) },
      horizon: { value: new Color(look.sky.horizon) },
      glow: { value: new Color(look.sky.glow) },
      glowStrength: { value: look.sky.glowStrength },
      sunward: { value: new Vector2(x, z).normalize() },
    };
  }, [look]);

  return (
    // Drawn before the ground, which does not write depth.
    <mesh renderOrder={-2}>
      <sphereGeometry args={[radius, 48, 24]} />
      <shaderMaterial
        side={BackSide}
        // Breaks up the bands a smooth dark gradient shows.
        dithering
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}

/** A few fixed stars high in the part of the sky the camera sees. */
function Stars({ opacity }: { opacity: number }) {
  const positions = useMemo(() => {
    const array = new Float32Array(STAR_COUNT * 3);
    const heading = Math.atan2(FORWARD[1], FORWARD[0]);
    // Golden-ratio steps: evenly scattered and the same on every visit.
    const spread = (i: number, step: number) => (i * step) % 1;
    for (let i = 0; i < STAR_COUNT; i++) {
      const angle = heading + (spread(i, 0.618034) - 0.5) * 2.4;
      const elevation = 0.04 + spread(i, 0.754878) * 0.4;
      array.set([Math.cos(angle) * 900, Math.tan(elevation) * 900, Math.sin(angle) * 900], i * 3);
    }
    return array;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#cfdcff" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={opacity * STAR_DIM} />
    </points>
  );
}

/** Sky, stars, the lamps of docs/LIGHTING.md and an environment map rendered from the sky. */
export function SkyEnvironment({ look }: { look: Look }) {
  const { hemisphere, key, fill, rim, warm } = look;

  return (
    <>
      <Sky look={look} radius={1000} />
      <Stars opacity={look.stars} />
      <Environment frames={1} resolution={128} environmentIntensity={look.environment}>
        <Sky look={look} radius={50} />
      </Environment>
      <hemisphereLight args={[hemisphere.sky, hemisphere.ground, hemisphere.intensity]} />
      <directionalLight
        position={key.position}
        color={key.color}
        intensity={key.intensity}
        castShadow={look.shadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      >
        <orthographicCamera attach="shadow-camera" args={[-45, 45, 45, -45, 10, 250]} />
      </directionalLight>
      <directionalLight position={[10, 20, 90]} color={fill.color} intensity={fill.intensity} />
      <directionalLight position={[90, 35, -60]} color={rim.color} intensity={rim.intensity} />
      {/* Warm light off the ground near the nose. */}
      <pointLight position={[-14, GROUND_Y + 2, 20]} color={warm.color} intensity={warm.intensity} distance={60} />
    </>
  );
}
