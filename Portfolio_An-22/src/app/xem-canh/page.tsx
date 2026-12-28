import type { Metadata } from "next";
import { SceneExplorer } from "@/components/explore/scene-explorer";
import { explore } from "@/content/explore";

export const metadata: Metadata = {
  title: explore.title,
  robots: { index: false },
};

export default function ExplorePage() {
  return <SceneExplorer />;
}
