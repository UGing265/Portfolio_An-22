import { PICTURES, projects, type ProjectImage } from "./projects.ts";

export type RouteSlug = "se" | "cs" | "en";

export type StationKind = "start" | "project" | "milestone" | "stumble" | "award" | "now";

export type Station = {
  kind: StationKind;
  title: string;
  text: string;
  when?: string;
  link?: { href: string; label: string };
  image?: ProjectImage;
};

export type Route = { slug: RouteSlug; code: string; name: string; summary?: string; stations: Station[] };

export const routesPage = {
  title: "Ba tuyến bay",
  intro: "Ba hành trình riêng, tuyến nào cũng bắt đầu từ số 0. Chọn một tuyến để xem từng trạm.",
  all: "Xem cả ba",
  switchLabel: "Chọn tuyến",
  empty: "Chưa có trạm nào.",
  zero: "Số 0",
  count: (stations: number) => (stations ? `${stations} trạm` : "chưa có trạm"),
  kinds: {
    start: "Cất cánh",
    project: "Dự án",
    milestone: "Mốc",
    stumble: "Vấp",
    award: "Thành tích",
    now: "Đang bay",
  } satisfies Record<StationKind, string>,
};

/** One per project, in the projects' own words and pictures. The order says nothing about time. */
const projectStations: Station[] = projects.map(({ slug, title, summary, badge, images }) => ({
  kind: "project",
  title,
  text: summary,
  when: badge,
  link: { href: `/projects/${slug}`, label: "Xem dự án" },
  image: images?.find((image) => image.src.endsWith(`/${PICTURES[slug]?.screen}.webp`)),
}));

export const routes: Route[] = [
  { slug: "se", code: "SE", name: "Kỹ thuật phần mềm", stations: projectStations },
  { slug: "cs", code: "CS", name: "An ninh mạng", stations: [] },
  { slug: "en", code: "EN", name: "Tiếng Anh", stations: [] },
];
