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
  uniform float poster, time;
  uniform vec3 posterTop, posterHorizon, sun, haze;
  varying vec3 vDirection;
  #include <common>
  #include <dithering_pars_fragment>
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
  }
  // The closing picture: a gradient, a few thin high clouds, and the sun low on the horizon down the +x axis.
  vec3 posterSky(vec3 d) {
    vec3 color = mix(posterHorizon, posterTop, smoothstep(0.0, 0.27, d.y));
    vec2 at = vec2(d.z * 4.0 + time * 0.012, d.y * 38.0);
    float streak = noise(at) * 0.6 + noise(at * vec2(2.7, 2.1) + 7.0) * 0.4;
    float band = smoothstep(0.07, 0.13, d.y) * (1.0 - smoothstep(0.22, 0.34, d.y));
    color = mix(color, mix(posterHorizon, sun, 0.4), smoothstep(0.56, 0.86, streak) * band * 0.55);
    float away = distance(d, vec3(1.0, 0.0, 0.0));
    // Under the horizon: the colour of the far cloud, which fades out into it.
    color = mix(color, haze, smoothstep(0.0, -0.02, d.y));
    return color + sun * (1.0 + 0.07 * sin(time * 0.37) + 0.04 * sin(time * 0.91)) * (0.8 * exp(-away * away / 0.0009) + 0.3 * exp(-away * 7.0) + 0.16 * exp(-abs(d.y) * 40.0 - away * 2.0));
  }
  void main() {
    // Under the horizon the sky mirrors itself once the ground has dropped away.
    float height = vDirection.y > 0.0 ? vDirection.y : -vDirection.y * below;
    vec3 color = mix(horizon, top, smoothstep(0.0, 0.2, height));
    float towards = max(dot(normalize(vDirection.xz), sunward), 0.0);
    color += glow * glowStrength * exp(-height * glowFall) * pow(towards, 14.0);
    if (poster > 0.0) color = mix(color, posterSky(normalize(vDirection)), poster);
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
      cloudColor: { value: new Color(look.air).convertLinearToSRGB() },
      poster: { value: 0 },
      time: { value: 0 },
      posterTop: { value: new Color(look.poster.top) },
      posterHorizon: { value: new Color(look.poster.horizon) },
      sun: { value: new Color(look.poster.sun) },
      haze: { value: new Color(look.cloud.lit).lerp(new Color(look.poster.horizon), 0.5) },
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
  const { hemisphere, key, fill, rim, warm, under } = look;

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
      {/* From below: without it the undersides of the wings are the colour of the sky. */}
      <directionalLight position={[-25, -60, 35]} color={under.color} intensity={under.intensity} />
      {/* Warm light off the ground near the nose. */}
      <pointLight name="warm" position={[-14, GROUND_Y + 2, 20]} color={warm.color} intensity={warm.intensity} distance={60} />
    </>
  );
}
