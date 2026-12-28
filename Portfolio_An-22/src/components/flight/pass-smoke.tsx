import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Color, DataTexture, LinearFilter, RedFormat, RepeatWrapping, type Mesh, type ShaderMaterial } from "three";
import { passX, type Flight } from "./flight-motion";
import type { Look } from "./looks";
import { smokeFragment, smokeVertex } from "./pass-smoke-shaders";

/** Engines: distance left of the centre line. */
const ENGINES = [-13, -6.5, 6.5, 13];
const PER_ENGINE = 220;
const WISPS = 40;

/** A fixed scatter, the same on every visit and never in step. */
const random = (i: number) => {
  const value = Math.sin(i * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

/** `born` is x where the aircraft drops the puff, z, seed, and 1 for cloud the wake drags along. */
function puffs(share: number) {
  const data: number[] = [];
  for (let i = 0; i < PER_ENGINE * share; i++) {
    for (const [e, z] of ENGINES.entries()) {
      const seed = random(i * 4 + e + 1);
      // Closer together near the camera, where they show large.
      data.push(10 + 2500 * ((i + random(i + e * 97)) / (PER_ENGINE * share)) ** 2, z, seed, 0);
    }
  }
  for (let i = 0; i < WISPS * share; i++) data.push(30 + random(i + 500) * 240, (random(i + 700) - 0.5) * 70, random(i + 900), 1);
  return new Float32Array(data);
}

/** Seconds into the pass at which the aircraft gets to `x`: passX only ever rises, so halve until close. */
function passedAt(x: number) {
  // The farthest puff is reached within a minute.
  let [early, late] = [0, 100];
  for (let i = 0; i < 28; i++) {
    const half = (early + late) / 2;
    if (passX(half) < x) early = half;
    else late = half;
  }
  return early;
}

/** Lumps at two sizes: the ragged edge and the uneven inside of every puff. */
function lumps(size = 128) {
  const data = new Uint8Array(size * size);
  const ease = (t: number) => t * t * (3 - 2 * t);
  for (let i = 0; i < data.length; i++) {
    let sum = 0;
    for (let period = 4, weight = 0.55; period <= 32; period *= 2, weight /= 2) {
      const [x, y] = [((i % size) * period) / size, (Math.floor(i / size) * period) / size];
      const [ix, iy, tx, ty] = [Math.floor(x), Math.floor(y), ease(x % 1), ease(y % 1)];
      const at = (dx: number, dy: number) => random(((ix + dx) % period) + ((iy + dy) % period) * 61 + period * 997);
      sum += ((at(0, 0) * (1 - tx) + at(1, 0) * tx) * (1 - ty) + (at(0, 1) * (1 - tx) + at(1, 1) * tx) * ty) * weight;
    }
    data[i] = Math.min(255, sum * 255);
  }
  const texture = new DataTexture(data, size, size, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** The smoke the pass leaves: soft puffs behind each engine, and the wisps its wake swirls. One draw call. */
export function PassSmoke({ look, lite, flight }: { look: Look; lite?: boolean; flight: RefObject<Flight> }) {
  const mesh = useRef<Mesh>(null);
  const [noise] = useState(lumps);
  useEffect(() => () => noise.dispose(), [noise]);
  const [born, when] = useMemo(() => {
    const born = puffs(lite ? 0.6 : 1);
    return [born, Float32Array.from({ length: born.length / 4 }, (_, i) => passedAt(born[i * 4]))];
  }, [lite]);

  const uniforms = useMemo(() => {
    // As the screen shows them, like the sky's own cloud colour.
    const color = (hex: string) => ({ value: new Color(hex).convertLinearToSRGB() });
    return {
      noise: { value: noise },
      lit: color(look.contrail),
      sun: color(look.poster.sun),
      shade: color(look.cloud.shade),
      seconds: { value: 0 },
    };
  }, [look, noise]);

  useFrame(() => {
    const { pass, calm } = flight.current;
    if (!mesh.current) return;
    mesh.current.visible = !calm && pass > 0;
    (mesh.current.material as ShaderMaterial).uniforms.seconds.value = pass;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, born.length / 4]} renderOrder={6} frustumCulled={false} visible={false}>
      <planeGeometry>
        <instancedBufferAttribute attach="attributes-born" args={[born, 4]} />
        <instancedBufferAttribute attach="attributes-passed" args={[when, 1]} />
      </planeGeometry>
      <shaderMaterial uniforms={uniforms} vertexShader={smokeVertex} fragmentShader={smokeFragment} transparent depthWrite={false} />
    </instancedMesh>
  );
}
