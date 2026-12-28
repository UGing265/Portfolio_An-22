import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { Color, Mesh, Texture, type Camera, type Group, type Material, type Object3D, type Scene, type WebGLRenderer } from "three";
import type { Flight } from "./framing";
import type { Look } from "./looks";
import { FORWARD, MODEL_URL } from "./scene-constants";

const PARKED_SPIN = 1.6; // radians per second
const GEAR_TRAVEL = 2.4; // how far a leg slides up into the hull
const AWAY_DISTANCE = 300;
// Yaw that points the nose (model -X) the way the landing camera looks.
const AWAY_YAW = Math.atan2(FORWARD[1], -FORWARD[0]);

type An22ModelProps = {
  look: Look;
  still?: boolean;
  flight?: RefObject<Flight>;
  step: (delta: number) => number;
  onReady: () => void;
};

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

/** Draws everything once, hidden or not, so no shader is compiled or uploaded mid-scroll. */
function warmUp(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  const hidden: Object3D[] = [];
  const culled: Object3D[] = [];
  scene.traverse((object) => {
    if (!object.visible) hidden.push(object);
    if (object.frustumCulled) culled.push(object);
    object.visible = true;
    object.frustumCulled = false;
  });
  gl.render(scene, camera);
  for (const object of hidden) object.visible = false;
  for (const object of culled) object.frustumCulled = true;
}

export function An22Model({ look, still, flight, step, onReady }: An22ModelProps) {
  // No Draco (its decoder would come from a CDN). Meshopt's decoder is bundled with the app.
  const { scene } = useGLTF(MODEL_URL, false, true);
  const group = useRef<Group>(null);
  const propellers = useRef<Object3D[]>([]);
  const gear = useRef<{ leg: Object3D; down: number }[]>([]);
  const frames = useRef(0);
  // Shared by every material's shader, so a new look recolours the edge without recompiling.
  const edgeColor = useRef({ value: new Color() });

  useLayoutEffect(() => {
    edgeColor.current.value.set(look.edge.color).multiplyScalar(look.edge.strength);
  }, [look]);

  // Frees GPU memory. The parsed model stays cached; three uploads it again if it is shown again.
  useEffect(() => () => disposeTree(scene), [scene]);

  useFrame(({ gl, scene: world, camera }, rawDelta) => {
    // The first frame after a pause reports the whole pause.
    const delta = Math.min(rawDelta, 0.05);
    const root = group.current;
    if (!root) return;
    const shot = flight?.current.shot;
    let yaw = step(delta);
    if (shot) {
      // Ease home the short way round, however often the visitor has spun it.
      if (shot.drag < 1) yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)) * shot.drag;
      yaw += AWAY_YAW * shot.away;
      // Nose is -X, so a negative turn about Z lifts it.
      root.rotation.set(0, yaw, -shot.pitch, "YZX");
      root.position.set(FORWARD[0] * AWAY_DISTANCE * shot.away, shot.lift, FORWARD[1] * AWAY_DISTANCE * shot.away);
    } else {
      root.rotation.y = yaw;
    }

    if (!propellers.current.length) {
      root.traverse((object) => {
        if (/^prop-.*-(front|rear)$/.test(object.name)) propellers.current.push(object);
        // The scene is cached between mounts, so remember the lowered height once.
        if (/^gear-(main-left|main-right|nose)$/.test(object.name))
          gear.current.push({ leg: object, down: (object.userData.down ??= object.position.z) });
        if (!(object instanceof Mesh)) return;
        object.castShadow = true;
        [object.material].flat().forEach((m) => addEdgeLight(m, edgeColor.current));
      });
    }
    const up = shot?.gearUp ?? 0;
    for (const { leg, down } of gear.current) {
      // The pivots live in the source model's space, where Z is up.
      leg.position.z = down + GEAR_TRAVEL * up;
      leg.visible = up < 1;
    }
    for (const propeller of still ? [] : propellers.current) {
      // Front and rear propellers of each engine turn in opposite directions.
      const direction = propeller.name.endsWith("front") ? 1 : -1;
      propeller.rotation.x += direction * (shot?.spin ?? PARKED_SPIN) * delta;
    }

    // The landing only, before it is shown.
    if (flight && frames.current === 0) warmUp(gl, world, camera);
    // Report on the second frame, when the first one with the model is on screen.
    if (frames.current < 2 && ++frames.current === 2) onReady();
  });

  return (
    <group ref={group} name="aircraft">
      <primitive object={scene} dispose={null} />
    </group>
  );
}
