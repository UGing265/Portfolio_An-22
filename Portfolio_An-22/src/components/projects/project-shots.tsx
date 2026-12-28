import type { ProjectImage } from "@/content/projects";
import { ProjectFigure } from "./project-figure";

/** Screenshots between two parts of the story: one wide, the rest two by two and stepped. */
export function ProjectShots({ images, flip = false }: { images: ProjectImage[]; flip?: boolean }) {
  if (images.length === 0) return null;
  const [lead, ...rest] = images;
  return (
    <div className="mt-14 space-y-6">
      <ProjectFigure image={lead} caption sizes="(min-width: 64rem) 60rem, 100vw" className={flip ? "lg:mr-28" : "lg:ml-28"} />
      {rest.length > 0 && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {rest.map((image, index) => (
            <ProjectFigure
              key={image.src}
              image={image}
              caption
              sizes="(min-width: 64rem) 30rem, 100vw"
              className={index % 2 === 1 ? "lg:mt-16" : ""}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Phone screenshots stay the size of a phone. */
export function PhoneShots({ images }: { images: ProjectImage[] }) {
  if (images.length === 0) return null;
  return (
    <div className="mt-14 flex flex-wrap justify-center gap-6">
      {images.map((image, index) => (
        <ProjectFigure
          key={image.src}
          image={image}
          caption
          sizes="15rem"
          className={`w-full max-w-[15rem] self-start sm:flex-1 sm:basis-0 ${index % 2 === 1 ? "sm:mt-12" : ""}`}
        />
      ))}
    </div>
  );
}
