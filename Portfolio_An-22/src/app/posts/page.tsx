import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostMeta } from "@/components/reading/post-meta";
import { Notice, PageTitle, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { pageMetadata } from "@/lib/metadata";
import { kindLabel } from "@/lib/post-content";
import { getPostList } from "@/lib/posts";
import { UNAVAILABLE } from "@/lib/read";

export const dynamic = "force-dynamic";

const intro = "Bài viết và nhật ký, mới nhất ở trên.";

// A topic's list is part of the whole list, so both name /posts.
export const metadata: Metadata = pageMetadata({ title: "Nhật ký", description: intro, path: "/posts" });

export default async function PostsPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams;
  if (Array.isArray(topic)) notFound();
  const result = await getPostList(topic);
  if (result === null) notFound();

  return (
    <ReadingPage>
      <PageTitle title="Nhật ký" intro={intro} />
      {result === UNAVAILABLE ? (
        <Notice>{UNAVAILABLE_TEXT}</Notice>
      ) : (
        <>
          <nav aria-label="Chủ đề" className="pb-6">
            <ul className="flex flex-wrap gap-2">
              {[{ slug: undefined, name: "Tất cả" }, ...result.topics].map(({ slug, name }) => (
                <li key={name}>
                  <Link
                    href={slug ? `/posts?topic=${slug}` : "/posts"}
                    aria-current={slug === topic ? "page" : undefined}
                    className="inline-flex min-h-11 items-center rounded border border-cobalt px-3 text-cobalt hover:underline aria-[current]:bg-cobalt aria-[current]:text-fuselage"
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {result.posts.length === 0 ? (
            <Notice>{topic ? "Chủ đề này chưa có bài nào." : "Chưa có bài nào được công khai."}</Notice>
          ) : (
            <ul>
              {result.posts.map((post) => (
                <li key={post.id} className="border-t border-night/15 py-7">
                  <PostMeta topic={post.topic?.name} publishedAt={post.published_at} kind={kindLabel[post.kind]} />
                  <h2 className="mt-1 text-balance font-display text-4xl font-bold leading-[1.15]">
                    <Link href={`/posts/${post.slug}`} className="underline-offset-4 hover:text-cobalt hover:underline">
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt && <p className="mt-2">{post.excerpt}</p>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </ReadingPage>
  );
}
