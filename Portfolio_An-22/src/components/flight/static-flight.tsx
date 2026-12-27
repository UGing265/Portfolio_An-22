import { flight } from "@/content/flight";

/**
 * Renders of the 3D scene, one per look: shown first, and kept when 3D cannot or should not run.
 * A CSS background (globals.css), so <html data-look> picks it before first paint and only it downloads.
 */
export function StaticFlight({ hidden }: { hidden: boolean }) {
  return <div role="img" aria-label={flight.imageAlt} className={`static-flight absolute inset-0 ${hidden ? "invisible" : ""}`} />;
}
