import Link from "next/link";
import type { Project } from "@/content/projects";
import { ProjectFigure } from "./project-figure";
import { ProjectLinks } from "./project-links";
import { ProjectSection } from "./project-section";

type ProjectDetailProps = {
  project: Project;
  next: Project;
};

export function ProjectDetail({ project, next }: ProjectDetailProps) {
  const { title, summary, stack, badge, role, context, problems, solution, does, howBuilt, images } = project;
  const landscape = images?.filter((image) => image.width >= image.height) ?? [];
  const portrait = images?.filter((image) => image.height > image.width) ?? [];
  const [lead, ...rest] = landscape;
  const firstSrc = images?.[0]?.src;

  return (
    <div className="bg-night text-fuselage">
      <div className="mx-auto max-w-5xl px-6 pt-28 pb-20">
        <Link href="/projects" className="font-mono text-sm text-sky underline-offset-4 hover:underline">
          Dự án
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h1 className="text-balance font-display text-[clamp(3.5rem,10vw,7rem)] font-bold leading-[1.05]">
              {title}
            </h1>
            {badge && <p className="rounded border border-fuselage px-2 font-mono text-sm">{badge}</p>}
          </div>
          <p className="mt-4 max-w-[68ch]">{summary}</p>
          {role && <p className="mt-2 max-w-[68ch] text-sky">{role}</p>}
        </header>

        {lead && (
          <ProjectFigure
            image={lead}
            caption
            preload={lead.src === firstSrc}
            sizes="(min-width: 64rem) 60rem, 100vw"
            className="mt-10"
          />
        )}

        <ProjectSection label="Bối cảnh">
          <p>{context}</p>
        </ProjectSection>

        <ProjectSection label="Vấn đề">
          <ul className="list-disc space-y-2 pl-5 marker:text-sky">
            {problems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </ProjectSection>

        <ProjectSection label="Cách giải quyết">
          <p>{solution}</p>
        </ProjectSection>

        {(rest.length > 0 || portrait.length > 0) && (
          <div className="mt-10 space-y-6">
            {rest.length > 0 && (
              <div className="grid gap-6 lg:grid-cols-2">
                {rest.map((image, index) => {
                  const oddLast = rest.length % 2 === 1 && index === rest.length - 1;
                  return (
                    <ProjectFigure
                      key={image.src}
                      image={image}
                      caption
                      preload={image.src === firstSrc}
                      sizes={oddLast ? "(min-width: 64rem) 60rem, 100vw" : "(min-width: 64rem) 30rem, 100vw"}
                      className={oddLast ? "lg:col-span-2" : ""}
                    />
                  );
                })}
              </div>
            )}
            {portrait.length > 0 && (
              <div className="flex flex-wrap justify-center gap-6">
                {portrait.map((image) => (
                  <ProjectFigure
                    key={image.src}
                    image={image}
                    caption
                    preload={image.src === firstSrc}
                    sizes="16rem"
                    className="w-full max-w-[16rem] sm:flex-1 sm:basis-0"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <ProjectSection label="Tính năng">
          <ul className="list-disc space-y-2 pl-5 marker:text-sky">
            {does.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </ProjectSection>

        <ProjectSection label="Công nghệ">
          <p>{howBuilt}</p>
          {stack && <p className="mt-3 font-mono text-sm text-sky">{stack}</p>}
        </ProjectSection>

        <ProjectSection label="Liên kết">
          <div className="flex flex-wrap gap-3">
            <ProjectLinks project={project} primary />
          </div>
        </ProjectSection>

        <nav aria-label="Dự án tiếp theo" className="mt-14 border-t border-fuselage/25 pt-10">
          <p className="font-mono text-sm text-sky">Dự án tiếp theo</p>
          <Link
            href={`/projects/${next.slug}`}
            className="mt-2 inline-block text-balance font-display text-[clamp(2.5rem,7vw,5rem)] font-bold leading-[1.05] underline-offset-8 hover:underline"
          >
            {next.title}
          </Link>
        </nav>
      </div>
    </div>
  );
}
