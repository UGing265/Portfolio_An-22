"use client";

import type { PointerEvent, ReactNode } from "react";

/** Tells the frame where the mouse is, from -0.5 to 0.5. globals.css turns that into a tilt. */
function follow(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const frame = event.currentTarget;
  const { left, top, width, height } = frame.getBoundingClientRect();
  frame.style.setProperty("--tilt-x", String((event.clientX - left) / width - 0.5));
  frame.style.setProperty("--tilt-y", String((event.clientY - top) / height - 0.5));
}

function settle(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty("--tilt-x");
  event.currentTarget.style.removeProperty("--tilt-y");
}

export function TiltFrame({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`tilt ${className}`} onPointerMove={follow} onPointerLeave={settle}>
      {children}
    </div>
  );
}
