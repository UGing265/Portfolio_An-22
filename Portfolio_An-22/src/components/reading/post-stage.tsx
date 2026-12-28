import { ContourCover } from "@/components/ui/contour-cover";
import type { Cover } from "@/lib/media";

/**
 * The top of a post, sibling of the project pages: the whole cover (or the first video) standing on the post's
 * contour lines. Without either the lines are faint and lie behind the title,
 * so the parent has to be an isolated layer.
 */
export function PostStage({ slug, cover, video }: { slug: string; cover?: Cover; video?: React.ReactNode }) {
  const framed = video || cover;
  return (
    <div className={`relative ${framed ? "pt-6 sm:pt-10" : "h-10 sm:h-20"}`}>
      <div aria-hidden className={`absolute inset-x-0 top-0 ${framed ? "bottom-16" : "-z-10 h-[28rem] opacity-50 [mask-image:linear-gradient(to_bottom_left,black,transparent_65%)]"}`}>
        <ContourCover seed={slug} />
      </div>
      {framed && (
        <div className="mx-auto max-w-[67rem] px-4 sm:px-6">
          {/* 16:10 for a cover and 16:9 for a video; the width keeps either one short enough to leave the title in sight. */}
          <div className="relative max-w-[max(20rem,calc((100svh-24.5rem)*1.6))] border border-fuselage/40 bg-night">
            {video ?? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover!.url} alt={cover!.alt} className="block aspect-[16/10] w-full object-cover" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
