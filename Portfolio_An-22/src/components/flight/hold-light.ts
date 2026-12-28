// What lights the hold: daylight through the open ramp, lamps that come on one after another, shafts with
// dust in them and their streaks on the half glossy floor. All faked with soft planes.
import { BufferGeometry, BoxGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Points, PointsMaterial, Sprite, SpriteMaterial, AdditiveBlending, Vector3, type CanvasTexture } from "three";
import { HOLD } from "./cargo";
import { glow } from "./hold-textures";

/** One every 9 from the entrance to the ramp. */
const LAMPS = Math.floor((HOLD.to - 6 - HOLD.from) / 9) + 1;

export function buildLight(key: string, maps: { dot: CanvasTexture; shaft: CanvasTexture }) {
  const group = new Group();
  const box = new BoxGeometry(1, 1, 1);

  /** A soft quad from one middle point to another, `width` across along `side`. */
  const quad = (material: MeshBasicMaterial, from: number[], to: number[], width: number, side: number[]) => {
    const half = new Vector3(...side).normalize().multiplyScalar(width / 2);
    const [a, b] = [new Vector3(...from), new Vector3(...to)];
    const corners = [a.clone().sub(half), a.clone().add(half), b.clone().sub(half), b.clone().add(half)];
    const geometry = new BufferGeometry().setFromPoints([0, 2, 1, 1, 2, 3].map((i) => corners[i]));
    const uv = [[0, 1], [1, 1], [0, 0], [1, 0]];
    geometry.setAttribute("uv", new Float32BufferAttribute([0, 2, 1, 1, 2, 3].flatMap((i) => uv[i]), 2));
    const mesh = new Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  };

  // Daylight pouring in at the far end: the glow, three long shafts and the streak on the floor.
  const haze = new Sprite(new SpriteMaterial({ map: maps.dot, color: key, opacity: 0.55, blending: AdditiveBlending, depthWrite: false, fog: false }));
  haze.position.set(HOLD.from + 1, 0.5, 0);
  haze.scale.set(26, 17, 1);
  group.add(haze);
  const beam = glow(maps.shaft, key, 0.16);
  const rays = [-4.5, 0, 4.5].map((z) => quad(beam, [HOLD.from, 3.6, z * 0.6], [HOLD.from + 46, -5, z], 5, [0, 0, 1]));
  quad(glow(maps.shaft, key, 0.3), [HOLD.from, -4.9, 0], [HOLD.from + 70, -4.9, 0], 11, [0, 0, 1]);

  // Through the portholes, slanting down and towards the camera.
  const port = glow(maps.shaft, key, 0.13);
  for (let x = HOLD.from + 6; x < HOLD.to; x += 12)
    for (const side of [-1, 1]) rays.push(quad(port, [x, 1, side * 8.5], [x + 5, -5, side * 3.4], 2.6, [1, 0, 0]));

  // The ceiling lamps, from the entrance towards the ramp.
  const lamps = Array.from({ length: LAMPS }, (_, i) => {
    const x = HOLD.to - 6 - i * 9;
    const strip = new MeshBasicMaterial({ fog: false });
    const bar = new Mesh(box, strip);
    bar.scale.set(3.6, 0.14, 0.45);
    bar.position.set(x, 7.25, 0);
    const halo = glow(maps.dot, "#b9d2ff", 0);
    const pool = glow(maps.dot, "#8fb4ff", 0);
    group.add(bar);
    quad(halo, [x - 4, 7, 0], [x + 4, 7, 0], 4.5, [0, 0, 1]);
    quad(pool, [x - 4, -4.88, 0], [x + 4, -4.88, 0], 3.2, [0, 0, 1]);
    return { strip, halo, pool };
  });

  // Dust, slowly, where the light is.
  const at = new Float32Array(700 * 3);
  for (let i = 0; i < at.length; i += 3) {
    const depth = Math.random() ** 1.6;
    at.set([HOLD.from + depth * (HOLD.to - HOLD.from), -5 + Math.random() * 10, (Math.random() - 0.5) * 11], i);
  }
  const specks = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(at, 3));
  const dust = new Points(specks, new PointsMaterial({ map: maps.dot, color: new Color(key), size: 0.16, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false, fog: false }));
  group.add(dust);

  let [entered, last] = [0, -10];
  /** `dim` is what is left of the light while a piece of cargo is picked out. */
  const update = (time: number, dim: number) => {
    // Coming in again starts the lamps again.
    if (time - last > 0.6) entered = time;
    last = time;
    lamps.forEach(({ strip, halo, pool }, i) => {
      const flicker = i === 6 && Math.sin(time * 1.3) > 0.93 ? 0.25 + 0.75 * Number(Math.sin(time * 57) > 0) : 1;
      const on = Math.min(1, Math.max(0, (time - entered - i * 0.13) * 6)) * flicker;
      strip.color.set("#cfe0ff").multiplyScalar(0.12 + 0.7 * on * dim);
      halo.opacity = 0.34 * on * dim;
      pool.opacity = 0.2 * on * dim;
    });
    // The shafts move a little as the aircraft banks.
    const bank = 0.025 * Math.sin(time * 0.45);
    for (const ray of rays) ray.rotation.x = bank;
    beam.opacity = 0.16 * dim;
    port.opacity = 0.13 * dim;
    dust.position.set(0, 0.4 * Math.sin(time * 0.31), 0.6 * Math.sin(time * 0.19));
  };

  return { group, update };
}
