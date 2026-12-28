"use client";

import { useEffect, useRef, useState } from "react";
import type { RouteSlug } from "@/content/routes";
import { pointAt, stopShares } from "./route-geometry";

const FLIGHT_MS = 1100;

export const planeAt = (slug: RouteSlug, share: number) => {
  const { x, y, angle } = pointAt(slug, share);
  return `translate(${x} ${y}) rotate(${angle}) scale(0.85)`;
};

export const stillWanted = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Flies the aircraft to the station in the middle of the screen. Marks that station with `data-now` and
 * returns how far along the stops the reader is (-1: none yet).
 */
export function useFlight(chosen: RouteSlug | undefined) {
  const plane = useRef<SVGGElement>(null);
  const [now, setNow] = useState<{ route: RouteSlug; index: number }>();

  useEffect(() => {
    if (!chosen) return;
    const stations = [...document.querySelectorAll<HTMLElement>("[data-station]")];
    const shares = stopShares(stations.length);
    let at = 0;
    let frame = 0;
    const place = (share: number) => {
      at = share;
      plane.current?.setAttribute("transform", planeAt(chosen, share));
    };
    const fly = (to: number) => {
      cancelAnimationFrame(frame);
      if (stillWanted()) return place(to);
      const from = at;
      const start = performance.now();
      const step = (time: number) => {
        const done = Math.min(Math.max((time - start) / FLIGHT_MS, 0), 1);
        const eased = done < 0.5 ? 4 * done ** 3 : 1 - (-2 * done + 2) ** 3 / 2;
        place(from + (to - from) * eased);
        if (done < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    place(0);

    // On a phone the map covers the top of the screen, so the reading line sits lower.
    const wide = window.matchMedia("(min-width: 48rem)").matches;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target, rootBounds } of entries) {
          if (!isIntersecting) {
            // Back above the first station, possibly in one jump: nothing is read, the aircraft goes home.
            if (rootBounds && stations[0].getBoundingClientRect().top >= rootBounds.bottom) {
              stations.forEach((station) => station.removeAttribute("data-now"));
              setNow(undefined);
              fly(0);
            }
            continue;
          }
          const index = stations.indexOf(target as HTMLElement);
          stations.forEach((station) => station.toggleAttribute("data-now", station === target));
          setNow({ route: chosen, index });
          fly(shares[index]);
        }
      },
      { rootMargin: wide ? "-49% 0px -50% 0px" : "-69% 0px -30% 0px" },
    );
    stations.forEach((station) => watch.observe(station));

    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      stations.forEach((station) => station.removeAttribute("data-now"));
      setNow(undefined);
    };
  }, [chosen]);

  return { plane, passed: now && now.route === chosen ? now.index : -1 };
}
