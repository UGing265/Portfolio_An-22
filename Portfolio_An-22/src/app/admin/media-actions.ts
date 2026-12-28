"use server";

import { randomUUID } from "node:crypto";
import { NO_RIGHTS, NO_SESSION, refused } from "@/lib/admin/messages";
import { youtubeId } from "@/lib/admin/post-state";
import { signedIn, type Owner } from "@/lib/admin/session";
import { MAX_UPLOAD } from "@/lib/admin/upload-limit";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const fail = (error: string) => ({ ok: false as const, error });
// Row level security hides another writer's draft, so the app cannot tell these two apart.
const NO_POST = "Không thấy bài này, hoặc tài khoản chưa được cấp quyền viết.";
const NOT_ADDED = "Chưa thêm được. Chữ vẫn còn đây, thử lại sau một lúc.";

/** The type told by the file's own first bytes, never by its name or what the browser claims. */
function typeOf(bytes: Uint8Array) {
  const head = String.fromCharCode(...bytes.subarray(0, 12));
  if (head.startsWith("RIFF") && head.endsWith("WEBP")) return { extension: "webp", mime: "image/webp" };
  return head.startsWith("\xff\xd8\xff") ? { extension: "jpg", mime: "image/jpeg" } : null;
}

async function ownPost(db: Owner, id: unknown) {
  if (typeof id !== "string" || !UUID.test(id)) return null;
  return (await db.from("posts").select("id").eq("id", id).maybeSingle().throwOnError()).data;
}

export async function uploadImage(form: FormData) {
  try {
    const db = await signedIn();
    if (!db) return fail(NO_SESSION);
    const file = form.get("file");
    if (!(file instanceof File)) return fail("Chưa chọn ảnh.");
    if (file.size > MAX_UPLOAD) return fail("Ảnh quá lớn, tối đa 4 MB sau khi thu nhỏ.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = typeOf(bytes);
    if (!type) return fail("Tệp này không phải ảnh WebP hoặc JPEG.");
    const post = await ownPost(db, form.get("postId"));
    if (!post) return fail(NO_POST);

    const path = `${randomUUID()}.${type.extension}`;
    const bucket = db.storage.from("media");
    const uploaded = await bucket.upload(path, bytes, { contentType: type.mime });
    if (uploaded.error) return fail(refused(uploaded.error) ? NO_RIGHTS : NOT_ADDED);
    const { data, error } = await db.from("media").insert({ post_id: post.id, kind: "image", storage_path: path, visibility: "private" }).select("id");
    if (error || !data.length) {
      await bucket.remove([path]);
      return fail(error && refused(error) ? NO_RIGHTS : NOT_ADDED);
    }
    const signed = await bucket.createSignedUrl(path, 3600);
    return { ok: true as const, id: data[0].id, url: signed.data?.signedUrl ?? "" };
  } catch (error) {
    console.error("Upload failed:", (error as Error).message);
    return fail(NOT_ADDED);
  }
}

export async function addYoutube(postId: string, address: string) {
  try {
    const db = await signedIn();
    if (!db) return fail(NO_SESSION);
    const video = typeof address === "string" ? youtubeId(address) : null;
    if (!video) return fail("Đây không phải địa chỉ một video YouTube.");
    const post = await ownPost(db, postId);
    if (!post) return fail(NO_POST);
    const { data, error } = await db.from("media").insert({ post_id: post.id, kind: "youtube", youtube_id: video, visibility: "private" }).select("id");
    if (error || !data.length) return fail(error && refused(error) ? NO_RIGHTS : NOT_ADDED);
    return { ok: true as const, id: data[0].id, youtubeId: video };
  } catch (error) {
    console.error("Adding a video failed:", (error as Error).message);
    return fail(NOT_ADDED);
  }
}
