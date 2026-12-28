import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Color, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping, Vector3, type Group, type Mesh, type ShaderMaterial } from "three";
import { bankVertex, floorFragment, floorVertex, puffFragment, puffVertex, trailFragment, trailVertex, vapourFragment, vapourVertex, veilFragment, veilVertex, wispVertex } from "./cloud-shaders";
import type { Flight } from "./flight-motion";
import { MOTION, smooth } from "./framing";
import type { Look } from "./looks";

/**
 * x (screen right), y (up), z (towards the camera) from the aircraft, then width. Few and large:
 * every pixel they cover is drawn again. The front ones hide the rear half in chapter 3.
 */
const FRONT = [17, -1, 22, 36, 30, 6, 28, 26, 3, -9, 30, 30, -38, -18, 18, 40];
const BACK = [-12, 12, -50, 80, 48, -6, -60, 95, -75, -22, -40, 70, 16, -30, -30, 90, 62, 26, -70, 75];
const WISPS = Array.from({ length: 16 }, (_, i) => [(i * 67) % 260, ((i * 13) % 22) - 8, ((i * 29) % 76) - 38, 16 + ((i * 7) % 18)]).flat();
/** Wingtips of the model: where the vapour leaves. */
const TIPS = [32.2, -32.2];
const VAPOUR_LENGTH = 46;
const FLOOR_Y = -70;
const TRAIL_LENGTH = 90;
/** Cloud banks in a ring round the flight, standing on the floor. */
const BANKS = Array.from({ length: 26 }, (_, i) => {
  const angle = i * 2.39996;
  const radius = 280 + ((i * 97) % 260);
  return [Math.cos(angle) * radius, FLOOR_Y + 12 + ((i * 31) % 26), Math.sin(angle) * radius, 80 + ((i * 53) % 90)];
}).flat();
/** Thin haze drifting over the field, behind the aircraft. */
const HAZE = [-90, -1, -55, 90, 40, 1, -80, 120, 120, -2, -40, 70, -20, 0, -120, 150];
/** Tiling value noise, built once and shared by the puffs and the floor. */
function noiseTexture(size = 256) {
  const data = new Uint8Array(size * size);
  const hash = (x: number, y: number) => {
    const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const ease = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number, period: number) => {
    const [ix, iy] = [Math.floor(x), Math.floor(y)];
    const [tx, ty] = [ease(x - ix), ease(y - iy)];
    const at = (dx: number, dy: number) => hash((ix + dx) % period, (iy + dy) % period);
    return (at(0, 0) * (1 - tx) + at(1, 0) * tx) * (1 - ty) + (at(0, 1) * (1 - tx) + at(1, 1) * tx) * ty;
  };
  for (let i = 0; i < data.length; i++) {
    let sum = 0;
    for (let period = 4, weight = 0.53; period <= 32; period *= 2, weight /= 2)
      sum += noise(((i % size) * period) / size, (Math.floor(i / size) * period) / size, period) * weight;
    data[i] = Math.min(255, sum * 255);
  }
  const texture = new DataTexture(data, size, size, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Puffs: one draw call for all of them. */
function Billboards({ name, data, attribute, order, depthTest, lite, ...shader }: { name: string; data: number[]; attribute: string; order: number; depthTest: boolean; lite?: boolean; uniforms: ShaderMaterial["uniforms"]; vertexShader: string; fragmentShader: string }) {
  const array = useMemo(() => new Float32Array(data), [data]);
  const total = data.length / 4;
  return (
    <instancedMesh name={name} args={[undefined, undefined, total]} count={lite ? Math.ceil(total * 0.6) : total} renderOrder={order} frustumCulled={false}>
      <planeGeometry>
        <instancedBufferAttribute attach={`attributes-${attribute}`} args={[array, 4]} />
      </planeGeometry>
      <shaderMaterial {...shader} transparent depthWrite={false} depthTest={depthTest} />
    </instancedMesh>
  );
}

/** The cloud the aircraft flies through, the cloud floor under it, and the trail behind its wings. */
export function Clouds({ look, lite, flight }: { look: Look; lite?: boolean; flight: RefObject<Flight> }) {
  const group = useRef<Group>(null);
  const facing = useRef<Group>(null);
  const trails = useRef<Group>(null);
  const engines = useRef<Vector3[]>([]);
  const [noise] = useState(noiseTexture);
  useEffect(() => () => noise.dispose(), [noise]);

  const uniforms = useMemo(() => {
    // As the screen shows them, like the sky's own cloud colour.
    const color = (hex: string) => ({ value: new Color(hex).convertLinearToSRGB() });
    const { lit, shade, puff } = look.cloud;
    const puffs = (parallax: number) => ({ noise: { value: noise }, lit: color(puff), shade: color(shade), opacity: { value: 0 }, time: { value: 0 }, progress: { value: 0 }, parallax: { value: parallax } });
    return {
      front: puffs(95),
      back: puffs(40),
      floor: { noise: { value: noise }, lit: color(lit), shade: color(shade), opacity: { value: 0 }, offset: { value: 0 }, poster: { value: 0 }, sun: color(look.poster.sun), sea: { value: look.poster.sea } },
      wisps: { noise: { value: noise }, lit: color(puff), shade: color(puff), opacity: { value: 0 }, time: { value: 0 }, offset: { value: 0 } },
      veil: { noise: { value: noise }, lit: color(puff), opacity: { value: 0 }, progress: { value: 0 }, time: { value: 0 } },
      vapour: { lit: color(look.vapour), opacity: { value: 0 }, time: { value: 0 } },
      trail: { lit: color(lit), opacity: { value: 0 } },
      banks: { noise: { value: noise }, lit: color(lit), shade: color(puff), opacity: { value: 0 }, offset: { value: 0 } },
      haze: { noise: { value: noise }, lit: color(puff), shade: color(shade), opacity: { value: 0 }, offset: { value: 0 } },
    };
  }, [look, noise]);

  useFrame(({ camera, scene }) => {
    const { shot, progress, time: seconds, pass } = flight.current;
    const time = seconds * MOTION.air;
    const opacity: Record<string, number> = {
      front: 0.8 * shot.cloud,
      back: 0.65 * shot.cloud,
      wisps: 0.5 * shot.cloud,
      veil: shot.veil,
      // From just after lift-off until the engines' smoke takes over in the pass.
      vapour: shot.visible ? 0.55 * smooth(1, 9, shot.altitude) * (1 - smooth(0.2, 1.6, pass)) : 0,
      floor: shot.above,
      trail: 0.55 * shot.above * (1 - shot.quiet) * (1 - shot.dim),
      banks: 0.6 * shot.above,
      haze: 0.08 * (1 - Math.min(1, shot.altitude / 8)),
    };
    group.current?.traverse((object) => {
      const { uniforms: own } = ((object as Mesh).material ?? {}) as Partial<ShaderMaterial>;
      if (!own) return;
      own.opacity.value = opacity[object.name];
      object.visible = opacity[object.name] > 0.005;
      if (own.time) own.time.value = time;
      if (own.progress) own.progress.value = 2 + (progress - 2) * MOTION.air;
      if (own.offset) own.offset.value = progress * 260 * MOTION.air + time * 5;
      if (own.poster) own.poster.value = shot.poster;
      if (own.sea) own.sea.value = look.poster.sea * (1 - 0.3 * shot.shade);
      // The haze creeps; its shader shares the banks', which move a quarter of the offset.
      if (object.name === "haze") own.offset.value = seconds * 14;
    });
    facing.current?.quaternion.copy(camera.quaternion);

    const aircraft = scene.getObjectByName("aircraft");
    if (!aircraft || !trails.current) return;
    trails.current.position.copy(aircraft.position);
    trails.current.quaternion.copy(aircraft.quaternion);
    if (engines.current.length) return;
    // All four engines, found from their propellers once the model is in.
    const found: Vector3[] = [];
    aircraft.updateWorldMatrix(true, true);
    aircraft.traverse((object) => {
      if (/^prop-.*-front$/.test(object.name)) found.push(aircraft.worldToLocal(object.getWorldPosition(new Vector3())));
    });
    engines.current = found.sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
    engines.current.slice(0, 2).forEach((engine, i) => trails.current!.children[i]?.position.set(engine.x + 8 + TRAIL_LENGTH / 2, engine.y, engine.z));
  });

  return (
    <group ref={group}>
      <mesh name="floor" rotation-x={-Math.PI / 2} position-y={FLOOR_Y} renderOrder={1} visible={false}>
        <planeGeometry args={[4000, 4000]} />
        <shaderMaterial uniforms={uniforms.floor} vertexShader={floorVertex} fragmentShader={floorFragment} transparent depthWrite={false} />
      </mesh>
      <Billboards name="banks" lite={lite} data={BANKS} attribute="puff" order={2} depthTest uniforms={uniforms.banks} vertexShader={bankVertex} fragmentShader={puffFragment} />
      <Billboards name="haze" data={HAZE} attribute="puff" order={2} depthTest uniforms={uniforms.haze} vertexShader={bankVertex} fragmentShader={puffFragment} />
      {/* In the world, along the aircraft's axis. No depth test: they veil parts of it as they pass. */}
      <Billboards name="wisps" lite={lite} data={WISPS} attribute="puff" order={5} depthTest={false} uniforms={uniforms.wisps} vertexShader={wispVertex} fragmentShader={puffFragment} />
      <mesh name="veil" renderOrder={20} visible={false} frustumCulled={false}>
        <planeGeometry />
        <shaderMaterial uniforms={uniforms.veil} vertexShader={veilVertex} fragmentShader={veilFragment} transparent depthWrite={false} depthTest={false} />
      </mesh>
      <group ref={facing}>
        <Billboards name="back" lite={lite} data={BACK} attribute="puff" order={2} depthTest uniforms={uniforms.back} vertexShader={puffVertex} fragmentShader={puffFragment} />
        {/* No depth test: a puff that cut through the aircraft would show a hard line. */}
        <Billboards name="front" lite={lite} data={FRONT} attribute="puff" order={4} depthTest={false} uniforms={uniforms.front} vertexShader={puffVertex} fragmentShader={puffFragment} />
      </group>
      <group ref={trails}>
        {[0, 1].map((i) => (
          <mesh key={i} name="trail" rotation-x={-Math.PI / 2} renderOrder={3} visible={false}>
            <planeGeometry args={[TRAIL_LENGTH, 1.8]} />
            <shaderMaterial uniforms={uniforms.trail} vertexShader={trailVertex} fragmentShader={trailFragment} transparent depthWrite={false} />
          </mesh>
        ))}
        {TIPS.map((z) => (
          <mesh key={z} name="vapour" position={[-3.4 + VAPOUR_LENGTH / 2, -0.4, z]} renderOrder={3} visible={false} frustumCulled={false}>
            <planeGeometry args={[VAPOUR_LENGTH, 1.1, 24, 1]} />
            <shaderMaterial uniforms={uniforms.vapour} vertexShader={vapourVertex} fragmentShader={vapourFragment} transparent depthWrite={false} side={DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
