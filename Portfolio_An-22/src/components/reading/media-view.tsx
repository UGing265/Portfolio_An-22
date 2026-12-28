import type { MediaItem } from "@/lib/media";
import { YoutubeVideo } from "./youtube-video";

/** One picture or video with its caption. */
export function MediaView({ item, children }: { item: MediaItem; children?: React.ReactNode }) {
  return (
    <figure>
      {item.kind === "image" ? (
        // A plain img: the image optimiser would keep a public copy of a picture that may later become private.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.url} alt={item.caption || "Ảnh"} loading="lazy" className="aspect-[auto_4/3] w-full rounded" />
      ) : (
        <YoutubeVideo youtubeId={item.youtubeId} caption={item.caption} />
      )}
      {(item.caption || children) && (
        <figcaption className="mt-2 text-sm text-steel">
          {item.caption}
          {children}
        </figcaption>
      )}
    </figure>
  );
}
