import type { Project } from "@/content/projects";

const base = "inline-flex min-h-11 items-center justify-center rounded px-5 py-2 font-semibold";
const outline = `${base} border border-current/60 transition-colors duration-200 hover:border-fuselage hover:bg-fuselage hover:text-night`;
const main = `${base} primary-button transition duration-200 hover:-translate-y-0.5`;

type ProjectLinksProps = {
  project: Pick<Project, "title" | "github" | "website" | "releases">;
  /** List rows leave out the releases button. */
  onlyGithub?: boolean;
  /** Detail page: the GitHub button is the main action. */
  primary?: boolean;
};

export function ProjectLinks({ project, onlyGithub = false, primary = false }: ProjectLinksProps) {
  const { title, github, website, releases } = project;

  return (
    <>
      {github && (
        <a href={github} target="_blank" rel="noopener noreferrer" className={primary ? main : outline}>
          GitHub<span className="sr-only"> của {title}</span>
        </a>
      )}
      {website && (
        <a href={website} target="_blank" rel="noopener noreferrer" className={outline}>
          Mở website<span className="sr-only"> của {title}</span>
        </a>
      )}
      {!onlyGithub && releases && (
        <a href={releases} target="_blank" rel="noopener noreferrer" className={outline}>
          Bản phát hành trên GitHub<span className="sr-only"> của {title}</span>
        </a>
      )}
    </>
  );
}
