// One shape for each project, on the same dark pallet. Low poly and unlit: the light is painted into the
// vertices, brightest from above and from the ramp behind.
import { BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, EdgesGeometry, Group, Line, LineBasicMaterial, LineDashedMaterial, LineSegments, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3, type Object3D } from "three";

const WHITE = "#e4e9f2";
const GREY = "#9aa6b8";
const GRAPHITE = "#2b3342";
const COBALT = "#2b55bd";
const NAVY = "#1d3a85";
const SKY = "#8db6e0";

/** `level`: how far it is picked out, `open`: how far the glide to it has gone, `look`: the pointer, -1 to 1. */
export type Act = (time: number, level: number, open: number, look: [number, number]) => void;

export function kit(tint: Color, rim: string) {
  const edge = new LineBasicMaterial({ color: rim, transparent: true, opacity: 0.55, fog: false });
  /** A mesh with its light in the vertices; `outlined` gives it the bright edges of a backlight. */
  const part = (parent: Object3D, geometry: BufferGeometry, color: string, at: number[] = [0, 0, 0], outlined = false) => {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.computeVertexNormals();
    const normal = flat.getAttribute("normal");
    const light = new Float32Array(normal.count * 3);
    for (let i = 0; i < normal.count; i++) {
      const lit = 0.34 + 0.42 * Math.max(0, normal.getY(i)) + 0.3 * Math.max(0, normal.getX(i)) + 0.18 * Math.abs(normal.getZ(i));
      light.fill(lit, i * 3, i * 3 + 3);
    }
    flat.setAttribute("color", new BufferAttribute(light, 3));
    const mesh = new Mesh(flat, new MeshBasicMaterial({ color: new Color(color).multiply(tint), vertexColors: true, fog: false }));
    mesh.position.set(at[0], at[1], at[2]);
    if (outlined) mesh.add(new LineSegments(new EdgesGeometry(flat, 40), edge));
    parent.add(mesh);
    return mesh;
  };
  const group = (parent: Object3D, at: number[] = [0, 0, 0]) => {
    const child = new Group();
    child.position.set(at[0], at[1], at[2]);
    parent.add(child);
    return child;
  };
  return { part, group };
}

type Kit = ReturnType<typeof kit>;

/** RecipeHub: a giant takeaway cup. Its lid pops up. */
function cup({ part, group }: Kit, root: Group): Act {
  part(root, new CylinderGeometry(1.45, 1.05, 3.1, 12), WHITE, [0, 1.55, 0], true);
  part(root, new CylinderGeometry(1.35, 1.2, 1.1, 12), COBALT, [0, 1.6, 0]);
  const mark = part(root, new CircleGeometry(0.34, 5), WHITE, [1.33, 1.6, 0]);
  mark.rotation.y = Math.PI / 2;
  const lid = group(root, [0, 3.1, 0]);
  part(lid, new CylinderGeometry(1.6, 1.6, 0.28, 12), GRAPHITE, [0, 0.14, 0], true);
  part(lid, new CylinderGeometry(1.05, 1.3, 0.34, 12), "#3b4654", [0, 0.45, 0]);
  const straw = part(lid, new CylinderGeometry(0.11, 0.11, 1.8, 6), SKY, [0, 1.3, -0.45]);
  straw.rotation.x = -0.3;
  return (time, level) => (lid.position.y = 3.1 + level * (0.7 + 0.08 * Math.sin(time * 3)));
}

