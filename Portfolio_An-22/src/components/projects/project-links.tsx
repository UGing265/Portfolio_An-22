import type { Project } from "@/content/projects";

const base = "inline-flex min-h-11 items-center justify-center rounded px-5 py-2 font-semibold";
const outline = `${base} border border-fuselage/60 transition-colors duration-200 hover:border-fuselage hover:bg-fuselage hover:text-night`;
const primary = `${base} bg-prop text-night transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-fuselage`;

type ProjectLinksProps = {
  project: Pick<Project, "title" | "github" | "releases">;
  /** List rows show only the GitHub button. */
  onlyGithub?: boolean;
  /** Detail page: the GitHub button is the yellow primary action. */
  primary?: boolean;
};

export function ProjectLinks({ project, onlyGithub = false, primary: yellow = false }: ProjectLinksProps) {
  const { title, github, releases } = project;

  return (
    <>
      {github && (
        <a href={github} target="_blank" rel="noopener noreferrer" className={yellow ? primary : outline}>
          GitHub<span className="sr-only"> của {title}</span>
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
