import { FlightStage } from "@/components/flight/flight-stage";
import { Chapter } from "@/components/landing/chapter";
import { ProjectList } from "@/components/landing/project-list";
import { chapters } from "@/content/chapters";

export default function HomePage() {
  return chapters.map((chapter, index) => (
    <Chapter
      key={chapter.id}
      chapter={chapter}
      isFirst={index === 0}
      media={index === 0 && <FlightStage className="absolute inset-0" />}
    >
      {chapter.id === "du-an" && <ProjectList />}
    </Chapter>
  ));
}
