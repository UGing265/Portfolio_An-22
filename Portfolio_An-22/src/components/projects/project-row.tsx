import Link from "next/link";
import { projects, type Project } from "@/content/projects";
import { ProjectFigure } from "./project-figure";
import { ProjectLinks } from "./project-links";

export function ProjectRow({ project }: { project: Project }) {
  const { slug, title, summary, stack, badge, images } = project;
  const image = images?.[0];
  const firstRow = projects[0]?.slug === slug;

  const heading = (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <h2
        id={`${slug}-title`}
        className="text-balance font-display text-[clamp(3rem,8vw,6rem)] font-bold leading-[1.05]"
      >
        {title}
      </h2>
      {badge && <p className="rounded border border-fuselage px-2 font-mono text-sm">{badge}</p>}
    </div>
  );

  const details = (
    <>
      <p className="max-w-[52ch] text-sky">{summary}</p>
      {stack && <p className="mt-2 font-mono text-sm text-sky">{stack}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/projects/${slug}`}
          className="inline-flex min-h-11 items-center justify-center rounded bg-fuselage px-5 py-2 font-semibold text-night transition-colors duration-200 hover:bg-sky"
        >
          Xem chi tiết<span className="sr-only"> về {title}</span>
        </Link>
        <ProjectLinks project={project} onlyGithub />
      </div>
    </>
  );

  return (
    <article
      aria-labelledby={`${slug}-title`}
      className={`grid border-t border-fuselage/25 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-12 ${
        image ? "gap-8 lg:items-center" : "gap-3 lg:items-baseline"
      }`}
    >
      {image ? (
        <>
          <div>
            {heading}
            <div className="mt-3">{details}</div>
          </div>
          <ProjectFigure
            image={image}
            preload={firstRow}
            sizes="(min-width: 64rem) 24rem, 100vw"
            className="order-first lg:order-last"
          />
        </>
      ) : (
        <>
          {heading}
          <div>{details}</div>
        </>
      )}
    </article>
  );
}
