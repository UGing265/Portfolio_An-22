import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Mesh, Texture, type Group, type Object3D } from "three";
import { MODEL_URL } from "./scene-constants";

const PROPELLER_SPEED = 1.6; // radians per second

type An22ModelProps = { step: (delta: number) => number; onReady: () => void };

function disposeTree(root: Object3D) {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat()) {
      for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
      material.dispose();
    }
  });
}

export function An22Model({ step, onReady }: An22ModelProps) {
  // No Draco (its decoder would come from a CDN). Meshopt's decoder is bundled with the app.
  const { scene } = useGLTF(MODEL_URL, false, true);
  const group = useRef<Group>(null);
  const propellers = useRef<Object3D[]>([]);
  const frames = useRef(0);

  // Frees GPU memory. The parsed model stays cached; three uploads it again if it is shown again.
  useEffect(() => () => disposeTree(scene), [scene]);

  useFrame((_, rawDelta) => {
    // The first frame after a pause reports the whole pause.
    const delta = Math.min(rawDelta, 0.05);
    const root = group.current;
    if (!root) return;
    root.rotation.y = step(delta);

    if (!propellers.current.length) {
      root.traverse((object) => {
        if (/^prop-.*-(front|rear)$/.test(object.name)) propellers.current.push(object);
      });
    }
    for (const propeller of propellers.current) {
      // Front and rear propellers of each engine turn in opposite directions.
      const direction = propeller.name.endsWith("front") ? 1 : -1;
      propeller.rotation.x += direction * PROPELLER_SPEED * delta;
    }

    // Report on the second frame, when the first one with the model is on screen.
    if (frames.current < 2 && ++frames.current === 2) onReady();
  });

  return (
    <group ref={group}>
      <primitive object={scene} dispose={null} />
    </group>
  );
}
