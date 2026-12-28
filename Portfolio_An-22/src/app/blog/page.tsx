import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogFilters } from "@/components/reading/blog-filters";
import { PostList } from "@/components/reading/post-list";
import { Notice, PageTitle, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { ContourCover } from "@/components/ui/contour-cover";
import { getCovers } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { filterPosts, readFilters } from "@/lib/post-search";
import { getPostList } from "@/lib/posts";
import { UNAVAILABLE } from "@/lib/read";

export const dynamic = "force-dynamic";

const intro = "Bài viết, nhật ký và video, mới nhất ở trên.";

// A filtered list is part of the whole list, so all of them name /blog.
export const metadata: Metadata = pageMetadata({ title: "Blog", description: intro, path: "/blog" });

export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = readFilters(await searchParams);
  if (!filters) notFound();
  const result = await getPostList(filters.topic);
  if (result === null) notFound();

  const posts = result === UNAVAILABLE ? [] : filterPosts(result.posts, filters);
  // Diary entries show no picture, except as the newest post; nothing else is signed.
  const covers = await getCovers(posts.filter((post, index) => index === 0 || post.kind !== "diary").map((post) => post.id));
  const filtered = Object.keys(filters).length > 0;

  return (
    <ReadingPage wide dark>
      {/* Behind the heading, to the window's edges, fading out downwards. */}
      <div aria-hidden className="pointer-events-none absolute top-16 left-[calc(50%-50cqw)] h-72 w-[100cqw] opacity-50 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]">
        <ContourCover seed="blog" className="!bg-transparent [mask-image:linear-gradient(to_left,black,transparent_75%)]" />
      </div>
      {result === UNAVAILABLE ? (
        <>
          <PageTitle title="Blog" intro={intro} />
          <Notice>{UNAVAILABLE_TEXT}</Notice>
        </>
      ) : (
        <>
          <BlogFilters filters={filters} topics={result.topics}>
            <PageTitle title="Blog" intro={intro} compact />
          </BlogFilters>
          {filtered && posts.length > 0 && (
            <p role="status" className="relative -mt-4 pb-6 font-mono text-sm text-sky">
              Tìm thấy {posts.length} bài.
            </p>
          )}
          {posts.length > 0 ? (
            <PostList posts={posts} covers={covers} />
          ) : filtered ? (
            <Notice>
              <p>Không tìm thấy bài nào.</p>
              <Link href="/blog" className="mt-2 inline-block py-1 text-sky underline underline-offset-4">
                Xóa bộ lọc
              </Link>
            </Notice>
          ) : (
            <Notice>Chưa có bài nào được công khai.</Notice>
          )}
        </>
      )}
    </ReadingPage>
  );
}
