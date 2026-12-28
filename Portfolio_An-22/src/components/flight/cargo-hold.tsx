import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { Color, Mesh, MeshBasicMaterial, PlaneGeometry, Texture, Vector3, type PerspectiveCamera, type Group, type Material, type Object3D } from "three";
import { projects } from "@/content/projects";
import { CRATES, HOLD } from "./cargo";
import { FIRST_PROJECT } from "./framing";
import type { Flight } from "./flight-motion";
import { buildHold } from "./hold-model";
import { holdUi } from "./hold-ui";
import type { Look } from "./looks";

/** Puts a crate's HTML over it: the button on the crate, the beam and the hologram above. */
function place(anchor: HTMLElement, index: number, active: boolean, inside: boolean, camera: PerspectiveCamera, size: { width: number; height: number }, point: Vector3) {
  const { x, z } = CRATES[index];
  let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
  let ahead = inside;
  for (let i = 0; ahead && i < 8; i++) {
    point.set(x + (i & 1 ? 2.3 : -2.3), HOLD.floor + (i & 2 ? 6 : 0), z + (i & 4 ? 2 : -2)).applyMatrix4(camera.matrixWorldInverse);
    ahead = point.z < -camera.near;
    point.applyMatrix4(camera.projectionMatrix);
    const [px, py] = [((point.x + 1) / 2) * size.width, ((1 - point.y) / 2) * size.height];
    [left, right, top, bottom] = [Math.min(left, px), Math.max(right, px), Math.min(top, py), Math.max(bottom, py)];
  }
  const shown = ahead && right > 0 && left < size.width && top < size.height;
  anchor.toggleAttribute("data-shown", shown);
  anchor.toggleAttribute("data-active", shown && active);
  if (!shown) return;
  // Only what is on screen.
  [left, right, top, bottom] = [Math.max(0, left), Math.min(size.width, right), Math.max(64, top), Math.min(size.height, bottom)];
  Object.assign(anchor.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${Math.max(0, bottom - top)}px` });
  const lead = anchor.querySelector(".lead path")!;
  const panel = anchor.lastElementChild as HTMLElement;
  const [art, text] = panel.children as HTMLCollectionOf<HTMLElement>;
  const middle = (left + right) / 2;
  // The picture stands over its cargo, the words towards the wall, away from the glow of the ramp.
  const flip = middle < size.width * 0.5;
  panel.toggleAttribute("data-flip", flip);
  const px = Math.min(size.width - panel.offsetWidth - 16, Math.max(16, flip ? middle + art.offsetWidth / 2 - panel.offsetWidth : middle - art.offsetWidth / 2));
  const y = Math.max(72, top - 48 - panel.offsetHeight);
  const beamTop = y + art.offsetHeight + 4;
  // A little into the box round the cargo, where the cargo itself is.
  const lid = top + (bottom - top) * 0.25;
  anchor.style.setProperty("--panel-x", `${px}px`);
  anchor.style.setProperty("--panel-y", `${y}px`);
  anchor.style.setProperty("--beam-x", `${middle}px`);
  anchor.style.setProperty("--beam-top", `${beamTop}px`);
  anchor.style.setProperty("--beam-height", `${Math.max(0, lid - beamTop)}px`);
  // Under the words, down the gap beside the picture, then to the cargo: the line never crosses the picture.
  const textLeft = flip ? px : px + panel.offsetWidth - text.offsetWidth;
  const [far, close] = flip ? [textLeft, textLeft + text.offsetWidth] : [textLeft + text.offsetWidth, textLeft];
  const gap = close + (flip ? 10 : -10);
  lead.setAttribute("d", `M${far} ${y + text.offsetHeight + 8}H${gap}V${Math.max(y + text.offsetHeight + 8, beamTop + 6)}L${middle + (flip ? -24 : 24)} ${lid}`);
}

const LABELS = projects.map(({ slug, title, badge }) => ({ slug, name: title, unfinished: Boolean(badge) }));

function dispose(root: Object3D) {
  root.traverse((object) => {
    const { geometry, material } = object as Mesh;
    geometry?.dispose();
    for (const one of [material ?? []].flat() as Material[]) {
      for (const value of Object.values(one)) if (value instanceof Texture) value.dispose();
      one.dispose();
    }
  });
}

/** The hold, built shortly before the camera gets there, and the burst of light that covers the way in and out. */
export function CargoHold({ look, flight }: { look: Look; flight: RefObject<Flight> }) {
  const root = useRef<Group>(null);
  const hold = useRef<ReturnType<typeof buildHold>>(null);
  const veil = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null);
  const levels = useRef(CRATES.map(() => 0));
  const corner = useRef(new Vector3());

  useEffect(
    () => () => {
      if (hold.current) dispose(hold.current.group);
      hold.current = null;
    },
    [],
  );

  useFrame(({ gl, camera, scene, size }, delta) => {
    const { shot, progress, time, calm } = flight.current;
    if (!hold.current && !calm && progress > 2.4 && root.current) {
      hold.current = buildHold(look, LABELS);
      root.current.add(hold.current.group);
      gl.compile(hold.current.group, camera, scene);
    }
    if (hold.current) {
      hold.current.group.visible = shot.inside;
    }
    const inside = shot.inside && shot.hatch < 0.5;
    // The pointer beats the scroll: with neither, the project the page rests on opens by itself.
    const rest = Math.abs(progress - Math.round(progress)) < 0.4 ? Math.round(progress) - FIRST_PROJECT : -1;
    const active = !inside ? -1 : holdUi.open >= 0 ? holdUi.open : holdUi.pointed >= 0 ? holdUi.pointed : rest;
    const ease = 1 - Math.exp(-9 * Math.min(delta, 0.05));
    levels.current.forEach((level, i) => (levels.current[i] = level + ((i === active ? 1 : 0) - level) * ease));
    if (hold.current && shot.inside) hold.current.update(time, levels.current, holdUi.near, holdUi.zoom, holdUi.pointer);
    camera.updateMatrixWorld();
    holdUi.anchors.forEach((anchor, i) => anchor && place(anchor, i, i === active, inside, camera as PerspectiveCamera, size, corner.current));
    const outside = scene.getObjectByName("outside");
    if (outside) outside.visible = !shot.inside;
    const mesh = veil.current;
    if (!mesh) return;
    mesh.visible = shot.hatch > 0.001;
    mesh.material.opacity = shot.hatch;
    // Held just past the near plane, wide enough for any screen.
    camera.getWorldDirection(mesh.position).multiplyScalar(6).add(camera.position);
    mesh.quaternion.copy(camera.quaternion);
  });

  return (
    <group ref={root}>
      <mesh ref={veil} visible={false} renderOrder={20} frustumCulled={false}>
        <planeGeometry args={[60, 40]} />
        <meshBasicMaterial color={new Color(look.air)} transparent depthTest={false} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}
