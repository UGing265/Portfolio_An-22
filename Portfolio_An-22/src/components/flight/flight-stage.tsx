"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { flight } from "@/content/flight";
import { StaticFlight } from "./static-flight";
import { useDragRotation } from "./use-drag-rotation";

// three.js is downloaded only when this renders.
const FlightCanvas = dynamic(() => import("./flight-canvas"), { ssr: false });

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
let webgl: boolean | undefined;

export function hasWebgl() {
  return (webgl ??= !!document.createElement("canvas").getContext("webgl2"));
}

const canRun3d = () => hasWebgl() && !window.matchMedia(REDUCED_MOTION).matches;

export function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export class FailureBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function FlightStage({ className }: { className: string }) {
  const enabled = useSyncExternalStore(subscribeReducedMotion, canRun3d, () => false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { step, handlers } = useDragRotation();
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  const running = enabled && !failed;
  const live = running && ready;
  if (!running && ready) setReady(false);

  return (
    <div
      className={`${className} ${live ? "cursor-grab touch-pan-y select-none focus-visible:-outline-offset-4 active:cursor-grabbing" : ""}`}
      {...(live && { ...handlers, tabIndex: 0, role: "group", "aria-label": flight.controlLabel })}
    >
      <StaticFlight hidden={live} />
      {running && (
        <FailureBoundary onFail={onFail}>
          {/* Fixed behind every chapter. globals.css clears their backgrounds while data-live is set. */}
          <div className={`fixed inset-0 -z-10 ${ready ? "" : "opacity-0"}`} data-live={ready || undefined}>
            <FlightCanvas step={step} onReady={onReady} onFail={onFail} />
          </div>
        </FailureBoundary>
      )}
    </div>
  );
}
