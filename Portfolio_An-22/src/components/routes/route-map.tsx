"use client";

import Link from "next/link";
import { routesPage, type RouteSlug, type StationKind } from "@/content/routes";
import { MAP, pathOf, pointAt, stopShares } from "./route-geometry";
import { planeAt, stillWanted, useFlight } from "./use-flight";

type MapRoute = { slug: RouteSlug; code: string; kinds: StationKind[] };

/** Seen from above, nose to the right. */
const AIRCRAFT =
  "M34 0C34-4 28-5 20-5L8-5 2-40-5-40-3-5-24-4-27-15-33-15-31 0-33 15-27 15-24 4-3 5-5 40 2 40 8 5 20 5C28 5 34 4 34 0Z";

function show(event: React.MouseEvent, index: number) {
  event.preventDefault();
  const station = document.getElementById(`tram-${index}`);
  // A station taller than a short window is shown from its title, not from its middle.
  const block = station && station.offsetHeight > window.innerHeight * 0.75 ? "start" : "center";
  station?.scrollIntoView({ block, behavior: stillWanted() ? "auto" : "smooth" });
}

/** Decoration and shortcuts only: every route and station is also in the column beside it. */
export function RouteMap({ routes, chosen }: { routes: MapRoute[]; chosen?: RouteSlug }) {
  const { plane, passed } = useFlight(chosen);

  return (
    <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden className="route-map relative size-full overflow-visible">
      {routes.map(({ slug, code, kinds }) => {
        const mine = slug === chosen;
        const end = pointAt(slug, 1);
        const line = (
          <>
            <path d={pathOf(slug)} className="route-line" />
            <path d={pathOf(slug)} className="route-hit" />
          </>
        );
        return (
          <g key={slug} data-route={slug} data-state={chosen ? (mine ? "on" : "off") : undefined}>
            {mine ? (
              line
            ) : (
              <Link href={`/tuyen-bay?tuyen=${slug}`} tabIndex={-1}>
                {line}
              </Link>
            )}
            {stopShares(kinds.length).map((share, index) => {
              const { x, y } = pointAt(slug, share);
              const stop = (
                <circle cx={x} cy={y} r={kinds[index] === "award" ? 12 : 8} className="route-stop" data-passed={(mine && index <= passed) || undefined} />
              );
              return mine ? (
                <a key={index} href={`#tram-${index}`} tabIndex={-1} onClick={(event) => show(event, index)}>
                  {stop}
                </a>
              ) : (
                <g key={index}>{stop}</g>
              );
            })}
            <text x={end.x - 14} y={end.y - 24} className="route-code">
              {code}
            </text>
          </g>
        );
      })}
      <circle cx={MAP.zero.x} cy={MAP.zero.y} r="9" className="fill-fuselage" />
      <text x={MAP.zero.x + 22} y={MAP.zero.y + 40} className="route-zero">
        {routesPage.zero}
      </text>
      {chosen && (
        <g ref={plane} transform={planeAt(chosen, 0)} className="pointer-events-none">
          <path d={AIRCRAFT} className="fill-fuselage stroke-night" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
