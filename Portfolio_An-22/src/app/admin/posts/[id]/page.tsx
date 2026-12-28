import { notFound, redirect } from "next/navigation";
import { EditorLoader } from "@/components/editor/editor-loader";
import type { Previews } from "@/components/editor/media-nodes";
import { ReadingPage } from "@/components/reading/reading-page";
import { stateOf } from "@/lib/admin/post-state";
import { signedIn } from "@/lib/admin/session";

/** /admin/posts/new and /admin/posts/<id>. */
export default async function EditPostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ id?: string }> }) {
  const db = await signedIn();
  if (!db) redirect("/login");
  const path = (await params).id;
  // A post first saved on /new stays on /new?id=..., so the editor is not replaced under the writer's hands.
  const id = path === "new" ? ((await searchParams).id ?? "new") : path;
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) notFound();

  const [topics, found, media] = await Promise.all([
    db.from("topics").select("id, name").order("name"),
    isNew ? null : db.from("posts").select("id, topic_id, slug, title, excerpt, kind, status, visibility, published_at, updated_at, content").eq("id", id).maybeSingle(),
    isNew ? null : db.from("media").select("id, storage_path, youtube_id").eq("post_id", id),
  ]);
  const unavailable = topics.error || found?.error || media?.error;
  if (!unavailable && found && !found.data) notFound();

  // Short signed links for the editor's pictures. They are never saved.
  const paths = media?.data?.flatMap((row) => row.storage_path ?? []) ?? [];
  const signed = paths.length ? await db.storage.from("media").createSignedUrls(paths, 3600) : null;
  const links = new Map(signed?.data?.map(({ path, signedUrl }) => [path, signedUrl]));
  const previews: Previews = Object.fromEntries(
    media?.data?.map((row) => [row.id, row.youtube_id ? { youtubeId: row.youtube_id } : { url: links.get(row.storage_path!) ?? "" }]) ?? [],
  );
  const post = found?.data;

  return (
    <ReadingPage>
      <EditorLoader
        data={
          unavailable
            ? null
            : {
                topics: topics.data!,
                previews,
                post: post
                  ? {
                      id: post.id,
                      updatedAt: post.updated_at,
                      title: post.title,
                      slug: post.slug,
                      excerpt: post.excerpt ?? "",
                      topicId: post.topic_id,
                      kind: post.kind,
                      state: stateOf(post),
                      publishedAt: post.published_at,
                      content: post.content,
                    }
                  : null,
              }
        }
      />
    </ReadingPage>
  );
}
