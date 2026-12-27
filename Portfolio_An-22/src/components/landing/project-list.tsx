import Link from "next/link";
import { projects } from "@/content/projects";

export function ProjectList() {
  return (
    <ul className="mt-10 max-w-[68ch] divide-y divide-night/30 border-y border-night/30">
      {projects.map(({ slug, title, summary, stack, badge }) => (
        <li key={slug} className="py-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-balance font-display text-[2.5rem] font-bold leading-[1.1]">
              <Link href={`/projects/${slug}`} className="underline-offset-8 hover:underline">
                {title}
              </Link>
            </h3>
            {badge && <span className="rounded border border-night px-2 font-mono text-sm">{badge}</span>}
          </div>
          <p>{summary}</p>
          {stack && <p className="font-mono text-sm">{stack}</p>}
        </li>
      ))}
    </ul>
  );
}