/** MA6_Debt: a safe. The wheel turns, the door opens a little and light falls out. */
function safe({ part, group }: Kit, root: Group): Act {
  part(root, new BoxGeometry(2.8, 3.3, 3.2), GREY, [-0.2, 1.65, 0], true);
  const inside = new Mesh(new CircleGeometry(1.5, 4), new MeshBasicMaterial({ color: "#cfe6ff", fog: false }));
  inside.position.set(1.22, 1.65, 0);
  inside.rotation.set(0, Math.PI / 2, 0);
  root.add(inside);
  const door = group(root, [1.3, 1.65, 1.35]);
  part(door, new BoxGeometry(0.28, 2.9, 2.7), WHITE, [0, 0, -1.35], true);
  for (const y of [-0.9, 0.9]) part(door, new BoxGeometry(0.3, 0.5, 0.22), GRAPHITE, [0.02, y, -0.02]);
  const wheel = group(door, [0.22, 0, -1.35]);
  const ring = part(wheel, new TorusGeometry(0.66, 0.13, 6, 14), GRAPHITE);
  ring.rotation.y = Math.PI / 2;
  const disc = part(wheel, new CylinderGeometry(0.55, 0.55, 0.08, 14), COBALT, [-0.03, 0, 0]);
  disc.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) part(wheel, new BoxGeometry(0.1, 1.5, 0.1), WHITE, [0.08, 0, 0]).rotation.x = (i * Math.PI) / 3;
  part(wheel, new BoxGeometry(0.3, 0.3, 0.3), GRAPHITE, [0.1, 0, 0]);
  return (_, level, open) => {
    wheel.rotation.x = level * 2.4 + open * 2;
    door.rotation.y = level * 0.45 + open * 0.8;
    inside.visible = door.rotation.y > 0.02;
  };
}

/** VChibi: a toy capsule with cat ears and big eyes. It blinks, watches the pointer, then its top opens. */
function capsule({ part, group }: Kit, root: Group): Act {
  const half = (top: boolean) => new SphereGeometry(1.75, 14, 6, 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2);
  part(root, half(false), WHITE, [0, 1.75, 0]);
  part(root, new CylinderGeometry(1.82, 1.82, 0.3, 14), GRAPHITE, [0, 1.75, 0], true);
  part(root, new BoxGeometry(0.3, 0.55, 0.7), GRAPHITE, [1.78, 1.75, 0]);
  part(root, new BoxGeometry(0.06, 0.1, 0.36), SKY, [1.95, 1.75, 0]);
  const top = group(root, [-1.75, 1.75, 0]);
  const dome = group(top, [1.75, 0, 0]);
  part(dome, half(true), COBALT);
  for (const side of [-1, 1]) {
    const ear = part(dome, new ConeGeometry(0.6, 1.1, 4), NAVY, [0, 1.75, side * 1.05], true);
    ear.rotation.x = side * 0.42;
    part(ear, new ConeGeometry(0.3, 0.6, 4), SKY, [0.22, -0.1, 0]);
  }
  const eyes = [-1, 1].map((side) => {
    const eye = group(dome, [1.52, 0.78, side * 0.62]);
    eye.rotation.z = 0.42;
    part(eye, new SphereGeometry(0.5, 10, 8), "#ffffff").scale.set(0.45, 1.05, 0.95);
    const pupil = group(eye, [0.23, 0, 0]);
    part(pupil, new SphereGeometry(0.26, 10, 8), "#0a101c").scale.set(0.45, 1.2, 0.9);
    part(pupil, new SphereGeometry(0.07, 6, 4), "#ffffff", [0.13, 0.13, -0.07]);
    return { eye, pupil };
  });
  return (time, level, open, [x, y]) => {
    top.rotation.z = open * 0.75 + level * 0.12;
    const blink = level > 0.5 && time % 3 < 0.14 ? 0.12 : 1;
    for (const { eye, pupil } of eyes) {
      eye.scale.y = blink;
      // Screen right is -z, the eyes looking out of the picture.
      pupil.position.set(0.23, level * y * 0.12, -level * x * 0.14);
    }
  };
}

