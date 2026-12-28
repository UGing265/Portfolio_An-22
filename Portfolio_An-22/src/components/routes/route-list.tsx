import Link from "next/link";
import { routesPage, type Route } from "@/content/routes";

/** Nothing chosen: the three ways in. routes.css fades the other two on the map. */
export function RouteList({ routes }: { routes: Route[] }) {
  return (
    <ul className="route-doors border-b border-fuselage/25">
      {routes.map(({ slug, code, name, summary, stations }) => (
        <li key={slug} className="border-t border-fuselage/25">
          <Link href={`/tuyen-bay?tuyen=${slug}`} data-door={slug} className="route-door block py-5">
            <span className="flex items-center gap-4 font-display text-[clamp(2.25rem,4vw,3.25rem)] font-bold leading-[1.2]">
              <span aria-hidden className="route-dash h-1 w-10 shrink-0" />
              {name}
            </span>
            {summary && <span className="block">{summary}</span>}
            <span className="block font-mono text-sm text-sky">
              {code}, {routesPage.count(stations.length)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
