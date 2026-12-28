"use client";

import { useEffect, useRef } from "react";
import { PostView, type ViewPost } from "@/components/reading/post-view";
import type { MediaItem } from "@/lib/media";

/** The unsaved text as readers would see it, over the whole window. Nothing is sent or stored. */
export function PreviewDialog({ post, media, close }: { post: ViewPost; media: MediaItem[]; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal();
  }, []);

  return (
    <dialog ref={ref} data-preview aria-label="Xem trước bài" onClose={close} className="pop-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-night text-fuselage">
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-white px-4 py-2 text-night">
        <p>Xem trước, chưa lưu gì</p>
        <button type="button" autoFocus onClick={() => ref.current!.close()} className="wipe min-h-11 cursor-pointer rounded border border-cobalt px-4 text-cobalt">
          Đóng xem trước
        </button>
      </div>
      {/* A link followed from here would leave the writing behind. */}
      <article
        className="pb-16"
        onClickCapture={(event) => {
          const link = (event.target as Element).closest("a[href]");
          if (link && !link.getAttribute("href")!.startsWith("#")) event.preventDefault();
        }}
      >
        <PostView post={post} media={media} back={<p className="py-1 font-mono text-sm text-sky underline underline-offset-4">Về Blog</p>} />
      </article>
    </dialog>
  );
}
