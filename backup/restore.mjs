// Puts data/ into an empty project that has the migration, signed in as one of its admins.
// Usage: node restore.mjs. Stopped half way, run it again with the same data/.
// Nothing is ever updated: each row is inserted once, with the dates, state and visibility it had.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { connect, Fail, filePath, MARKER, run } from "./api.mjs";

const data = join(dirname(fileURLToPath(import.meta.url)), "data");
const TYPES = { ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };
const BATCH = 100;

async function table(name) {
  try {
    const rows = JSON.parse(await readFile(join(data, `${name}.json`), "utf8"));
    if (Array.isArray(rows)) return rows;
  } catch {}
  throw new Fail(`Không đọc được data/${name}.json.`);
}

/** Everything is checked before the first write. */
async function load() {
  const [topics, posts, media] = [await table("topics"), await table("posts"), await table("media")];
  for (const { storage_path: path } of media) {
    if (!path) continue;
    if (!TYPES[extname(path).toLowerCase()] || !existsSync(join(data, "files", filePath(path))))
      throw new Fail(`Bản sao lưu thiếu ảnh hoặc ảnh sai loại: ${path}`);
  }
  return { topics, posts, media };
}

const chunks = (rows) => Array.from({ length: Math.ceil(rows.length / BATCH) }, (_, i) => rows.slice(i * BATCH, (i + 1) * BATCH));

await run(async () => {
  const backup = await load();
  const api = await connect();
  const marker = MARKER + createHash("sha256").update(JSON.stringify(backup)).digest("hex").slice(0, 12);

  const have = { topics: await api.all("topics"), posts: await api.all("posts", "id"), media: await api.all("media", "id") };
  const postIds = new Set(backup.posts.map((post) => post.id));
  const resuming = have.topics.some((topic) => topic.slug === marker);
  const holds = (rows, present) => rows.every((row) => present.some((item) => item.id === row.id));
  // The reply to the very last request can be lost: say that nothing is left to do.
  if (have.posts.length && !resuming && holds(backup.posts, have.posts) && holds(backup.media, have.media))
    throw new Fail("Dự án đích đã có bài, đủ mọi bài và media của bản sao lưu: không còn gì để khôi phục. Không ghi gì.");
  if (have.posts.length && !(resuming && have.posts.every((post) => postIds.has(post.id))))
    throw new Fail("Dự án đích đã có bài. Chỉ khôi phục vào dự án trống, hoặc chạy tiếp lần khôi phục dở bằng đúng bản sao lưu đó.");

  if (!resuming) await api.insert("topics", [{ slug: marker, name: "Đang khôi phục" }]);

  // The migration made some topics with its own ids. They hold no posts yet: swap them, matched by slug.
  for (const topic of backup.topics) {
    const same = have.topics.find((item) => item.slug === topic.slug);
    if (same?.id === topic.id) continue;
    if (same) await api.remove("topics", same.id);
    await api.insert("topics", [topic]);
  }

  const missing = (rows, present) => {
    const ids = new Set(present.map((row) => row.id));
    return rows.filter((row) => !ids.has(row.id));
  };
  const posts = missing(backup.posts, have.posts);
  for (const batch of chunks(posts)) await api.insert("posts", batch);

  // Files first, then their rows: a file no row names is readable by admins only, and no row is left without its file.
  const media = missing(backup.media, have.media);
  for (const batch of chunks(media)) {
    for (const { storage_path: path } of batch) {
      if (path) await api.upload(path, await readFile(join(data, "files", path)), TYPES[extname(path).toLowerCase()]);
    }
    await api.insert("media", batch);
  }

  for (const topic of await api.all("topics")) if (topic.slug.startsWith(MARKER)) await api.remove("topics", topic.id);
  console.log(`Đã khôi phục xong: ${backup.topics.length} chủ đề, ${backup.posts.length} bài, ${backup.media.length} dòng media.`);
});
