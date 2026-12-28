import Link from "next/link";
import type { Project } from "@/content/projects";
import { lotNumber } from "./lot-strip";
import { coverImage, CROPS, ProjectCover } from "./project-cover";
import { ProjectStage } from "./project-stage";

/**
 * The top of a project's page. A photograph or contour cover fills the window and the name plate cuts into it;
 * a screenshot stands whole on its contour lines, with the name below it.
 */
export function ProjectHero({ project, index }: { project: Project; index: number }) {
  const { slug, title, summary, badge, role } = project;
  const screenshot = CROPS[slug]?.screenshot ? coverImage(project) : undefined;
  return (
    <header className="pt-16">
      {screenshot ? (
        <ProjectStage seed={slug} image={screenshot} preload />
      ) : (
        <ProjectCover project={project} preload sizes="(max-aspect-ratio: 1/1) 220vw, 100vw" className="h-[clamp(14rem,62svh,44rem)]" />
      )}
      <div className="relative mx-auto max-w-[67rem] px-6">
        <div className={screenshot ? "pt-8" : "-mt-16 inline-block max-w-full bg-night pt-5 pr-8 sm:-mt-24 sm:-ml-6 sm:pl-6"}>
          <p className="flex flex-wrap items-center gap-x-4 font-mono text-sm">
            <Link href="/projects" className="py-1 text-sky underline underline-offset-4">
              Dự án
            </Link>
            <span className="text-sky">{lotNumber(index)}</span>
            {badge && <span className="rounded border border-fuselage px-2">{badge}</span>}
          </p>
          <h1 className="pt-[0.12em] text-balance font-display text-[clamp(3.25rem,10vw,7rem)] font-bold leading-[1.1]">{title}</h1>
        </div>
        <p className="mt-4 max-w-[44ch] text-2xl leading-snug">{summary}</p>
        {role && <p className="mt-4 max-w-[68ch] text-sky">{role}</p>}
      </div>
    </header>
  );
}
