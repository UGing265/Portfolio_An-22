import { FlightStage } from "@/components/flight/flight-stage";
import { Chapter } from "@/components/landing/chapter";
import { ProjectList } from "@/components/landing/project-list";
import { chapters } from "@/content/chapters";

// Portrait phones: full-bleed above the text. Wide (globals.css): from the text column to the right edge.
const stageClass =
  "relative -mx-6 mb-6 h-[min(52svh,108vw)] shrink-0 wide:absolute wide:inset-y-0 wide:right-0 wide:left-[calc(max(1.5rem,50%-32rem)+22rem)] wide:m-0 wide:h-auto";

export default function HomePage() {
  return chapters.map((chapter, index) => (
    <Chapter
      key={chapter.id}
      chapter={chapter}
      isFirst={index === 0}
      media={index === 0 && <FlightStage className={stageClass} />}
    >
      {chapter.id === "du-an" && <ProjectList />}
    </Chapter>
  ));
}
