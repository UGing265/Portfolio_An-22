import type { Metadata } from "next";
import { LotRow } from "@/components/projects/lot-row";
import { LotStrip } from "@/components/projects/lot-strip";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import "@/components/projects/projects.css";

const intro = "Những thứ mình đã và đang làm.";

export const metadata: Metadata = pageMetadata({ title: "Dự án", description: intro, path: "/projects" });

export default function ProjectsPage() {
  return (
    <div className="bg-night text-fuselage">
      <div className="flex min-h-svh flex-col pt-16">
        <header className="mx-auto flex w-full max-w-[67rem] flex-wrap items-baseline gap-x-5 px-6 pb-4">
          <h1 className="font-display text-5xl font-bold uppercase leading-[1.2]">Dự án</h1>
          <p className="text-sky">{intro}</p>
        </header>
        <LotRow label="Dự án">
          {projects.map((project, index) => (
            <LotStrip key={project.slug} project={project} index={index} />
          ))}
        </LotRow>
      </div>
    </div>
  );
}
