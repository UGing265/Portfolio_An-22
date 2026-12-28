import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import { PICTURES, type Project } from "@/content/projects";
import { ContourCover } from "@/components/ui/contour-cover";

/** Hand-chosen crops: `rest` for the narrow strip, `open` for the wide ones. A project missing here is centred. */
const CROPS: Record<string, { picture?: string; rest?: string; open?: string }> = {
  recipehub: { picture: "recipehub-handbook-cover", rest: "70% 50%", open: "10% 60%" },
  nexus: { rest: "97% 50%", open: "0% 50%" },
  "ma6-debt": { rest: "45% 60%", open: "0% 0%" },
  vchibi: { rest: "50% 50%", open: "50% 50%" },
};

function coverImage({ slug, images }: Project) {
  const name = CROPS[slug]?.picture ?? PICTURES[slug]?.screen;
  return images?.find((image) => name && image.src.includes(name)) ?? images?.[0];
}

type ProjectCoverProps = {
  project: Project;
  sizes: string;
  preload?: boolean;
  className?: string;
};

/** A project's picture, or its contour lines. The same one grows from the list into the page about it. */
export function ProjectCover({ project, sizes, preload = false, className = "" }: ProjectCoverProps) {
  const image = coverImage(project);
  const crop = CROPS[project.slug];
  return (
    <ViewTransition name={`lot-${project.slug}`} share="morph" default="none">
      <div className={`cover relative overflow-hidden ${className}`}>
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            preload={preload}
            sizes={sizes}
            className="object-cover"
            style={{ "--rest": crop?.rest ?? "50% 50%", "--shown": crop?.open ?? "50% 50%" } as CSSProperties}
          />
        ) : (
          <ContourCover seed={project.slug} className="absolute inset-0" />
        )}
      </div>
    </ViewTransition>
  );
}
