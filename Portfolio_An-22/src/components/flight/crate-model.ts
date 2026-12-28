// A piece of cargo: its pallet with name and lot, the project's shape, its shadows and its own light.
import { BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { kit, shapeFor } from "./cargo-models";
import { glow, shade } from "./hold-textures";

/** A plate with lettering in the site's display font. */
function plate(width: number, height: number, text: string, color: string, fill: string) {
  const element = document.createElement("canvas");
  [element.width, element.height] = [width * 128, height * 128];
  const context = element.getContext("2d")!;
  context.fillStyle = fill;
  context.fillRect(0, 0, element.width, element.height);
  const heading = document.querySelector(".font-display");
  context.font = `700 ${element.height * 0.66}px ${heading ? getComputedStyle(heading).fontFamily : "sans-serif"}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = color;
  context.fillText(text, element.width / 2, element.height * 0.54, element.width * 0.92);
  const map = new CanvasTexture(element);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const mesh = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ map, fog: false }));
  mesh.rotation.y = Math.PI / 2;
  return mesh;
}

export type CrateLabel = { slug: string; name: string; unfinished?: boolean };

export function buildCrate(lot: string, { slug, name, unfinished }: CrateLabel, tint: Color, rim: string, maps: { dot: CanvasTexture; shaft: CanvasTexture }) {
  const group = new Group();
  const lifted = new Group();
  group.add(lifted);
  const tools = kit(tint, rim);
  tools.part(lifted, new BoxGeometry(4.4, 0.55, 4.4), "#39414f", [0, 0.3, 0], true);
  const line = new MeshBasicMaterial({ color: "#2b6bff", fog: false });
  const strip = new Mesh(new BoxGeometry(0.06, 0.07, 4.42), line);
  strip.position.set(2.22, 0.5, 0);
  const label = plate(4, 0.44, `${name} · ${lot}`, "#ffffff", "#141b28");
  label.position.set(2.23, 0.23, 0);
  lifted.add(strip, label);

  const stand = tools.group(lifted, [0, 0.58, 0]);
  const act = shapeFor(slug)(tools, stand);
  if (unfinished) {
    const note = plate(2.8, 0.55, "Đang đóng hàng", "#ffffff", "#1d5fd0");
    note.position.set(2.3, 1, 0);
    lifted.add(note);
  }

  // On the floor: where it rests, the long shadow towards the camera, and the blue it throws when in use.
  const flat = (material: MeshBasicMaterial, size: [number, number], x: number, y: number) => {
    const mesh = new Mesh(new PlaneGeometry(...size), material);
    mesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    mesh.position.set(x, y, 0);
    group.add(mesh);
  };
  flat(shade(maps.dot, 0.85), [7, 7.5], 0, 0.14);
  flat(shade(maps.shaft, 0.6), [4.6, 10], 6.6, 0.12);
  const aura = glow(maps.dot, "#2f6dff", 0);
  flat(aura, [13, 13], 0, 0.18);

  const update = (time: number, level: number, open: number, look: [number, number]) => {
    lifted.position.y = 0.35 * level;
    line.color.set("#2b6bff").lerp(new Color("#bcd6ff"), level);
    aura.opacity = 0.55 * level;
    act(time, level, open, look);
  };

  return { group, update };
}
