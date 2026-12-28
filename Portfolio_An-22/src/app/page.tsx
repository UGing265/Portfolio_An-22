import type { Metadata } from "next";
import { FlightStage } from "@/components/flight/flight-stage";
import { LoadingCover } from "@/components/flight/loading-cover";
import { LAST_PROJECT, LAST_SHOT } from "@/components/flight/framing";
import { Chapter } from "@/components/landing/chapter";
import { ProjectSlides } from "@/components/landing/project-slides";
import { JsonLd } from "@/components/ui/json-ld";
import { chapters } from "@/content/chapters";
import { person } from "@/content/person";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ description: site.description, path: "/" });

/**
 * Chapters with scroll to spare before their text: where the flight is as the chapter arrives (`at`), and a
 * point on the way (`hold`, that far down it). The take-off needs the length; so does the flypast.
 */
const leads: Record<string, { at: number; hold: number; top: string }> = {
  "nhung-buoc-dau": { at: 0.4, hold: 0.55, top: "60svh" },
  "khong-thay-duong": { at: 1.3, hold: 1.6, top: "60svh" },
  "chua-ha-canh": { at: LAST_PROJECT + 0.5, hold: LAST_PROJECT + 1, top: "100svh" },
};

export default function HomePage() {
  const list = chapters.map((chapter, index) => (
    <Chapter
      key={chapter.id}
      chapter={chapter}
      isFirst={index === 0}
      // One shot a chapter, where its text rests.
      progress={index === chapters.length - 1 ? LAST_SHOT : index}
      lead={leads[chapter.id]}
      media={index === 0 && <FlightStage className="absolute inset-0" />}
      slides={chapter.id === "du-an" && <ProjectSlides />}
    />
  ));
  return (
    <>
      <JsonLd data={person} />
      <LoadingCover />
      {list}
    </>
  );
}
