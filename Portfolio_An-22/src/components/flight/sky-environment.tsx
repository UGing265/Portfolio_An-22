import { Environment } from "@react-three/drei";
import { useMemo } from "react";
import { BackSide, Color, Vector2 } from "three";
import { FLIGHT_SKY, STAR_OPACITY, type Look } from "./looks";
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
  uniform float glowStrength, glowFall, below, cloud;
  uniform vec3 cloudColor;
  uniform vec2 sunward;
  varying vec3 vDirection;
  #include <common>
  #include <dithering_pars_fragment>
  void main() {
    // Under the horizon the sky mirrors itself once the ground has dropped away.
    float height = vDirection.y > 0.0 ? vDirection.y : -vDirection.y * below;
    vec3 color = mix(horizon, top, smoothstep(0.0, 0.2, height));
    float towards = max(dot(normalize(vDirection.xz), sunward), 0.0);
    color += glow * glowStrength * exp(-height * glowFall) * pow(towards, 14.0);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // Like three's fog: mixed after the colour conversion, so sky and aircraft fog alike.
    gl_FragColor.rgb = mix(gl_FragColor.rgb, cloudColor, cloud);
    #include <dithering_fragment>
  }
`;

const STAR_COUNT = 260;

function Sky({ look, radius, name }: { look: Look; radius: number; name?: string }) {
  const uniforms = useMemo(() => {
    const [x, z] = ahead(600, 130);
    return {
      top: { value: new Color(look.sky.top) },
      horizon: { value: new Color(look.sky.horizon) },
      glow: { value: new Color(look.sky.glow) },
      glowStrength: { value: look.sky.glowStrength },
      sunward: { value: new Vector2(x, z).normalize() },
      glowFall: { value: FLIGHT_SKY.glowFall[0] },
      below: { value: 0 },
      cloud: { value: 0 },
      cloudColor: { value: new Color(look.fog.color).convertLinearToSRGB() },
    };
  }, [look]);

  return (
    // Drawn before the ground, which does not write depth.
    <mesh name={name} renderOrder={-2}>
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
function Stars({ name, opacity, first }: { name: string; opacity: number; first: number }) {
  const positions = useMemo(() => {
    const array = new Float32Array(STAR_COUNT * 3);
    const heading = Math.atan2(FORWARD[1], FORWARD[0]);
    // Golden-ratio steps: evenly scattered and the same on every visit.
    const spread = (i: number, step: number) => (i * step) % 1;
    for (let n = 0; n < STAR_COUNT; n++) {
      const i = first + n;
      const angle = heading + (spread(i, 0.618034) - 0.5) * 2.4;
      const elevation = 0.04 + spread(i, 0.754878) * 0.4;
      array.set([Math.cos(angle) * 900, Math.tan(elevation) * 900, Math.sin(angle) * 900], n * 3);
    }
    return array;
  }, [first]);

  return (
    <points name={name} visible={opacity > 0}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#cfdcff" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={opacity} />
    </points>
  );
}

/** Sky, stars, the lamps of docs/LIGHTING.md and an environment map rendered from the sky. */
export function SkyEnvironment({ look, lite }: { look: Look; lite?: boolean }) {
  const { hemisphere, key, fill, rim, warm } = look;

  return (
    <>
      <Sky look={look} radius={1000} name="sky" />
      <Stars name="stars" first={0} opacity={look.stars * STAR_OPACITY} />
      {/* More of them come out with height; none by day. */}
      {look.stars > 0 && <Stars name="high-stars" first={STAR_COUNT} opacity={0} />}
      <Environment frames={1} resolution={128} environmentIntensity={look.environment}>
        <Sky look={look} radius={50} />
      </Environment>
      <hemisphereLight args={[hemisphere.sky, hemisphere.ground, hemisphere.intensity]} />
      <directionalLight
        position={key.position}
        color={key.color}
        intensity={key.intensity}
        castShadow={look.shadow && !lite}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      >
        <orthographicCamera attach="shadow-camera" args={[-45, 45, 45, -45, 10, 250]} />
      </directionalLight>
      <directionalLight position={[10, 20, 90]} color={fill.color} intensity={fill.intensity} />
      <directionalLight position={[90, 35, -60]} color={rim.color} intensity={rim.intensity} />
      {/* Warm light off the ground near the nose. */}
      <pointLight name="warm" position={[-14, GROUND_Y + 2, 20]} color={warm.color} intensity={warm.intensity} distance={60} />
    </>
  );
}
