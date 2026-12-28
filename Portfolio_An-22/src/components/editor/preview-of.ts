import { cleanTags } from "@/lib/admin/post-state";
import type { ViewPost } from "@/components/reading/post-view";
import type { MediaItem } from "@/lib/media";
import type { Previews } from "./media-nodes";
import type { Fields } from "./use-post";

/** The form as the reading page takes a post and its media. */
export function previewOf(fields: Fields, content: unknown, previews: Previews, publishedAt: string | null, topics: { id: string; name: string }[]) {
  const post: ViewPost = {
    ...fields,
    tags: cleanTags(fields.tags),
    content,
    publishedAt: publishedAt ?? new Date().toISOString(),
    topic: topics.find((topic) => topic.id === fields.topicId)?.name,
  };
  // Only what the text or the cover still uses: a removed video must not open the preview.
  const text = JSON.stringify(content);
  const used = Object.entries(previews).filter(([id]) => id === fields.coverId || text.includes(id));
  const media = used.map(([id, preview]): MediaItem => {
    const isCover = id === fields.coverId;
    const base = { id, postId: null, isCover, caption: isCover ? fields.coverAlt : (preview.caption ?? null) };
    return "youtubeId" in preview ? { ...base, kind: "youtube", youtubeId: preview.youtubeId } : { ...base, kind: "image", url: preview.url };
  });
  return { post, media };
}
