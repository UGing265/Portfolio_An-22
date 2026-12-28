import type { Cover } from "@/lib/media";

/** A 16:10 frame that the picture fills; one of another shape loses its edges. */
export function PostCover({ cover, eager }: { cover: Cover; eager?: boolean }) {
  return (
    <div className="aspect-[16/10] overflow-hidden border border-fuselage/25 bg-night">
      {/* A plain img: the image optimiser would keep a public copy of a picture that may later become private. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover.url} alt="" loading={eager ? undefined : "lazy"} className="size-full object-cover" />
    </div>
  );
}