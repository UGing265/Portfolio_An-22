// What the crates' HTML (hold-hud.tsx) and the canvas tell each other. Read every frame, so not React state.
export const holdUi = {
  /** Crate under the pointer or keyboard focus, or -1. */
  pointed: -1,
  /** Crate whose overview is open, or -1. */
  open: -1,
  /** The last one opened, and how far the camera has glided to it. */
  near: 0,
  /** The pointer on the screen, -1 to 1, up positive. */
  pointer: [0, 0] as [number, number],
  zoom: 0,
  /** One element per crate: the canvas places it over the crate. */
  anchors: [] as (HTMLElement | null)[],
};

/** -1 closes; the camera still knows which crate it is coming back from. */
export function openCrate(index: number) {
  holdUi.open = index;
  if (index >= 0) holdUi.near = index;
}
