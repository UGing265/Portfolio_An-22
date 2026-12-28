"use client";

import { useState } from "react";

/** Nothing is asked of Google until the visitor presses the button. */
export function YoutubeVideo({ youtubeId, caption }: { youtubeId: string; caption: string | null }) {
  const [open, setOpen] = useState(false);
  const title = caption || "Video YouTube";

  return (
    <div className="aspect-video overflow-hidden rounded border border-fuselage/20 bg-night text-fuselage">
      {open ? (
        <iframe
          ref={(frame) => frame?.focus()}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          className="h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-full w-full cursor-pointer transition-colors duration-200 flex-col items-center justify-center gap-3 p-4 text-center focus-visible:-outline-offset-4 hover:text-sky"
        >
          <span aria-hidden="true" className="grid size-14 place-items-center rounded-full border-2 border-current">
            ▶
          </span>
          <span>
            <span className="sr-only">Phát video: </span>
            {title}
          </span>
        </button>
      )}
    </div>
  );
}
