import Link from "next/link";
import type { Cover } from "@/lib/media";
import { kindLabel } from "@/lib/post-content";
import type { Kind } from "@/lib/post-search";
import { PostCover } from "./post-cover";
import { PostMeta } from "./post-meta";
import { PostTags } from "./post-tags";

export type CardPost = {
  slug: string;
  title: string;
  excerpt: string | null;
  kind: Kind;
  tags: string[] | null;
  published_at: string | null;
  topic?: { name: string };
};

/**
 * `lead`: the newest, large. `piece`: an article or video with its cover. `wide`: a piece that has a row to itself.
 * `note`: words only, `tall` in larger letters. Without a cover there is no frame. The whole card opens the post.
 */
export function PostCard({ post, cover, variant, flip, heading: Title = "h2" }: { post: CardPost; cover?: Cover; variant: "lead" | "piece" | "wide" | "note" | "tall"; flip?: boolean; heading?: "h2" | "h3" }) {
  const lead = variant === "lead";
  const beside = cover && (lead || variant === "wide");
  const size = lead ? (cover ? "text-[clamp(2.5rem,4vw,3.5rem)]" : "max-w-4xl text-[clamp(3rem,7vw,6rem)]") : variant === "note" ? "text-3xl" : variant === "tall" ? "text-[clamp(2.25rem,3.5vw,3rem)]" : "text-4xl";
  // The newest post's cover starts at the window's edge on a wide screen (cqw: the dark page, without its scrollbar).
  const layout = lead && cover
    ? "grid gap-5 lg:ml-[calc(50%-50cqw)] lg:grid-cols-[55cqw_minmax(0,1fr)] lg:items-center lg:gap-8"
    : beside
      ? "grid gap-5 md:grid-cols-12 md:items-center md:gap-8"
      : "flex h-full flex-col gap-4";

  return (
    <article className={`group relative ${layout}`}>
      {cover && (
        <div className={variant === "wide" ? `md:col-span-7 ${flip ? "md:order-2" : ""}` : ""}>
          <PostCover cover={cover} eager={lead} />
        </div>
      )}
      <div className={variant === "wide" ? "md:col-span-5" : ""}>
        <PostMeta kind={kindLabel[post.kind]} topic={post.topic?.name} publishedAt={post.published_at} />
        <Title className={`mt-1 pt-[0.12em] text-balance break-words font-display font-bold leading-[1.2] ${size}`}>
          <Link href={`/blog/${post.slug}`} className="underline-offset-4 after:absolute after:inset-0 fade-line group-hover:text-sky">
            {post.title}
          </Link>
        </Title>
        {post.excerpt && <p className={`mt-2 ${lead ? "text-lg" : ""}`}>{post.excerpt}</p>}
        <PostTags tags={post.tags} className="mt-2" />
      </div>
    </article>
  );
}
