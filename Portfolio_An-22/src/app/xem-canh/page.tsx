import type { Metadata } from "next";
import { SceneExplorer } from "@/components/explore/scene-explorer";
import { explore } from "@/content/explore";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: `${explore.title} - ${site.name}`,
  robots: { index: false },
};

export default function ExplorePage() {
  return <SceneExplorer />;
}
