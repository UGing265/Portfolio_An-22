"use server";

import { revalidatePath } from "next/cache";
import { clearCovers, hideUnused, postMedia, setCover, show, withdraw } from "@/lib/admin/media-sync";
import {
  CHANGED_ELSEWHERE, COVER_FAILED, COVER_KEPT, FAILED, FOREIGN_COVER, FOREIGN_MEDIA, GONE, MOVE_FAILED, NO_RIGHTS, NO_SESSION, NO_VIDEO, OLD_LINK, PUBLISH_FAILED,
  refused, SLUG_TAKEN, STILL_SHOWN,
} from "@/lib/admin/messages";
import { cleanTags, columnsOf, MAX, SLUG, stateOf, type PostState } from "@/lib/admin/post-state";
import { signedIn, type Owner } from "@/lib/admin/session";
import { parseDoc } from "@/lib/post-content";

export type PostInput = {
  id: string | null;
  /** `updated_at` of the version the form started from. */
  seenAt: string | null;
  title: string;
  slug: string;
  excerpt: string;
  topicId: string;
  kind: "article" | "diary" | "video";
  state: PostState;
  tags: string[];
  /** The media row shown as the cover, and its description. */
  coverId: string | null;
  coverAlt: string;
  /** The body as JSON text: the editor's objects cannot be sent as they are. */
  content: string;
};

export type SaveResult =
  | { ok: true; id: string; slug: string; state: PostState; publishedAt: string | null; updatedAt: string; warning?: string }
  // `newer`: the stored version the form has not seen, so the writer may choose to replace it.
  | { ok: false; error: string; newer?: { updatedAt: string; state: PostState } };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const fail = (error: string) => ({ ok: false as const, error });

function check(input: PostInput) {
  const text = [input?.title, input?.slug, input?.excerpt, input?.topicId, input?.content, input?.coverAlt];
  if (!text.every((value) => typeof value === "string")) return "Dữ liệu gửi lên không đúng.";
  if (input.id !== null && !(typeof input.id === "string" && UUID.test(input.id))) return GONE;
  if (!input.title.trim() || input.title.length > MAX.title) return `Cần có tiêu đề, dài không quá ${MAX.title} ký tự.`;
  if (!SLUG.test(input.slug) || input.slug.length > MAX.slug) return "Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang.";
  if (input.excerpt.length > MAX.excerpt) return `Tóm tắt dài không quá ${MAX.excerpt} ký tự.`;
  if (!UUID.test(input.topicId)) return "Chọn một chủ đề.";
  if (!cleanTags(input.tags)) return `Nhiều nhất ${MAX.tags} thẻ, mỗi thẻ không quá ${MAX.tag} ký tự.`;
  if (input.coverId !== null && !(typeof input.coverId === "string" && UUID.test(input.coverId))) return FOREIGN_COVER;
  if (input.coverAlt.length > MAX.alt) return `Mô tả ảnh bìa dài không quá ${MAX.alt} ký tự.`;
  if (!["article", "diary", "video"].includes(input.kind) || !["draft", "private", "public"].includes(input.state)) return "Dữ liệu gửi lên không đúng.";
  return null;
}

