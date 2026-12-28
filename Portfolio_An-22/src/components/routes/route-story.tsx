import Image from "next/image";
import Link from "next/link";
import { routesPage, type Route, type Station } from "@/content/routes";

function StationCard({ station, index }: { station: Station; index: number }) {
  const { kind, title, text, when, link, image } = station;
  const award = kind === "award";
  return (
    <li id={`tram-${index}`} data-station className="route-station flex min-h-[40svh] flex-col justify-center py-6 md:min-h-[62svh]">
      <article className={award ? "bg-fuselage p-6 text-night" : ""}>
        <p className={`font-mono text-sm ${award ? "text-cobalt" : "text-sky"}`}>
          {routesPage.kinds[kind]}
          {when && <span className="ml-3">{when}</span>}
        </p>
        <h3 className="mt-1 text-balance font-display text-[clamp(2.25rem,4vw,3.25rem)] font-bold leading-[1.2]">{title}</h3>
        <p>{text}</p>
        {link && (
          <Link href={link.href} className={`draw mt-3 inline-block py-1 [--draw-y:0.25rem] ${award ? "text-cobalt" : "text-sky"}`}>
            {link.label}
            <span className="sr-only">: {title}</span>
          </Link>
        )}
        {image && (
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 48rem) 32rem, 100vw" className="mt-5 h-auto w-full border border-fuselage/40" />
        )}
      </article>
    </li>
  );
}

/** A route's stations, all in the page from the server, with the bar that switches routes. */
export function RouteStory({ routes, route }: { routes: Route[]; route: Route }) {
  const choice = "border-b-[3px] border-transparent py-2 text-sky hover:text-fuselage aria-[current]:border-current aria-[current]:text-fuselage";
  return (
    <>
      <nav aria-label={routesPage.switchLabel} className="flex flex-wrap gap-x-6 bg-night py-2 md:sticky md:top-16 md:z-[1]">
        <Link href="/tuyen-bay" className={choice}>
          {routesPage.all}
        </Link>
        {routes.map(({ slug, code, name }) => (
          <Link key={slug} href={`/tuyen-bay?tuyen=${slug}`} aria-current={slug === route.slug ? "page" : undefined} className={choice}>
            {code}
            <span className="sr-only">: {name}</span>
          </Link>
        ))}
      </nav>
      <h2 className="sr-only">{route.name}</h2>
      {route.stations.length ? (
        <ol>
          {route.stations.map((station, index) => (
            <StationCard key={station.title} station={station} index={index} />
          ))}
        </ol>
      ) : (
        <p className="py-10">{routesPage.empty}</p>
      )}
    </>
  );
}
