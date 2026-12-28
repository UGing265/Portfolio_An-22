import "server-only";
import { randomUUID } from "node:crypto";
import type { Owner } from "./session";

// Keeps a post's media no more public than the post. An image that stops being public gets a new file path,
// so that links signed earlier stop working.

export async function postMedia(db: Owner, postId: string) {
  const { data } = await db.from("media").select("id, kind, storage_path, visibility, is_cover, caption").eq("post_id", postId).throwOnError();
  return data;
}

type Row = Awaited<ReturnType<typeof postMedia>>[number];

/** Takes the mark off every picture but `coverId`. */
export async function clearCovers(db: Owner, rows: Row[], coverId: string | null) {
  for (const row of rows.filter((item) => item.is_cover && item.id !== coverId)) {
    const { data, error } = await db.from("media").update({ is_cover: false }).eq("id", row.id).select("id");
    if (error || data.length !== 1) return false;
    row.is_cover = false;
  }
  return true;
}

/** Marks the cover and stores its description. The old mark goes first: a post has at most one. */
export async function setCover(db: Owner, rows: Row[], coverId: string | null, description: string) {
  if (!(await clearCovers(db, rows, coverId))) return false;
  const cover = rows.find((item) => item.id === coverId);
  if (!cover || (cover.is_cover && cover.caption === (description || null))) return true;
  const { data, error } = await db.from("media").update({ is_cover: true, caption: description || null }).eq("id", cover.id).select("id");
  return !error && data.length === 1;
}

async function setVisibility(db: Owner, id: string, visibility: "private" | "public") {
  const { data, error } = await db.from("media").update({ visibility }).eq("id", id).select("id");
  return !error && data.length === 1;
}

/**
 * Gives the file a new path and marks the row private. Copy, point the row at the copy, then remove the old file:
 * wherever this stops, the row names a file that exists.
 */
async function relocate(db: Owner, row: Row & { storage_path: string }) {
  const bucket = db.storage.from("media");
  const to = `${randomUUID()}.${row.storage_path.split(".").pop()}`;
  if ((await bucket.copy(row.storage_path, to)).error) return false;
  const point = async (path: string) => {
    const { data, error } = await db.from("media").update({ storage_path: path, visibility: "private" }).eq("id", row.id).select("id");
    return !error && data.length === 1;
  };
  if (await point(to)) {
    const removed = await bucket.remove([row.storage_path]);
    if (!removed.error && removed.data.length) return true;
    // The old path still answers: go back to it, so that the next save tries again.
    if (!(await point(row.storage_path))) {
      console.error(`Media ${row.id}: the old file ${row.storage_path} could not be removed.`);
      return false;
    }
  }
  if ((await bucket.remove([to])).error) console.error(`Media ${row.id}: the unused copy ${to} could not be removed.`);
  return false;
}

const isFile = (row: Row): row is Row & { storage_path: string } => row.storage_path !== null;

/**
 * Before a post is written as public: what its new body does not use goes private.
 * `exposed`: such a row is still marked public. `unmoved`: its old links still work.
 */
export async function hideUnused(db: Owner, rows: Row[], used: Set<string>) {
  let exposed = false;
  let unmoved = false;
  for (const row of rows.filter((item) => item.visibility === "public" && !used.has(item.id))) {
    if (isFile(row) && (await relocate(db, row))) continue;
    unmoved ||= isFile(row);
    exposed = !(await setVisibility(db, row.id, "private")) || exposed;
  }
  return { exposed, unmoved };
}

/** After a post is written as public. */
export async function show(db: Owner, rows: Row[], used: Set<string>) {
  let ok = true;
  for (const row of rows.filter((item) => item.visibility !== "public" && used.has(item.id))) ok = (await setVisibility(db, row.id, "public")) && ok;
  return ok;
}

/**
 * After a post is written as private or draft, which already hides all of it from guests. A row still marked public
 * means its file has not been moved yet, so a failed move keeps (or gets) that mark and the next save tries again.
 */
export async function withdraw(db: Owner, rows: Row[], wasPublic: boolean) {
  let ok = true;
  for (const row of rows.filter((item) => wasPublic || item.visibility === "public")) {
    if (!isFile(row)) {
      if (row.visibility === "public") ok = (await setVisibility(db, row.id, "private")) && ok;
    } else if (!(await relocate(db, row))) {
      await setVisibility(db, row.id, "public");
      ok = false;
    }
  }
  return ok;
}
