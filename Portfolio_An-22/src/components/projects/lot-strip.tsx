import Link from "next/link";
import type { Project } from "@/content/projects";
import { ContourCover } from "@/components/ui/contour-cover";
import { CROPS, ProjectCover } from "./project-cover";

export const lotNumber = (index: number) => `Lô ${String(index + 1).padStart(2, "0")}`;

/** One project: a tall strip of the hold on a mouse screen, a full-width band elsewhere. */
export function LotStrip({ project, index }: { project: Project; index: number }) {
  const { slug, title, summary, shortRole, stack, badge } = project;
  const lot = lotNumber(index);

  return (
    <li className="lot">
      <Link
        href={`/projects/${slug}`}
        aria-labelledby={`${slug}-lot ${slug}-title`}
        aria-describedby={`${slug}-about`}
        className="ringed relative block h-full"
      >
        <div className="lot-shot">
          <ProjectCover project={project} preload={index === 0} sizes="(min-width: 48rem) 70rem, 100vw" className="h-full">
            <div aria-hidden className="lot-tint" />
            {CROPS[slug]?.restLines && <ContourCover seed={slug} className="lot-lines" />}
          </ProjectCover>
        </div>

        {/* The resting strip's label; the block below says the same to screen readers. */}
        <div aria-hidden className="lot-spine">
          <span className="font-mono text-sm">{lot}</span>
          {badge && <span className="rounded border border-fuselage bg-night px-2 text-center font-mono text-xs">{badge}</span>}
          <span className="mt-auto rotate-180 whitespace-nowrap font-display text-[clamp(2.75rem,4.2vw,4rem)] font-bold leading-[1.2] [writing-mode:vertical-rl]">
            {title}
          </span>
        </div>

        <div className="lot-info">
          <p className="flex flex-wrap items-center gap-x-3 font-mono text-sm text-sky">
            <span id={`${slug}-lot`}>{lot}</span>
            {badge && <span className="rounded border border-fuselage px-2 text-fuselage">{badge}</span>}
          </p>
          <h2 id={`${slug}-title`} className="pt-[0.12em] font-display text-5xl font-bold leading-[1.15]">
            {title}
          </h2>
          <div id={`${slug}-about`}>
            <p className="mt-2 leading-normal">{summary}</p>
            {shortRole && <p className="mt-1 leading-normal text-sky">{shortRole}</p>}
            {stack && <p className="mt-2 font-mono text-sm text-sky">{stack}</p>}
          </div>
        </div>
      </Link>
    </li>
  );
}
