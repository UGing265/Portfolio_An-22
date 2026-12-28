// The few soft shapes the hold's light and shadows are painted with, and the materials using them.
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, MeshBasicMaterial } from "three";

type Paint = (context: CanvasRenderingContext2D, size: number) => void;

function texture(paint: Paint) {
  const element = document.createElement("canvas");
  element.width = element.height = 64;
  paint(element.getContext("2d")!, 64);
  return new CanvasTexture(element);
}

const fade = (context: CanvasRenderingContext2D, gradient: CanvasGradient, size: number) => {
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
};

export const dot: Paint = (context, size) => fade(context, context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2), size);

/** Bright along one end, gone at the other, soft at the sides: a shaft of light or a long shadow. */
const shaft: Paint = (context, size) => {
  fade(context, context.createLinearGradient(0, 0, 0, size), size);
  context.globalCompositeOperation = "destination-in";
  const sides = context.createLinearGradient(0, 0, size, 0);
  for (const [at, alpha] of [[0, 0], [0.3, 1], [0.7, 1], [1, 0]]) sides.addColorStop(at, `rgba(0,0,0,${alpha})`);
  context.fillStyle = sides;
  context.fillRect(0, 0, size, size);
};

export const textures = () => ({ dot: texture(dot), shaft: texture(shaft) });

/** Light: added onto what is behind it. */
export const glow = (map: CanvasTexture | null, color: string | Color, opacity: number) =>
  new MeshBasicMaterial({ map, color: new Color(color), opacity, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });

export const shade = (map: CanvasTexture, opacity: number) =>
  new MeshBasicMaterial({ map, color: "#000000", opacity, transparent: true, depthWrite: false, fog: false });
