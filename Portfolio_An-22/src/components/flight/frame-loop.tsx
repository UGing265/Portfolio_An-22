import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { frameDue, tooSlow } from "./frame-rate";

const SETTLE_MS = 1000; // after loading or a step down, before measuring
const WINDOW_MS = 2000;

type FrameLoopProps = {
  /** Steps already taken down. */
  step: number;
  /** False while loading, whose hitches say nothing about the device. */
  measure: boolean;
  onSlow: () => void;
};

/** Draws the canvas (frameloop "never") and asks for a step down after two slow windows in a row. */
export function FrameLoop({ step, measure, onSlow }: FrameLoopProps) {
  const advance = useThree((state) => state.advance);

  useEffect(() => {
    let request = 0;
    let due = 0;
    let last = 0;
    let from = 0;
    let gaps: number[] = [];
    let spent = 0;
    let slow = 0;
    // A hidden tab gets no ticks, so the gap it leaves is one hitch among the frames of a window.
    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      const next = frameDue(now, due);
      if (next === null) return;
      due = next;
      advance(now / 1000);
      if (!measure) return;
      from ||= now + SETTLE_MS;
      if (now >= from && last >= from) {
        gaps.push(now - last);
        spent += now - last;
      }
      last = now;
      if (spent < WINDOW_MS || gaps.length < 5) return;
      slow = tooSlow(gaps, step) ? slow + 1 : 0;
      gaps = [];
      spent = 0;
      if (slow < 2) return;
      slow = 0;
      // The effect restarts for the new step, with its own settling time.
      onSlow();
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [advance, step, measure, onSlow]);

  return null;
}
