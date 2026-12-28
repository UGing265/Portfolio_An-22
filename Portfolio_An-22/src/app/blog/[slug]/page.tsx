import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostView } from "@/components/reading/post-view";
import { Notice, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { RelatedPosts } from "@/components/reading/related-posts";
import { ShareButton } from "@/components/reading/share-button";
import { JsonLd } from "@/components/ui/json-ld";
import { person } from "@/content/person";
import { site } from "@/content/site";
import { getPostMedia } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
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

  return (
    <div className="isolate bg-night pt-16 pb-16 text-fuselage">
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
        <PostView
          post={{ ...post, publishedAt: post.published_at, topic: post.topic?.name }}
          media={media}
          back={back}
          share={<ShareButton title={post.title} />}
        />
      </article>
      <RelatedPosts posts={related} />
    </div>
  );
}
