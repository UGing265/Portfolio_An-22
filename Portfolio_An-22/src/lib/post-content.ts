// The format of posts.content (Tiptap JSON). The reader renders it and the editor writes it.

export type Mark = { type: "bold" | "italic" | "strike" | "code" } | { type: "link"; attrs: { href: string } };

type Block = "paragraph" | "bulletList" | "listItem" | "blockquote" | "codeBlock";

export type PostNode =
  | { type: "text"; text: string; marks?: Mark[] }
  | { type: Block; content?: PostNode[] }
  | { type: "orderedList"; attrs?: { start?: number }; content?: PostNode[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: PostNode[] }
  | { type: "horizontalRule" | "hardBreak" }
  // Only the id of a media row, never an address.
  | { type: "image" | "youtube"; attrs: { mediaId: string } };

export type PostDoc = { type: "doc"; content?: PostNode[] };

const SITE = "https://site.invalid";

/** The address a link may point to: http, https, mailto or a path on this site. Null for anything else. */
export function safeHref(href: unknown): { href: string; external: boolean } | null {
  if (typeof href !== "string") return null;
  try {
    // Parsed as the browser would, so "/\t/elsewhere" cannot pass as a path.
    if (href.startsWith("/")) return new URL(href, SITE).origin === SITE ? { href, external: false } : null;
    const url = new URL(href);
    if (url.protocol === "mailto:") return { href: url.href, external: false };
    return url.protocol === "http:" || url.protocol === "https:" ? { href: url.href, external: true } : null;
  } catch {
    return null;
  }
}
