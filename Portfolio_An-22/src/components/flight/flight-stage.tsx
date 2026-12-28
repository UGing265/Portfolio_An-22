"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { flight } from "@/content/flight";
import { StaticFlight } from "./static-flight";
import { STILLS_STEP } from "./frame-rate";
import { useDragRotation } from "./use-drag-rotation";
import { useLoadingCover } from "./use-loading-cover";

// three.js is downloaded only when this renders.
const FlightCanvas = dynamic(() => import("./flight-canvas"), { ssr: false });

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
let webgl: boolean | undefined;

export function hasWebgl() {
  return (webgl ??= !!document.createElement("canvas").getContext("webgl2"));
}

/** Steps down for a slow device. Never back up during a visit, also across pages. */
let visitStep = 0;

function savesData() {
  if (!("connection" in navigator)) return false;
  const { connection } = navigator;
  return !!connection && typeof connection === "object" && "saveData" in connection && connection.saveData === true;
}

const canRun3d = () => hasWebgl() && !savesData() && !window.matchMedia(REDUCED_MOTION).matches;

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
  // Undefined until the browser has been asked: neither the scene nor the stills of the later chapters load.
  const enabled = useSyncExternalStore(subscribeReducedMotion, canRun3d, () => undefined);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [quality, setQuality] = useState(() => visitStep);
  const { step, handlers } = useDragRotation();
  const show = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  const onSlow = useCallback(() => setQuality((taken) => (visitStep = taken + 1)), []);

  const gaveUp = enabled === false || failed || quality >= STILLS_STEP;
  const running = !!enabled && !gaveUp;
  const live = running && ready;
  if (!running && ready) setReady(false);
  const { late, onReady } = useLoadingCover(running, ready, show);
  // The stills also stand in while a slow scene is still on its way.
  const stills = gaveUp || (late && !ready);
  useEffect(() => {
    if (gaveUp) delete document.documentElement.dataset.loading;
  }, [gaveUp]);

  return (
    <div
      className={`${className} ${live ? "cursor-grab touch-pan-y select-none focus-visible:-outline-offset-4 active:cursor-grabbing" : ""}`}
      data-stills={stills || undefined}
      {...(live && { ...handlers, tabIndex: 0, role: "group", "aria-label": flight.controlLabel })}
    >
      <StaticFlight hidden={live} />
      {running && (
        <FailureBoundary onFail={onFail}>
          {/* Fixed behind every chapter. stills.css clears their backgrounds while data-live is set. */}
          <div className={`fixed inset-0 -z-10 ${ready ? "" : "opacity-0"}`} data-live={ready || undefined}>
            <FlightCanvas drag={step} step={quality} ready={ready} onReady={onReady} onSlow={onSlow} onFail={onFail} />
          </div>
        </FailureBoundary>
      )}
    </div>
  );
}
