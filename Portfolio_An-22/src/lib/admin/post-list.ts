import { kindLabel } from "../post-content";
import { filterPosts, fold, type Kind } from "../post-search";
import { stateLabel, stateOf, type PostState } from "./post-state";

// The admin list's search, filters and order, all kept in the address.

export const sortLabel = { updated: "Sửa gần nhất", published: "Đăng gần nhất", title: "Tiêu đề A đến Z" };
export type Sort = keyof typeof sortLabel;
export type ListParams = { q?: string; kind?: Kind; state?: PostState; topic?: string; sort?: Sort };

/** A value that is empty or does not exist is no filter. */
export function readListParams(params: Record<string, string | string[] | undefined>): ListParams {
  const one = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value.trim().slice(0, 100) : "";
  };
  const known = <T extends string>(value: string, options: object) => (Object.hasOwn(options, value) ? (value as T) : undefined);
  return {
    q: one("q") || undefined,
    kind: known<Kind>(one("kind"), kindLabel),
    state: known<PostState>(one("state"), stateLabel),
    topic: one("topic") || undefined,
    sort: known<Sort>(one("sort"), sortLabel),
  };
}

export function listHref(params: ListParams) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value) as [string, string][]).toString();
  return query ? `/admin?${query}` : "/admin";
}

type Listed = {
  title: string;
  excerpt: string | null;
  kind: string;
  tags: string[] | null;
  status: string;
  visibility: string;
  topic_id: string;
  updated_at: string;
  published_at: string | null;
};

export function arrange<T extends Listed>(posts: T[], { q, kind, state, topic, sort = "updated" }: ListParams) {
  const found = filterPosts(posts, { q, kind }).filter((post) => (!state || stateOf(post) === state) && (!topic || post.topic_id === topic));
  const by: Record<Sort, (a: T, b: T) => number> = {
    updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
    // Never published goes last.
    published: (a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""),
    title: (a, b) => fold(a.title).localeCompare(fold(b.title)),
  };
  return found.sort(by[sort]);
}
