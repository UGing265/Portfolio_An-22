"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import { flight } from "@/content/flight";
import { StaticFlight } from "./static-flight";
import { useDragRotation } from "./use-drag-rotation";

// three.js is downloaded only when this renders.
const FlightCanvas = dynamic(() => import("./flight-canvas"), { ssr: false });

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
let webgl: boolean | undefined;

function canRun3d() {
  webgl ??= !!document.createElement("canvas").getContext("webgl2");
  return webgl && !window.matchMedia(REDUCED_MOTION).matches;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

class FailureBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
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
  const enabled = useSyncExternalStore(subscribe, canRun3d, () => false);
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
      <div className="flight-fade absolute inset-0">
        <StaticFlight hidden={live} />
        {running && (
          <FailureBoundary onFail={onFail}>
            <div className={`absolute inset-0 ${ready ? "" : "opacity-0"}`}>
              <FlightCanvas step={step} onReady={onReady} onFail={onFail} />
            </div>
          </FailureBoundary>
        )}
      </div>
    </div>
  );
}