async function write(db: Owner, input: PostInput): Promise<SaveResult> {
  const body = parseDoc(input.content);
  if (!body) return fail("Nội dung quá dài, hoặc có định dạng hay liên kết không được phép.");

  const before = input.id ? (await db.from("posts").select("status, visibility, published_at, updated_at").eq("id", input.id).maybeSingle().throwOnError()).data : null;
  if (input.id && !before) return fail(GONE);
  if (before && before.updated_at !== input.seenAt) return { ...fail(CHANGED_ELSEWHERE), newer: { updatedAt: before.updated_at, state: stateOf(before) } };
  const wasPublic = before !== null && stateOf(before) === "public";

  const rows = input.id ? await postMedia(db, input.id) : [];
  if ([...body.mediaIds].some((id) => !rows.some((row) => row.id === id))) return fail(FOREIGN_MEDIA);
  if (input.coverId && !rows.some((row) => row.id === input.coverId && row.kind === "image")) return fail(FOREIGN_COVER);
  if (input.kind === "video" && input.state === "public" && !rows.some((row) => row.kind === "youtube" && body.videoIds.has(row.id))) return fail(NO_VIDEO);
  // Asked before any picture moves: a save refused for its address must leave the live post as it was.
  const { data: holders } = await db.from("posts").select("id").eq("slug", input.slug).throwOnError();
  if (holders!.some((holder) => holder.id !== input.id)) return fail(SLUG_TAKEN);
  // The cover is used by the post as much as a picture in its body.
  const used = input.coverId ? new Set([...body.mediaIds, input.coverId]) : body.mediaIds;
  // A public post must never show a cover the writer took off, so the old mark goes before anything is published.
  if (input.state === "public" && !(await clearCovers(db, rows, input.coverId))) return fail(COVER_KEPT);
  const hidden = input.state === "public" ? await hideUnused(db, rows, used) : null;
  if (hidden?.exposed && !wasPublic) return fail(STILL_SHOWN);

  const values = {
    title: input.title.trim(),
    slug: input.slug,
    excerpt: input.excerpt.trim() || null,
    topic_id: input.topicId,
    kind: input.kind,
    content: body.doc,
    tags: cleanTags(input.tags)!,
    ...columnsOf(input.state),
    // Set at the first publication and kept.
    published_at: before?.published_at ?? (input.state === "draft" ? null : new Date().toISOString()),
  };
  const query = input.id ? db.from("posts").update(values).eq("id", input.id) : db.from("posts").insert(values);
  const { data, error } = await query.select("id, updated_at");
  if (error) return fail(error.code === "23505" ? SLUG_TAKEN : refused(error) ? NO_RIGHTS : FAILED);
  // An update that row level security refuses is not an error: it just changes nothing.
  if (!data.length) return fail(NO_RIGHTS);

  const done = { ok: true as const, id: data[0].id, slug: values.slug, state: input.state, publishedAt: values.published_at, updatedAt: data[0].updated_at };
  // The editor and the list kept by the browser are now old.
  revalidatePath("/admin", "layout");
  try {
    // Who may see a file does not depend on the mark, so a failure here hides nothing and shows nothing.
    const covered = await setCover(db, rows, input.coverId, input.coverAlt.trim());
    const uncovered = covered ? undefined : COVER_FAILED;
    if (input.state === "public") {
      const shown = await show(db, rows, used);
      return { ...done, warning: hidden!.exposed ? MOVE_FAILED : hidden!.unmoved ? OLD_LINK : shown ? uncovered : PUBLISH_FAILED };
    }
    return { ...done, warning: (await withdraw(db, rows, wasPublic)) ? uncovered : MOVE_FAILED };
  } catch (thrown) {
    console.error("Updating media failed:", (thrown as Error).message);
    return { ...done, warning: input.state === "public" ? PUBLISH_FAILED : MOVE_FAILED };
  }
}

export async function savePost(input: PostInput): Promise<SaveResult> {
  try {
    const db = await signedIn();
    if (!db) return fail(NO_SESSION);
    const problem = check(input);
    return problem ? fail(problem) : await write(db, input);
  } catch (error) {
    console.error("Saving failed:", (error as Error).message);
    return fail(FAILED);
  }
}

export async function deletePost(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const db = await signedIn();
    if (!db) return fail(NO_SESSION);
    if (typeof id !== "string" || !UUID.test(id)) return fail(GONE);
    const { data: post } = await db.from("posts").select("slug").eq("id", id).maybeSingle().throwOnError();
    if (!post) return fail(GONE);
    // Removing files without the right does nothing and says nothing, so ask with a write that changes nothing.
    const probe = await db.from("posts").update({ slug: post.slug }).eq("id", id).select("id").throwOnError();
    if (!probe.data.length) return fail(NO_RIGHTS);
    // Files first: if this stops half way the rows still name what is left, and deleting again finishes the job.
    const paths = (await postMedia(db, id)).flatMap((row) => row.storage_path ?? []);
    if (paths.length && (await db.storage.from("media").remove(paths)).error) return fail("Chưa xóa được ảnh của bài nên bài vẫn còn. Thử lại sau một lúc.");
    await db.from("posts").delete().eq("id", id).throwOnError();
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (error) {
    console.error("Deleting failed:", (error as Error).message);
    return fail("Chưa xóa được. Thử lại sau một lúc.");
  }
}
