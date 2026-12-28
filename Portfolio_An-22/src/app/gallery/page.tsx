import type { Metadata } from "next";
import Link from "next/link";
import { MediaView } from "@/components/reading/media-view";
import { Notice, PageTitle, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { getGallery } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { UNAVAILABLE } from "@/lib/read";

export const dynamic = "force-dynamic";

const intro = "Ảnh và video, mới nhất ở trên.";

export const metadata: Metadata = pageMetadata({ title: "Ảnh và video", description: intro, path: "/gallery" });

export default async function GalleryPage() {
  const items = await getGallery();

  return (
    <ReadingPage wide dark>
      <PageTitle title="Ảnh và video" intro={intro} />
      {items === UNAVAILABLE ? (
        <Notice>{UNAVAILABLE_TEXT}</Notice>
      ) : items.length === 0 ? (
        <Notice>Chưa có ảnh hay video nào được công khai.</Notice>
      ) : (
        // The newest across the page, the rest in columns at their own shapes: nothing is cropped.
        <ul className="gap-6 sm:columns-2 lg:columns-3">
          {items.map((item) => (
            <li key={item.id} className="mb-8 break-inside-avoid [&:first-child]:[column-span:all] [&:first-child_img]:max-h-[70svh] [&:first-child_img]:object-contain [&:first-child_img]:object-left">
              <MediaView item={item}>
                {item.post && (
                  <Link href={`/blog/${item.post.slug}`} className="block text-sky underline underline-offset-4">
                    Trong bài: {item.post.title}
                  </Link>
                )}
              </MediaView>
            </li>
          ))}
        </ul>
      )}
    </ReadingPage>
  );
}
