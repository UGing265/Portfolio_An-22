import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Color, Mesh, Texture, type Group, type Material, type Object3D } from "three";
import type { Look } from "./looks";
import { MODEL_URL } from "./scene-constants";

const PROPELLER_SPEED = 1.6; // radians per second

type An22ModelProps = { look: Look; still?: boolean; step: (delta: number) => number; onReady: () => void };

/** A thin lit edge on surfaces that face up or sideways, so the outline stands off the night sky. */
function addEdgeLight(material: Material, edgeColor: { value: Color }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.edgeColor = edgeColor;
    shader.fragmentShader = `uniform vec3 edgeColor;\n${shader.fragmentShader}`.replace(
      "#include <opaque_fragment>",
      `float grazing = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
      outgoingLight += edgeColor * grazing * smoothstep(-0.1, 0.5, transformDirectionByInverseViewMatrix(normal, viewMatrix).y);
      #include <opaque_fragment>`,
    );
  };
  material.needsUpdate = true;
}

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

export function An22Model({ look, still, step, onReady }: An22ModelProps) {
  // No Draco (its decoder would come from a CDN). Meshopt's decoder is bundled with the app.
  const { scene } = useGLTF(MODEL_URL, false, true);
  const group = useRef<Group>(null);
  const propellers = useRef<Object3D[]>([]);
  const frames = useRef(0);
  // Shared by every material's shader, so a new look recolours the edge without recompiling.
  const edgeColor = useRef({ value: new Color() });

  useLayoutEffect(() => {
    edgeColor.current.value.set(look.edge.color).multiplyScalar(look.edge.strength);
  }, [look]);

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
        if (!(object instanceof Mesh)) return;
        object.castShadow = true;
        [object.material].flat().forEach((m) => addEdgeLight(m, edgeColor.current));
      });
    }
    for (const propeller of still ? [] : propellers.current) {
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