/** QueenFlight: a globe on a stand, covered only half way: it is unfinished. A tiny aircraft flies its route. */
function globe({ part, group }: Kit, root: Group): Act {
  part(root, new CylinderGeometry(0.9, 1.3, 0.3, 8), GRAPHITE, [0, 0.15, 0], true);
  part(root, new CylinderGeometry(0.14, 0.14, 0.5, 6), GRAPHITE, [0, 0.5, 0]);
  const arm = part(root, new TorusGeometry(1.95, 0.1, 6, 20, Math.PI * 1.15), GRAPHITE, [0, 2.55, 0]);
  arm.rotation.z = Math.PI * 0.95;
  const world = group(root, [0, 2.55, 0]);
  part(world, new SphereGeometry(1.7, 12, 8, 0, Math.PI), "#9fc0e8");
  world.add(new LineSegments(new EdgesGeometry(new SphereGeometry(1.73, 12, 8), 1), new LineBasicMaterial({ color: "#6f9bff", fog: false })));
  const route = group(root, [0, 2.55, 0]);
  route.rotation.set(0.5, 0, 0.35);
  const around = Array.from({ length: 49 }, (_, i) => new Vector3(Math.cos((i / 48) * Math.PI * 2) * 2.15, 0, Math.sin((i / 48) * Math.PI * 2) * 2.15));
  const path = new Line(new BufferGeometry().setFromPoints(around), new LineDashedMaterial({ color: "#dceaff", dashSize: 0.25, gapSize: 0.18, fog: false }));
  path.computeLineDistances();
  route.add(path);
  const plane = group(route);
  part(plane, new BoxGeometry(0.14, 0.14, 0.75), "#ffffff");
  part(plane, new BoxGeometry(0.85, 0.05, 0.16), "#ffffff");
  part(plane, new BoxGeometry(0.34, 0.05, 0.1), "#ffffff", [0, 0, -0.32]);
  return (time, level) => {
    world.rotation.y = time * (0.15 + 0.35 * level);
    const turn = time * 0.6;
    plane.position.set(Math.cos(turn) * 2.15, 0, Math.sin(turn) * 2.15);
    plane.rotation.y = -turn;
  };
}

/** Nexus: a document under review. A glass goes down it: the line it reads turns red, then blue behind it. */
function sheet({ part, group }: Kit, root: Group): Act {
  part(root, new BoxGeometry(1.6, 0.25, 2.2), GRAPHITE, [0, 0.12, 0], true);
  part(root, new BoxGeometry(0.2, 0.7, 0.3), GRAPHITE, [-0.1, 0.55, 0]);
  part(root, new BoxGeometry(0.16, 3.8, 2.8), WHITE, [0, 2.75, 0], true);
  const bar = (color: string, y: number, width: number, x = 0.11) => part(root, new BoxGeometry(0.04, 0.16, width), color, [x, y, (2.2 - width) / 2]);
  bar(NAVY, 4.25, 1.4);
  for (const [y, width] of [[3.7, 2.2], [3.3, 2], [2.9, 2.2], [2.1, 2.1], [1.7, 2.2], [1.3, 1.2]]) bar(GREY, y, width);
  const READ = 2.5;
  const [before, under, after] = [GREY, "#e0303c", COBALT].map((color) => bar(color, READ, 2.2, 0.12));
  const glass = group(root);
  const rim = part(glass, new TorusGeometry(0.62, 0.11, 6, 18), GRAPHITE, [0, 0, 0], true);
  rim.rotation.y = Math.PI / 2;
  const handle = part(glass, new BoxGeometry(0.16, 0.95, 0.2), GRAPHITE, [0, -0.78, -0.73]);
  handle.rotation.x = 0.82;
  return (time) => {
    // Seven seconds down the sheet, from above the first line to below the last.
    const y = 4.2 - ((time / 7) % 1) * 3;
    glass.position.set(0.55, y, 0.35 * Math.sin(time * 0.9));
    before.visible = y > READ + 0.4;
    under.visible = !before.visible && y > READ - 0.4;
    after.visible = y <= READ - 0.4;
  };
}

/** For a project that has no shape of its own yet: a taped parcel that turns a little. */
function parcel({ part, group }: Kit, root: Group): Act {
  const box = group(root);
  part(box, new BoxGeometry(2.6, 2.4, 2.6), WHITE, [0, 1.2, 0], true);
  part(box, new BoxGeometry(2.64, 2.44, 0.5), COBALT, [0, 1.2, 0]);
  return (time) => {
    box.rotation.y = 0.2 * Math.sin(time * 0.6);
  };
}

const SHAPES: Record<string, (kit: Kit, root: Group) => Act> = { nexus: sheet, recipehub: cup, "ma6-debt": safe, vchibi: capsule, queenflight: globe };
export const shapeFor = (slug: string) => SHAPES[slug] ?? parcel;
