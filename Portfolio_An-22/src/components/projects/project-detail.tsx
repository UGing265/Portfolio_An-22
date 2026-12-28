import Link from "next/link";
import type { Project } from "@/content/projects";
import { lotNumber } from "./lot-strip";
import { coverImage, CROPS, ProjectCover } from "./project-cover";
import { ProjectHero } from "./project-hero";
import { ProjectLinks } from "./project-links";
import { ProjectSection } from "./project-section";
import { PhoneShots, ProjectShots } from "./project-shots";
import { ProjectStage } from "./project-stage";

type ProjectDetailProps = {
  project: Project;
  index: number;
  next: Project;
  nextIndex: number;
};

export function ProjectDetail({ project, index, next, nextIndex }: ProjectDetailProps) {
  const { stack, context, problems, solution, does, howBuilt, images = [] } = project;
  // A screenshot the top already shows whole is not shown again below.
  const shownAbove = CROPS[project.slug]?.screenshot ? coverImage(project) : undefined;
  const nextScreenshot = CROPS[next.slug]?.screenshot ? coverImage(next) : undefined;
  const wide = images.filter((image) => image.width >= image.height && image !== shownAbove);
  const phones = images.filter((image) => image.height > image.width);
  // Spread the screenshots over the story: after the context, after the solution, after the features.
  const third = Math.ceil(wide.length / 3);

  const nextName = (
    <>
      <span className="block font-mono text-sm text-sky">Dự án tiếp theo, {lotNumber(nextIndex)}</span>
      <span className="block pt-[0.12em] text-balance font-display text-[clamp(2.5rem,7vw,5rem)] font-bold leading-[1.15] underline-offset-8 group-hover:underline">
        {next.title}
      </span>
    </>
  );

  return (
    <div className="bg-night text-fuselage">
      <ProjectHero project={project} index={index} />
      <div className="mx-auto max-w-[67rem] px-6 pb-20">
        <ProjectSection label="Bối cảnh">
          <p>{context}</p>
        </ProjectSection>

        <ProjectShots images={wide.slice(0, third)} />

        <ProjectSection label="Vấn đề">
          <ul className="list-disc space-y-3 pl-5 marker:text-sky">
            {problems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </ProjectSection>

        <ProjectSection label="Cách giải quyết">
          <p>{solution}</p>
        </ProjectSection>

        <ProjectShots images={wide.slice(third, third * 2)} flip />

        <ProjectSection label="Tính năng">
          <ul className="list-disc space-y-3 pl-5 marker:text-sky">
            {does.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </ProjectSection>

        <PhoneShots images={phones} />
        <ProjectShots images={wide.slice(third * 2)} />

        <ProjectSection label="Công nghệ">
          <p>{howBuilt}</p>
          {stack && <p className="mt-3 font-mono text-sm text-sky">{stack}</p>}
        </ProjectSection>

        <ProjectSection label="Liên kết">
          <div className="flex flex-wrap gap-3">
            <ProjectLinks project={project} />
          </div>
        </ProjectSection>
      </div>

      <nav aria-label="Dự án tiếp theo">
        <Link href={`/projects/${next.slug}`} className="ringed group relative block">
          {nextScreenshot ? (
            <>
              <span className="mx-auto block max-w-[67rem] px-6 pb-6">{nextName}</span>
              <ProjectStage seed={next.slug} image={nextScreenshot} decorative />
              <span className="block h-10" />
            </>
          ) : (
            <>
              <ProjectCover project={next} sizes="(max-aspect-ratio: 1/1) 220vw, 100vw" className="h-[clamp(16rem,55svh,36rem)]" />
              {/* The plate starts at the window's edge, its words under the wordmark. */}
              <span className="absolute bottom-0 left-0 block max-w-full bg-night py-4 pr-8 pl-[max(1.5rem,calc((100%-64rem)/2))]">
                {nextName}
              </span>
            </>
          )}
        </Link>
      </nav>
    </div>
  );
}
