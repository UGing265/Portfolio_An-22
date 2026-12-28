// The hold: plain shapes, dim and cool, with its light baked along the walls and floor. Unlit on purpose: the
// sun outside must not reach in, and no lamp here may force the other shaders to recompile.
import { BufferGeometry, CircleGeometry, Color, DoubleSide, Float32BufferAttribute, Group, BoxGeometry, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial } from "three";
import { CRATES, HOLD } from "./cargo";
import { buildCrate, type CrateLabel } from "./crate-model";
import { buildLight } from "./hold-light";
import { textures } from "./hold-textures";

/** The daylight that comes in under each sky, and how strong everything inside is. */
const SKY: Record<string, { key: string; bright: number }> = {
  a: { key: "#8fabff", bright: 0.8 },
  b: { key: "#ff9d55", bright: 0.92 },
  c: { key: "#ffd2a4", bright: 0.94 },
  d: { key: "#ffe6bd", bright: 1 },
};

/** Half the cross-section, floor to ceiling: [z, y] and the colour of the strip up to the next point. */
const PROFILE: [number, number, string][] = [
  [9, -5, "#8792a5"], // lower wall
  [9, -1.5, "#c3cbd8"], // wall
  [8.2, 3.4, "#d5dbe6"], // leaning shoulder
  [6, 6.1, "#141a27"], // dark slot
  [4.8, 6.55, "#aeb7c6"], // curved ceiling
  [2.6, 7.15, "#98a2b3"],
  [0, 7.4, ""],
];

export function buildHold(look: { name: string; air: string }, labels: CrateLabel[]) {
  const group = new Group();
  const { key, bright } = SKY[look.name] ?? SKY.d;
  const day = new Color(key);
  const maps = textures();
  // What dims while a piece of cargo is picked out.
  const shell: { material: MeshBasicMaterial; base: Color }[] = [];
  const keep = (material: MeshBasicMaterial) => {
    shell.push({ material, base: material.color.clone() });
    return material;
  };
  const baked = keep(new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, fog: false }));

  /** A flat band along the hold between two points of the cross-section, the light painted on as it goes. */
  const band = (color: string, [z1, y1]: number[], [z2, y2]: number[], from: number, to: number) => {
    const skin = new Color(color).multiplyScalar(bright);
    const corners: number[] = [];
    const colors: number[] = [];
    const paint = (x: number, y: number) => {
      // Cool and dim; daylight from the ramp; a pool under each ceiling lamp.
      const ramp = Math.exp(-(x - HOLD.from) / 42) * (y < -4 ? 0.9 : 0.6);
      const pool = Math.max(0, Math.cos(((x - HOLD.to + 6) / 9) * Math.PI * 2)) ** 3 * (y > 2 ? 0.2 : 0.1);
      colors.push(skin.r * (0.09 + pool + ramp * day.r), skin.g * (0.11 + pool + ramp * day.g), skin.b * (0.18 + pool * 1.3 + ramp * day.b));
    };
    for (let x = from; x < to - 1e-6; x += 1.5) {
      const next = Math.min(to, x + 1.5);
      for (const [px, y, z] of [[x, y1, z1], [next, y1, z1], [next, y2, z2], [x, y1, z1], [next, y2, z2], [x, y2, z2]]) {
        corners.push(px, y, z);
        paint(px, y);
      }
    }
    const geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(corners, 3));
    group.add(new Mesh(geometry.setAttribute("color", new Float32BufferAttribute(colors, 3)), baked));
  };

  for (const side of [-1, 1]) {
    PROFILE.slice(0, -1).forEach(([z, y, color], i) => {
      const [nextZ, nextY] = PROFILE[i + 1];
      band(color, [side * z, y], [side * nextZ, nextY], HOLD.from, HOLD.to);
      // The ribs sit just inside the skin.
      for (let x = HOLD.from; x <= HOLD.to; x += 12)
        band("#5b667a", [side * z * 0.98, y * 0.98], [side * nextZ * 0.98, nextY * 0.98], x, x + 0.7);
    });
  }
  band("#2a3140", [-9, -5], [9, -5], HOLD.from, HOLD.to);

  const box = new BoxGeometry(1, 1, 1);
  const add = (color: string, size: number[], at: number[]) => {
    const material = keep(new MeshBasicMaterial({ color: new Color(color).multiplyScalar(bright), fog: false }));
    const mesh = new Mesh(box, material);
    mesh.scale.set(size[0], size[1], size[2]);
    mesh.position.set(at[0], at[1], at[2]);
    group.add(mesh);
    return mesh;
  };
  for (const side of [-1, 1]) add("#1d4fc4", [HOLD.to - HOLD.from, 0.3, 0.26], [(HOLD.to + HOLD.from) / 2, -4.82, side * 8.6]);

  // Oval windows with the daylight in them.
  const round = new CircleGeometry(1, 16);
  const pane = new MeshBasicMaterial({ color: day, side: DoubleSide, fog: false });
  const frame = keep(new MeshBasicMaterial({ color: "#39435a", side: DoubleSide, fog: false }));
  for (let x = HOLD.from + 6; x < HOLD.to; x += 12)
    for (const side of [-1, 1]) {
      for (const [material, size, inset] of [[frame, 1.2, 0.08], [pane, 0.88, 0.14]] as const) {
        const oval = new Mesh(round, material);
        oval.position.set(x, 1, side * (8.6 - inset));
        oval.scale.set(size * 0.75, size, 1);
        oval.rotation.x = side * 0.16;
        group.add(oval);
      }
      const bloom = new Sprite(new SpriteMaterial({ map: maps.dot, color: day, opacity: 0.35, depthWrite: false, fog: false }));
      bloom.position.set(x, 1, side * 8);
      bloom.scale.setScalar(3.4);
      group.add(bloom);
    }

  // The open end: a ramp down into the sky and a strut on each side.
  add("#4b5468", [16, 0.4, 16], [HOLD.from - 7.4, -7.7, 0]).rotation.z = 0.34;
  for (const side of [-1, 1]) add("#2f8f9d", [13, 0.35, 0.35], [HOLD.from - 4, -2.6, side * 8.2]).rotation.z = 0.62;
  // The bright sky beyond.
  const sky = new Mesh(box, new MeshBasicMaterial({ color: new Color(look.air).lerp(day, 0.45), fog: false }));
  sky.scale.set(0.1, 60, 80);
  sky.position.set(HOLD.from - 45, 0, 0);
  group.add(sky);

  const light = buildLight(key, maps);
  group.add(light.group);
  const crates = labels.map((label, i) => {
    const crate = buildCrate(`LÔ ${String(i + 1).padStart(2, "0")}`, label, new Color().setScalar(bright), key, maps);
    crate.group.position.set(CRATES[i].x, HOLD.floor, CRATES[i].z);
    group.add(crate.group);
    return crate;
  });

  /** `levels` is how far each piece is picked out, `open` how far the glide to it has gone, both 0 to 1. */
  const update = (time: number, levels: number[], near: number, open: number, pointer: [number, number]) => {
    const dim = (1 - 0.3 * Math.max(...levels)) * (1 - 0.6 * open);
    for (const { material, base } of shell) material.color.copy(base).multiplyScalar(dim);
    crates.forEach((crate, i) => crate.update(time, levels[i], i === near ? open : 0, pointer));
    light.update(time, dim);
  };

  return { group, update };
}
