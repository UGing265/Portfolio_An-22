import { ContourCover } from "@/components/ui/contour-cover";
import type { Cover } from "@/lib/media";

/** A 16:10 frame: the post's cover filling it (another shape loses its edges), else contour lines drawn from its address. */
export function PostCover({ slug, cover, eager }: { slug: string; cover?: Cover; eager?: boolean }) {
  return (
    <div className="aspect-[16/10] overflow-hidden border border-fuselage/25 bg-night">
      {cover ? (
        // A plain img: the image optimiser would keep a public copy of a picture that may later become private.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover.url} alt="" loading={eager ? undefined : "lazy"} className="size-full object-cover" />
      ) : (
        <ContourCover seed={slug} />
      )}
    </div>
  );
}
