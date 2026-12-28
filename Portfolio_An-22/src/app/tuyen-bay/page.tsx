import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle, ReadingPage } from "@/components/reading/reading-page";
import { RouteList } from "@/components/routes/route-list";
import { RouteMap } from "@/components/routes/route-map";
import { RouteStory } from "@/components/routes/route-story";
import "@/components/routes/routes.css";
import { ContourCover } from "@/components/ui/contour-cover";
import { routes, routesPage } from "@/content/routes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ title: routesPage.title, description: routesPage.intro, path: "/tuyen-bay" });

export default async function RoutesPage({ searchParams }: { searchParams: Promise<{ tuyen?: string | string[] }> }) {
  const { tuyen } = await searchParams;
  const route = routes.find(({ slug }) => slug === tuyen);
  if (tuyen && !route) notFound();
  const map = routes.map(({ slug, code, stations }) => ({ slug, code, kinds: stations.map(({ kind }) => kind) }));

  return (
    <ReadingPage wide dark>
      <PageTitle title={routesPage.title} intro={routesPage.intro} compact />
      <div className="route-page mt-4 grid gap-x-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* The whole map, "Số 0" included, shows on first sight under the heading. */}
        <div
          className={`relative h-[42svh] md:sticky md:top-20 md:h-[calc(100svh-17rem)] md:min-h-64 ${route ? "max-md:sticky max-md:top-16 max-md:z-[1] max-md:bg-night" : ""}`}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(closest-side,black_40%,transparent)]">
            <ContourCover seed="tuyen-bay" className="!bg-transparent" />
          </div>
          <RouteMap routes={map} chosen={route?.slug} />
        </div>
        <div className={route ? "" : "flex flex-col justify-center pt-6 md:pt-0"}>
          {route ? <RouteStory key={route.slug} routes={routes} route={route} /> : <RouteList routes={routes} />}
        </div>
      </div>
    </ReadingPage>
  );
}
