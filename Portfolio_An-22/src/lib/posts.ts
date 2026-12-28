import "server-only";
import { cache } from "react";
import { read, type Guest } from "./read";

// Row level security decides what a guest sees: no status or visibility filters here.

const SUMMARY = "id, topic_id, slug, title, excerpt, kind, published_at";

export const kindLabel = { article: "Bài viết", diary: "Nhật ký" };

const topics = async (db: Guest) => (await db.from("topics").select("id, slug, name").order("name").throwOnError()).data;

/** Posts, newest first, without their content. Null for a topic that does not exist. */
export function getPostList(topic?: string) {
  return read(async (db) => {
    const all = await topics(db);
    const current = all.find((item) => item.slug === topic);
    if (topic !== undefined && !current) return null;
    let query = db.from("posts").select(SUMMARY).order("published_at", { ascending: false });
    if (current) query = query.eq("topic_id", current.id);
    // shortcut: the API returns at most 1000 rows; page the list before it gets there.
    const { data } = await query.throwOnError();
    const byId = new Map(all.map((item) => [item.id, item]));
    return { topics: all, posts: data.map((post) => ({ ...post, topic: byId.get(post.topic_id) })) };
  });
}

/** One post, or null when a guest may not see it, hidden and missing alike. Shared by metadata and page. */
export const getPost = cache((slug: string) =>
  read(async (db) => {
    const [{ data }, all] = await Promise.all([
      db.from("posts").select(`${SUMMARY}, content`).eq("slug", slug).maybeSingle().throwOnError(),
      topics(db),
    ]);
    return data && { ...data, topic: all.find((item) => item.id === data.topic_id) };
  }),
);
