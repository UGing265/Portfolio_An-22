import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, DoubleSide, Object3D, type InstancedMesh } from "three";
import { Halos } from "./halos";
import type { Look } from "./looks";
import { ahead, FORWARD, GROUND_Y } from "./scene-constants";

const HILL_STEPS = 240;

/** A ring of ridge line, as a silhouette against the horizon glow. */
function Hills({ radius, height, seed, color }: { radius: number; height: number; seed: number; color: string }) {
  const positions = useMemo(() => {
    const array: number[] = [];
    const point = (i: number) => {
      const angle = (i / HILL_STEPS) * Math.PI * 2;
      // Whole frequencies, so the ring closes on itself.
      const wave = Math.sin(angle * 7 + seed) * 0.5 + Math.sin(angle * 17 + seed * 3) * 0.3 + Math.sin(angle * 41) * 0.2;
      const top = GROUND_Y + height * (0.6 + 0.4 * wave);
      return [Math.cos(angle) * radius, top, Math.sin(angle) * radius];
    };
    for (let i = 0; i < HILL_STEPS; i++) {
      const [a, b] = [point(i), point(i + 1)];
      const low = (p: number[]) => [p[0], GROUND_Y, p[2]];
      array.push(...low(a), ...low(b), ...b, ...low(a), ...b, ...a);
    }
    return new Float32Array(array);
  }, [radius, height, seed]);

  return (
    <mesh>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <meshBasicMaterial color={color} side={DoubleSide} fog={false} />
    </mesh>
  );
}

// Boxes as [side, width, height], in one far row facing the camera.
const DISTANCE = 430;
const BUILDINGS = [
  [45, 90, 13],
  [105, 40, 19],
  [150, 56, 10],
  [-48, 5, 24], // control tower shaft
  [-48, 13, 6], // its cab, raised onto the shaft below
];
const CAB_BASE = 22;
const YAW = Math.atan2(-FORWARD[0], -FORWARD[1]);

// Window positions as [side, height]: terminal rows, then the tower cab.
const WINDOWS = [
  ...Array.from({ length: 26 }, (_, i) => [5 + i * 3.2, 7]),
  ...Array.from({ length: 10 }, (_, i) => [90 + i * 3.4, i % 3 ? 13 : 8]),
  ...Array.from({ length: 12 }, (_, i) => [126 + i * 4, 5]),
  ...Array.from({ length: 4 }, (_, i) => [-52 + i * 2.7, CAB_BASE + 3]),
];

function Buildings({ look, landing }: { look: Look; landing?: boolean }) {
  const windows = useRef<InstancedMesh>(null);
  const glow = useMemo(() => new Color(look.scenery.window).multiplyScalar(look.scenery.windowGlow), [look]);

  // Off the landing the camera moves, so the panes sit on the wall; the landing keeps its picture.
  const lit = useMemo(() => {
    const positions = WINDOWS.flatMap(([side, height]) => {
      const [x, z] = ahead(DISTANCE - (landing ? 9 : 7.1), side);
      return [x, GROUND_Y + height, z];
    });
    return { positions: new Float32Array(positions), diameters: new Float32Array(WINDOWS.length).fill(11) };
  }, [landing]);

  useLayoutEffect(() => {
    const mesh = windows.current;
    if (!mesh) return;
    const dummy = new Object3D();
    WINDOWS.forEach((_, i) => {
      dummy.position.fromArray(lit.positions, i * 3);
      dummy.rotation.y = YAW;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [lit]);

  return (
    <>
      {BUILDINGS.map(([side, width, height], i) => {
        const [x, z] = ahead(DISTANCE, side);
        const base = i === BUILDINGS.length - 1 ? CAB_BASE : 0;
        return (
          <mesh key={i} position={[x, GROUND_Y + base + height / 2, z]} rotation-y={YAW}>
            <boxGeometry args={[width, height, 14]} />
            {/* Sunlight gives the walls separate faces; at night they are flat silhouettes. */}
            {look.shadow ? (
              <meshLambertMaterial color={look.scenery.wall} fog={false} />
            ) : (
              <meshBasicMaterial color={landing ? look.scenery.building : look.scenery.wall} fog={false} />
            )}
          </mesh>
        );
      })}
      <instancedMesh ref={windows} args={[undefined, undefined, WINDOWS.length]}>
        <planeGeometry args={look.scenery.windowSize} />
        <meshBasicMaterial color={glow} fog={false} />
      </instancedMesh>
      {look.halo.strength > 0 && (
        <Halos {...lit} color={look.scenery.window} strength={look.halo.strength * 0.4} />
      )}
    </>
  );
}

export function Scenery({ look, landing }: { look: Look; landing?: boolean }) {
  return (
    <>
      <group name="hills">
        <Hills radius={860} height={46} seed={1} color={look.scenery.hillFar} />
        <Hills radius={700} height={24} seed={4} color={look.scenery.hillNear} />
      </group>
      <group name="buildings">
        <Buildings look={look} landing={landing} />
      </group>
    </>
  );
}
