import "server-only";
import { cache } from "react";
import { read, UNAVAILABLE, type Guest } from "./read";

const HOUR = 60 * 60;

export type MediaItem = { id: string; postId: string | null; caption: string | null; isCover: boolean } & (
  | { kind: "image"; url: string }
  | { kind: "youtube"; youtubeId: string }
);

const COLUMNS = "id, post_id, kind, storage_path, youtube_id, caption, is_cover";

type Row = { id: string; post_id: string | null; kind: string; storage_path: string | null; youtube_id: string | null; caption: string | null; is_cover: boolean };

/** Signs all the pictures in one request. One that cannot be signed is left out. */
async function withLinks(db: Guest, rows: Row[]) {
  const paths = rows.flatMap((row) => row.storage_path ?? []);
  const signed = paths.length ? await db.storage.from("media").createSignedUrls(paths, HOUR) : null;
  if (signed?.error) console.error("Signing pictures failed:", signed.error.message);
  const links = new Map(signed?.data?.map(({ path, signedUrl }) => [path, signedUrl]));
  const items = rows.flatMap((row): MediaItem[] => {
    const base = { id: row.id, postId: row.post_id, caption: row.caption, isCover: row.is_cover === true };
    if (row.kind === "youtube") return row.youtube_id ? [{ ...base, kind: "youtube", youtubeId: row.youtube_id }] : [];
    const url = row.storage_path ? links.get(row.storage_path) : null;
    return url ? [{ ...base, kind: "image", url }] : [];
  });
  return { items, signingFailed: Boolean(signed?.error) };
}

/** The media of one post that a guest may read. */
export function getPostMedia(postId: string) {
  return read(async (db) => {
    const { data } = await db.from("media").select(COLUMNS).eq("post_id", postId).throwOnError();
    return (await withLinks(db, data)).items;
  });
}

/** All public media, newest first, with the post each belongs to. */
export const getGallery = cache(() =>
  read(async (db) => {
    // shortcut: the API returns at most 1000 rows; page the gallery before it gets there.
    const { data } = await db.from("media").select(COLUMNS).order("created_at", { ascending: false }).throwOnError();
    const { items, signingFailed } = await withLinks(db, data);
    // "Nothing here" would be a lie when there are pictures that could not be signed.
    if (signingFailed && !items.length) throw new Error("no media could be shown");
    const ids = [...new Set(items.flatMap((item) => item.postId ?? []))];
    const posts = ids.length ? (await db.from("posts").select("id, slug, title").in("id", ids).throwOnError()).data : [];
    const byId = new Map(posts.map((post) => [post.id, post]));
    return items.map((item) => ({ ...item, post: item.postId ? byId.get(item.postId) : undefined }));
  }),
);

export type Cover = { url: string; alt: string };

/** The cover of each post, else its first picture, signed in one request. A post without any, or a failure, has no entry. */
export async function getCovers(postIds: string[]): Promise<Map<string, Cover>> {
  if (!postIds.length) return new Map();
  const items = await read(async (db) => {
    const { data } = await db.from("media").select(COLUMNS).eq("kind", "image").in("post_id", postIds).order("created_at").throwOnError();
    const chosen = new Map<string | null, Row>();
    for (const row of data) if (row.is_cover || !chosen.has(row.post_id)) chosen.set(row.post_id, row);
    return (await withLinks(db, [...chosen.values()])).items;
  });
  if (items === UNAVAILABLE) return new Map();
  return new Map(items.flatMap((item) => (item.kind === "image" && item.postId ? [[item.postId, { url: item.url, alt: item.caption ?? "" }]] : [])));
}
