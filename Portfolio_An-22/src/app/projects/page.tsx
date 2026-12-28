import type { Metadata } from "next";
import { ProjectRow } from "@/components/projects/project-row";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";

const intro = "Những thứ mình đã và đang làm.";

export const metadata: Metadata = pageMetadata({ title: "Dự án", description: intro, path: "/projects" });

export default function ProjectsPage() {
  return (
    <div className="bg-night text-fuselage">
      <div className="mx-auto max-w-5xl px-6 pt-28 pb-20">
        <header className="pb-10">
          <h1 className="font-display text-[clamp(3.5rem,10vw,7rem)] font-bold uppercase leading-[1.05]">Dự án</h1>
          <p className="mt-3 max-w-[68ch] text-sky">{intro}</p>
        </header>
        {projects.map((project) => (
          <ProjectRow key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
