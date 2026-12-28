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
    <ReadingPage wide>
      <PageTitle title="Ảnh và video" intro={intro} />
      {items === UNAVAILABLE ? (
        <Notice>{UNAVAILABLE_TEXT}</Notice>
      ) : items.length === 0 ? (
        <Notice>Chưa có ảnh hay video nào được công khai.</Notice>
      ) : (
        <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <MediaView item={item}>
                {item.post && (
                  <Link href={`/posts/${item.post.slug}`} className="block text-cobalt underline underline-offset-4">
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
