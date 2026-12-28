import Image from "next/image";
import type { ProjectImage } from "@/content/projects";

type ProjectFigureProps = {
  image: ProjectImage;
  caption?: boolean;
  preload?: boolean;
  sizes?: string;
  className?: string;
};

export function ProjectFigure({
  image,
  caption = false,
  preload = false,
  sizes = "100vw",
  className = "",
}: ProjectFigureProps) {
  return (
    <figure className={`border border-fuselage/40 ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        preload={preload}
        sizes={sizes}
        className="block h-auto w-full"
      />
      {caption && image.caption && (
        <figcaption className="border-t border-fuselage/25 px-4 py-2 font-mono text-sm text-sky">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}
