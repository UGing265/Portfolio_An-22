import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { Color, Mesh, Texture, type Camera, type Group, type Material, type Object3D, type Scene, type WebGLRenderer, Box3, CircleGeometry, DoubleSide, MeshBasicMaterial } from "three";
import { AircraftLights } from "./aircraft-lights";
import { drift, engineAt, type Flight } from "./flight-motion";
import { MOTION } from "./framing";
import type { Look } from "./looks";
import { MODEL_URL } from "./scene-constants";

const PARKED_SPIN = 1.6; // radians per second
const ENGINES = ["left-outer", "left-inner", "right-inner", "right-outer"]; // the order they start in
const GEAR_TRAVEL = 2.4; // how far a leg slides up into the hull

type An22ModelProps = {
  look: Look;
  still?: boolean;
  flight?: RefObject<Flight>;
  step: (delta: number) => number;
  onReady: () => void;
};

/**
 * A thin lit edge on surfaces that face up or sideways, so the outline stands off the night sky.
 * `shade` darkens the whole aircraft where it stands behind a project's picture.
 */
function addEdgeLight(material: Material, edgeColor: { value: Color }, shade: { value: number }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.edgeColor = edgeColor;
    shader.uniforms.shade = shade;
    shader.fragmentShader = `uniform vec3 edgeColor;\nuniform float shade;\n${shader.fragmentShader}`.replace(
      "#include <opaque_fragment>",
      `float grazing = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
      outgoingLight += edgeColor * grazing * smoothstep(-0.1, 0.5, transformDirectionByInverseViewMatrix(normal, viewMatrix).y);
      outgoingLight *= shade;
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

/** A faint disc the size of the blades, turning with them. */
function blurDisc(propeller: Object3D) {
  const box = new Box3();
  for (const child of propeller.children.length ? propeller.children : [propeller]) {
    if (!(child instanceof Mesh)) continue;
    child.geometry.computeBoundingBox();
    // The model is quantized: a mesh's size is in its own scale.
    child.updateMatrix();
    box.union(child.geometry.boundingBox!.clone().applyMatrix4(child.matrix));
  }
  if (propeller instanceof Mesh) {
    propeller.geometry.computeBoundingBox();
    box.union(propeller.geometry.boundingBox!);
  }
  const radius = Math.max(box.max.y, box.max.z, -box.min.y, -box.min.z);
  const disc = new Mesh(new CircleGeometry(radius, 24), new MeshBasicMaterial({ color: "#2a313c", transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }));
  disc.name = "blur";
  disc.rotation.y = Math.PI / 2;
  return disc;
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
  const sinceStart = useRef(-1);
  // Shared by every material's shader, so a new look recolours the edge without recompiling.
  const edgeColor = useRef({ value: new Color() });
  const shade = useRef({ value: 1 });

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
      // Nose is -X, so a negative turn about Z lifts it.
      // Alive: a heavy heave, roll and pitch in the air, a light tremble of the body on the ground.
      const { time } = flight.current;
      const air = still ? 0 : Math.min(1, shot.altitude / 10);
      const tremble = still ? 0 : (1 - air) * 0.04 * engineAt(sinceStart.current, 0);
      root.rotation.set(shot.bank + air * 0.012 * drift(time, 2), yaw + shot.about, -shot.pitch + air * 0.006 * drift(time, 3), "YZX");
      root.position.set(shot.craft[0], shot.craft[1] + air * 0.7 * drift(time, 4) + tremble * Math.sin(time * 31), shot.craft[2]);
      root.visible = shot.visible;
      shade.current.value = 1 - 0.45 * shot.dim;
    } else {
      root.rotation.y = yaw;
    }

    if (!propellers.current.length) {
      root.traverse((object) => {
        if (/^prop-.*-(front|rear)$/.test(object.name)) {
          propellers.current.push(object);
          if (flight && !object.getObjectByName("blur")) object.add(blurDisc(object));
        }
        // The scene is cached between mounts, so remember the lowered height once.
        if (/^gear-(main-left|main-right|nose)$/.test(object.name))
          gear.current.push({ leg: object, down: (object.userData.down ??= object.position.z) });
        // The blur discs are unlit: no edge light (their shader has no normal) and no shadow.
        if (!(object instanceof Mesh) || object.name === "blur") return;
        object.castShadow = true;
        [object.material].flat().forEach((m) => addEdgeLight(m, edgeColor.current, shade.current));
      });
    }
    const up = shot?.gearUp ?? 0;
    for (const { leg, down } of gear.current) {
      // The pivots live in the source model's space, where Z is up.
      leg.position.z = down + GEAR_TRAVEL * up;
      leg.visible = up < 1;
    }
    // On the landing the engines start on the clock. Scrolling on hurries them; loaded mid-page, they are running.
    if (flight) {
      const { every, spool, hurry } = MOTION.engines;
      const { progress, target } = flight.current;
      if (sinceStart.current < 0) sinceStart.current = progress > 0.05 ? 3 * every + spool : 0;
      // Not behind the loading cover: the engines start as it lifts.
      else if (document.documentElement.dataset.loading !== "") sinceStart.current += delta * (target > 0.05 ? hurry : 1);
    }
    for (const propeller of still ? [] : propellers.current) {
      // Front and rear propellers of each engine turn in opposite directions.
      const direction = propeller.name.endsWith("front") ? 1 : -1;
      const engine = ENGINES.findIndex((name) => propeller.name.startsWith(`prop-${name}`));
      const speed = shot ? shot.spin * engineAt(sinceStart.current, engine) : PARKED_SPIN;
      propeller.rotation.x += direction * speed * delta;
      // At speed the blades read as a disc.
      const disc = propeller.getObjectByName("blur") as Mesh<CircleGeometry, MeshBasicMaterial> | undefined;
      if (disc) disc.material.opacity = 0.24 * Math.min(1, Math.max(0, (speed - MOTION.idle / 2) / MOTION.idle));
    }

    // The landing only, before it is shown.
    if (flight && frames.current === 0) warmUp(gl, world, camera);
    // Report on the second frame, when the first one with the model is on screen.
    if (frames.current < 2 && ++frames.current === 2) onReady();
  });

  return (
    <group ref={group} name="aircraft">
      <primitive object={scene} dispose={null} />
      <AircraftLights strength={look.lights} still={still} />
    </group>
  );
}
