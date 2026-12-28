import { ContourCover } from "@/components/ui/contour-cover";
import type { Cover } from "@/lib/media";

/**
 * The top of a post, sibling of the project pages: the whole cover standing on the post's
 * contour lines. Without one the lines are faint and lie behind the title,
 * so the parent has to be an isolated layer.
 */
export function PostStage({ slug, cover }: { slug: string; cover?: Cover }) {
  return (
    <div className={`relative ${cover ? "pt-6 sm:pt-10" : "h-10 sm:h-20"}`}>
      <div aria-hidden className={`absolute inset-x-0 top-0 ${cover ? "bottom-16" : "-z-10 h-[28rem] opacity-50 [mask-image:linear-gradient(to_bottom_left,black,transparent_65%)]"}`}>
        <ContourCover seed={slug} />
      </div>
      {cover && (
        <div className="mx-auto max-w-[67rem] px-4 sm:px-6">
          {/* 16:10; the width keeps it short enough to leave the title in sight. */}
          <div className="relative max-w-[max(20rem,calc((100svh-24.5rem)*1.6))] border border-fuselage/40 bg-night">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover.url} alt={cover.alt} className="block aspect-[16/10] w-full object-cover" />
          </div>
        </div>
      )}
    </div>
  );
}
