import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import type { ProjectImage } from "@/content/projects";
import { ContourCover } from "@/components/ui/contour-cover";

type ProjectStageProps = {
  seed: string;
  image: ProjectImage;
  preload?: boolean;
  /** Inside a link that already names the project: no alt text and no caption. */
  decorative?: boolean;
};

/** A whole screenshot standing on the project's contour lines, running past the bottom of their band. */
export function ProjectStage({ seed, image, preload = false, decorative = false }: ProjectStageProps) {
  return (
    <figure className="relative px-4 pt-6 sm:px-6 sm:pt-10">
      <div aria-hidden className="absolute inset-x-0 top-0 bottom-20">
        <ContourCover seed={seed} />
      </div>
      {/* Capped by the window's height, so the project's name stays in sight with it. */}
      <div
        className="relative mx-auto max-w-[min(64rem,calc(var(--tallest)*var(--ratio)))]"
        style={{ "--ratio": image.width / image.height, "--tallest": decorative ? "50svh" : "max(14rem, min(65svh, 100svh - 21rem))" } as CSSProperties}
      >
        <ViewTransition name={`lot-${seed}`} share="morph" default="none">
          <div className="border border-fuselage/40">
            <Image
              src={image.src}
              alt={decorative ? "" : image.alt}
              width={image.width}
              height={image.height}
              preload={preload}
              sizes="(min-width: 67rem) 64rem, 100vw"
              className="block h-auto w-full"
            />
          </div>
        </ViewTransition>
        {!decorative && image.caption && <figcaption className="pt-2 font-mono text-sm text-sky">{image.caption}</figcaption>}
      </div>
    </figure>
  );
}
