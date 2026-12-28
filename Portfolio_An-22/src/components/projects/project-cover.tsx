import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import { PICTURES, type Project } from "@/content/projects";
import { ContourCover } from "@/components/ui/contour-cover";

type Crop = {
  picture?: string;
  rest?: string;
  open?: string;
  /** Brightness under the resting strip's tint, 0.5 when missing. */
  dim?: number;
  /** An app screenshot: its words must not be cut, so a project's page shows it whole. */
  screenshot?: boolean;
  /** No part of the picture reads without cut words: the resting strip shows contour lines. */
  restLines?: boolean;
};

/** Hand-chosen crops: `rest` for the narrow strip, `open` for the wide ones. A project missing here is centred. */
export const CROPS: Record<string, Crop> = {
  recipehub: { picture: "recipehub-handbook-cover", rest: "70% 50%", open: "10% 60%", dim: 2.4 },
  nexus: { open: "0% 50%", screenshot: true, restLines: true },
  "ma6-debt": { open: "0% 0%", screenshot: true, restLines: true },
  vchibi: { rest: "50% 50%", open: "50% 50%", screenshot: true },
  queenflight: { restLines: true },
};

export function coverImage({ slug, images }: Project) {
  const name = CROPS[slug]?.picture ?? PICTURES[slug]?.screen;
  return images?.find((image) => name && image.src.includes(name)) ?? images?.[0];
}

type ProjectCoverProps = {
  project: Project;
  sizes: string;
  preload?: boolean;
  className?: string;
  /** Layers over the picture that must travel with it between pages. */
  children?: React.ReactNode;
};

/** A project's picture, or its contour lines. The same one grows from the list into the page about it. */
export function ProjectCover({ project, sizes, preload = false, className = "", children }: ProjectCoverProps) {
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
            style={{ "--rest": crop?.rest ?? "50% 50%", "--shown": crop?.open ?? "50% 50%", "--dim": crop?.dim ?? 0.5 } as CSSProperties}
          />
        ) : (
          <ContourCover seed={project.slug} className="absolute inset-0" />
        )}
        {children}
      </div>
    </ViewTransition>
  );
}
