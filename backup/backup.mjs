// Copies topics, posts, media rows and the picture files they name into data/ next to this script.
// Usage: node backup.mjs [--allow-empty]
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { connect, Fail, filePath, MARKER, run } from "./api.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const data = join(here, "data");
const next = join(here, "data.tmp");
const old = join(here, "data.old");

async function postsBefore() {
  const file = join(data, "posts.json");
  return existsSync(file) ? JSON.parse(await readFile(file, "utf8")).length : 0;
}

await run(async () => {
  // A run killed between the two renames leaves the last good copy under data.old.
  if (!existsSync(data) && existsSync(old)) await rename(old, data);
  await rm(next, { recursive: true, force: true });
  await rm(old, { recursive: true, force: true });

  const api = await connect();
  const topics = await api.all("topics");
  const posts = await api.all("posts");
  const media = await api.all("media");
  // A post hidden between the two reads would be kept, and later restored, as public.
  if (JSON.stringify(await api.all("posts")) !== JSON.stringify(posts)) throw new Fail("Dữ liệu đổi trong lúc đang đọc. Chạy lại.");

  if (topics.some((topic) => topic.slug.startsWith(MARKER)))
    throw new Fail("Dự án này đang khôi phục dở. Chạy restore.mjs cho xong rồi mới sao lưu.");
  const topicIds = new Set(topics.map((topic) => topic.id));
  const postIds = new Set(posts.map((post) => post.id));
  if (posts.some((post) => !topicIds.has(post.topic_id)) || media.some((row) => row.post_id && !postIds.has(row.post_id)))
    throw new Fail("Dữ liệu đổi trong lúc đang đọc. Chạy lại.");
  if (!posts.length && !process.argv.includes("--allow-empty") && (await postsBefore()))
    throw new Fail("Lần trước có bài, lần này không còn bài nào. Nếu đúng là đã xóa hết, chạy lại với --allow-empty.");

  await mkdir(join(next, "files"), { recursive: true });
  for (const [name, rows] of Object.entries({ topics, posts, media }))
    await writeFile(join(next, `${name}.json`), `${JSON.stringify(rows, null, 2)}\n`);

  const paths = media.flatMap((row) => (row.storage_path ? filePath(row.storage_path) : []));
  for (const path of paths) {
    const target = join(next, "files", path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, await api.download(path));
  }

  if (existsSync(data)) await rename(data, old);
  await rename(next, data);
  await rm(old, { recursive: true, force: true });
  console.log(`Đã sao lưu: ${topics.length} chủ đề, ${posts.length} bài, ${media.length} dòng media, ${paths.length} ảnh.`);
});
await rm(next, { recursive: true, force: true });
