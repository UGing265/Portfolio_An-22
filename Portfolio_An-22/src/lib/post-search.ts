import { kindLabel } from "./post-content";

export type Kind = keyof typeof kindLabel;
export type Filters = { q?: string; topic?: string; kind?: Kind; tag?: string };
type Params = Record<string, string | string[] | undefined>;

/** Lower case without Vietnamese marks, so that "du lich" finds "Du lịch". */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d");

/**
 * An empty value is no filter (a GET form sends them). A repeated one, or a kind that does not exist, is no page:
 * null. Whether the topic exists is for the database to say.
 */
export function readFilters(params: Params): Filters | null {
  const filters: Record<string, string> = {};
  for (const name of ["q", "topic", "kind", "tag"]) {
    const value = params[name];
    if (Array.isArray(value)) return null;
    const trimmed = value?.trim().slice(0, 100);
    if (trimmed) filters[name] = trimmed;
  }
  if (filters.kind && !Object.hasOwn(kindLabel, filters.kind)) return null;
  return filters;
}

export function blogHref(filters: Filters) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value) as [string, string][]).toString();
  return query ? `/blog?${query}` : "/blog";
}

type Searchable = { title: string; excerpt: string | null; kind: string; tags: string[] | null };

/** The topic is already applied by the query; this does the rest and keeps the order. */
export function filterPosts<T extends Searchable>(posts: T[], { q, kind, tag }: Filters) {
  const words = q ? fold(q).split(/\s+/).filter(Boolean) : [];
  return posts.filter((post) => {
    if (kind && post.kind !== kind) return false;
    if (tag && !post.tags?.some((own) => fold(own) === fold(tag))) return false;
    const text = fold([post.title, post.excerpt ?? "", ...(post.tags ?? [])].join(" "));
    return words.every((word) => text.includes(word));
  });
}

type Related = { id: string; topic_id: string; tags: string[] | null };

/** Up to three others with the same topic or a shared tag, in the list's order (newest first). */
export function relatedPosts<T extends Related>(post: Related, all: T[]) {
  const tags = new Set((post.tags ?? []).map(fold));
  return all.filter((other) => other.id !== post.id && (other.topic_id === post.topic_id || other.tags?.some((tag) => tags.has(fold(tag))))).slice(0, 3);
}
