// The three states the owner sees, and the two columns behind them.

export type PostState = "draft" | "private" | "public";

export const stateLabel: Record<PostState, string> = { draft: "Nháp", private: "Riêng tư", public: "Công khai" };

export const stateOf = (post: { status: string; visibility: string }): PostState =>
  post.status !== "published" ? "draft" : post.visibility === "public" ? "public" : "private";

export const columnsOf = (state: PostState) => ({
  status: state === "draft" ? ("draft" as const) : ("published" as const),
  visibility: state === "public" ? ("public" as const) : ("private" as const),
});

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const MAX = { title: 200, slug: 80, excerpt: 500 };

/** A slug from a Vietnamese title: accents dropped, đ becomes d. */
export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX.slug)
    .replace(/^-+|-+$/g, "");

/** The 11-character id of a YouTube address in its usual forms, or null. */
export function youtubeId(address: string) {
  try {
    const url = new URL(/^https?:\/\//i.test(address.trim()) ? address.trim() : `https://${address.trim()}`);
    const host = url.hostname.replace(/^(www|m|music)\./, "");
    const [first, second] = url.pathname.slice(1).split("/");
    let id: string | null | undefined;
    if (host === "youtu.be") id = first;
    else if (host === "youtube.com" || host === "youtube-nocookie.com") id = first === "watch" ? url.searchParams.get("v") : ["shorts", "embed", "live"].includes(first) ? second : null;
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
