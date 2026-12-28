import { flight } from "@/content/flight";
import { site } from "@/content/site";

/** Seconds of waiting for the scene before the cover gives way to the still version. */
export const COVER_LIMIT = 8;

/**
 * Runs before first paint (layout.tsx): the cover goes up only where the 3D scene is going to run, and comes
 * down by itself should the scripts that would lift it never arrive. Without JavaScript there is no cover.
 */
export const COVER_SCRIPT = `var d=document.documentElement,c=navigator.connection;if(location.pathname==="/"&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(c&&c.saveData)&&document.createElement("canvas").getContext("webgl2")){d.dataset.loading="";setTimeout(function(){if(d.dataset.loading==="")delete d.dataset.loading},${COVER_LIMIT * 1000})}`;

/** <html data-loading> shows it (loading.css); flight-stage.tsx takes it down. */
export function LoadingCover() {
  return (
    <div className="loading-cover" role="status">
      <span className="sr-only">{flight.loading}</span>
      <p aria-hidden>{site.name}</p>
      <span className="loading-line" aria-hidden />
    </div>
  );
}
