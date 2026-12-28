import { kindLabel } from "@/lib/post-content";
import { postOutline } from "@/lib/post-outline";
import type { MediaItem } from "@/lib/media";
import { PostBody } from "./post-body";
import { PostContents } from "./post-contents";
import { PostMeta } from "./post-meta";
import { PostStage } from "./post-stage";
import { PostTags } from "./post-tags";
import { YoutubeVideo } from "./youtube-video";

export type ViewPost = {
  slug: string;
  title: string;
  excerpt: string | null;
  tags: string[] | null;
  kind: keyof typeof kindLabel;
  content: unknown;
  publishedAt: string | null;
  topic?: string;
};

type Props = { post: ViewPost; media: MediaItem[]; back: React.ReactNode; share?: React.ReactNode };

/** A post as readers see it. The public page and the editor's preview both draw it. */
export function PostView({ post, media, back, share }: Props) {
  const { headings, firstVideo } = postOutline(post.content);
  // A video post opens with its first video instead of its cover, and the body does not show it a second time.
  const videos = post.kind === "video" ? media.filter((item) => item.kind === "youtube") : [];
  const video = videos.find((item) => item.id === firstVideo) ?? videos[0];
  const cover = media.find((item) => item.isCover && item.kind === "image");
  const contents = headings.size >= 3 ? [...headings.values()] : null;

  return (
    <>
      <PostStage
        slug={post.slug}
        video={video?.kind === "youtube" ? <YoutubeVideo youtubeId={video.youtubeId} caption={video.caption} /> : undefined}
        cover={cover?.kind === "image" ? { url: cover.url, alt: cover.caption ?? "" } : undefined}
      />
      <div className="mx-auto max-w-[67rem] px-6 pt-6">
        <header className="max-w-[40rem] pb-8">
          {back}
          <PostMeta kind={kindLabel[post.kind]} topic={post.topic} publishedAt={post.publishedAt} />
          <h1 className="mt-2 pt-[0.12em] text-balance break-words font-display text-[clamp(2.75rem,8vw,4.5rem)] font-bold leading-[1.2]">{post.title}</h1>
          {post.excerpt && <p className="mt-4 text-xl leading-snug md:text-2xl">{post.excerpt}</p>}
          <PostTags tags={post.tags} className="mt-4" />
          {share && <div className="mt-4">{share}</div>}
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
    </>
  );
}
