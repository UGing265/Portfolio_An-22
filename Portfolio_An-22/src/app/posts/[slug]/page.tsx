import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostBody } from "@/components/reading/post-body";
import { PostMeta } from "@/components/reading/post-meta";
import { Notice, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { JsonLd } from "@/components/ui/json-ld";
import { person } from "@/content/person";
import { site } from "@/content/site";
import { getPostMedia } from "@/lib/media";
import { pageMetadata } from "@/lib/metadata";
import { getPost } from "@/lib/posts";
import { UNAVAILABLE } from "@/lib/read";

export const dynamic = "force-dynamic";

type PostPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post || post === UNAVAILABLE) return {};
  return pageMetadata({
    title: post.title,
    description: post.excerpt || site.description,
    path: `/posts/${post.slug}`,
    article: { publishedTime: post.published_at ?? undefined, modifiedTime: post.updated_at },
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  // Without its media the text still reads.
  const media = post === UNAVAILABLE ? UNAVAILABLE : await getPostMedia(post.id);

  return (
    <ReadingPage>
      <Link href="/posts" className="font-mono text-sm text-cobalt underline underline-offset-4">
        Về Nhật ký
      </Link>
      {post === UNAVAILABLE ? (
        <div className="mt-6">
          <Notice>{UNAVAILABLE_TEXT}</Notice>
        </div>
      ) : (
        <article className="mt-6">
          <JsonLd
            data={{
              "@type": "BlogPosting",
              headline: post.title,
              description: post.excerpt || undefined,
              datePublished: post.published_at ?? undefined,
              dateModified: post.updated_at,
              inLanguage: "vi",
              mainEntityOfPage: `${site.url}/posts/${post.slug}`,
              author: person,
            }}
          />
          <header className="pb-8">
            <PostMeta topic={post.topic?.name} publishedAt={post.published_at} />
            <h1 className="mt-2 text-balance font-display text-[clamp(2.75rem,8vw,4.5rem)] font-bold leading-[1.1]">{post.title}</h1>
          </header>
          <PostBody content={post.content} media={media === UNAVAILABLE ? [] : media} />
        </article>
      )}
    </ReadingPage>
  );
}
