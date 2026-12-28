import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostBody } from "@/components/reading/post-body";
import { PostContents } from "@/components/reading/post-contents";
import { PostMeta } from "@/components/reading/post-meta";
import { PostStage } from "@/components/reading/post-stage";
import { PostTags } from "@/components/reading/post-tags";
import { Notice, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { RelatedPosts } from "@/components/reading/related-posts";
import { ShareButton } from "@/components/reading/share-button";
import { YoutubeVideo } from "@/components/reading/youtube-video";
import { JsonLd } from "@/components/ui/json-ld";
import { person } from "@/content/person";
import { site } from "@/content/site";
import { getPostMedia } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { kindLabel } from "@/lib/post-content";
import { postOutline } from "@/lib/post-outline";
import { relatedPosts } from "@/lib/post-search";
import { getPost, getPostList } from "@/lib/posts";
import { UNAVAILABLE } from "@/lib/read";

export const dynamic = "force-dynamic";

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post || post === UNAVAILABLE) return {};
  // The cover is not the share picture: its link is signed and runs out.
  return pageMetadata({
    title: post.title,
    description: post.excerpt || site.description,
    path: `/blog/${post.slug}`,
    article: { publishedTime: post.published_at ?? undefined, modifiedTime: post.updated_at },
  });
}

const back = (
  <Link href="/blog" className="inline-block py-1 font-mono text-sm text-sky underline underline-offset-4">
    Về Blog
  </Link>
);

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  if (post === UNAVAILABLE) {
    return (
      <ReadingPage dark>
        {back}
        <div className="mt-6">
          <Notice>{UNAVAILABLE_TEXT}</Notice>
        </div>
      </ReadingPage>
    );
  }

  // Without its media the text still reads, and without the list there is just nothing related.
  const [found, list] = await Promise.all([getPostMedia(post.id), getPostList()]);
  const media = found === UNAVAILABLE ? [] : found;
  const related = list && list !== UNAVAILABLE ? relatedPosts(post, list.posts) : [];

  const { headings, firstVideo } = postOutline(post.content);
  // A video post opens with its first video instead of its cover, and the body does not show it a second time.
  const videos = post.kind === "video" ? media.filter((item) => item.kind === "youtube") : [];
  const video = videos.find((item) => item.id === firstVideo) ?? videos[0];
  const cover = media.find((item) => item.isCover && item.kind === "image");
  const contents = headings.size >= 3 ? [...headings.values()] : null;

  return (
    <div className="bg-night pt-16 pb-16 text-fuselage">
      <article>
        <JsonLd
          data={{
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt || undefined,
            datePublished: post.published_at ?? undefined,
            dateModified: post.updated_at,
            inLanguage: "vi",
            mainEntityOfPage: `${site.url}/blog/${post.slug}`,
            author: person,
          }}
        />
        <PostStage
          slug={post.slug}
          video={video?.kind === "youtube" ? <YoutubeVideo youtubeId={video.youtubeId} caption={video.caption} /> : undefined}
          cover={cover?.kind === "image" ? { url: cover.url, alt: cover.caption ?? "" } : undefined}
        />
        <div className="mx-auto max-w-[67rem] px-6 pt-6">
          <header className="max-w-[40rem] pb-8">
            {back}
            <PostMeta kind={kindLabel[post.kind]} topic={post.topic?.name} publishedAt={post.published_at} />
            <h1 className="mt-2 pt-[0.12em] text-balance break-words font-display text-[clamp(2.75rem,8vw,4.5rem)] font-bold leading-[1.2]">{post.title}</h1>
            {post.excerpt && <p className="mt-4 text-xl leading-snug md:text-2xl">{post.excerpt}</p>}
            <PostTags tags={post.tags} className="mt-4" />
            <div className="mt-4">
              <ShareButton title={post.title} />
            </div>
          </header>
          <div className={contents ? "flex flex-col gap-8 lg:flex-row-reverse lg:justify-between lg:gap-12" : ""}>
            {contents && (
              <aside className="lg:w-56 lg:shrink-0">
                <PostContents headings={contents} />
              </aside>
            )}
            <div className="min-w-0 max-w-[40rem] grow border-t border-fuselage/25 pt-8">
              <PostBody content={post.content} media={video ? media.filter((item) => item.id !== video.id) : media} anchors={headings} />
            </div>
          </div>
        </div>
      </article>
      <RelatedPosts posts={related} />
    </div>
  );
}
