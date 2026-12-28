import { useCallback, useRef, type KeyboardEvent, type PointerEvent } from "react";

const RADIANS_PER_PIXEL = 0.008;
const KEY_IMPULSE = 1.2; // radians per second
const INERTIA_DECAY = 4;

/** Horizontal drag and arrow keys. Vertical touch moves stay with the page (touch-action: pan-y). */
export function useDragRotation() {
  const spin = useRef({ angle: 0, velocity: 0, dragging: false });
  const last = useRef({ x: 0, time: 0 });

  /** Advances the inertia by one frame and returns the yaw. */
  const step = useCallback((delta: number) => {
    const state = spin.current;
    if (!state.dragging) {
      state.angle += state.velocity * delta;
      state.velocity *= Math.exp(-INERTIA_DECAY * delta);
    }
    return state.angle;
  }, []);

  const release = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary) return;
    // A pointer held still before letting go must not fling the aircraft.
    if (performance.now() - last.current.time > 80) spin.current.velocity = 0;
    spin.current.dragging = false;
  };

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      // A second finger must not take over the drag. React also bubbles the hold's controls up here through their
      // portal: capturing their pointer would swallow the click.
      if (!event.isPrimary || event.button !== 0 || !event.currentTarget.contains(event.target as Node)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      last.current = { x: event.clientX, time: performance.now() };
      spin.current.velocity = 0;
      spin.current.dragging = true;
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || !spin.current.dragging) return;
      const now = performance.now();
      const turn = (event.clientX - last.current.x) * RADIANS_PER_PIXEL;
      spin.current.angle += turn;
      spin.current.velocity = turn / Math.max((now - last.current.time) / 1000, 0.016);
      last.current = { x: event.clientX, time: now };
    },
    onPointerUp: release,
    onPointerCancel: release,
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (!event.currentTarget.contains(event.target as Node)) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      spin.current.velocity = event.key === "ArrowLeft" ? -KEY_IMPULSE : KEY_IMPULSE;
    },
  };

  return { step, handlers };
}
