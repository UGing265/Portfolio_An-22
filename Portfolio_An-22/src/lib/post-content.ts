// The format of posts.content (Tiptap JSON). The reader renders it and the editor writes it.

const PLAIN_MARKS = ["bold", "italic", "underline", "strike", "code", "highlight", "subscript", "superscript"] as const;
export type Mark = { type: (typeof PLAIN_MARKS)[number] } | { type: "link"; attrs: { href: string } };
/** Left is the default and is never stored. */
export type Align = "center" | "right";

type Block = "paragraph" | "bulletList" | "listItem" | "blockquote" | "codeBlock";

export type PostNode =
  | { type: "text"; text: string; marks?: Mark[] }
  | { type: Exclude<Block, "paragraph">; content?: PostNode[] }
  | { type: "paragraph"; attrs?: { textAlign: Align }; content?: PostNode[] }
  | { type: "orderedList"; attrs?: { start?: number }; content?: PostNode[] }
  | { type: "heading"; attrs: { level: 2 | 3 | 4; textAlign?: Align }; content?: PostNode[] }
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

export const MAX_CONTENT_LENGTH = 200_000;
const MAX_DEPTH = 30;

const BLOCKS = ["paragraph", "heading", "bulletList", "orderedList", "blockquote", "codeBlock", "horizontalRule", "image", "youtube"];
const INLINE = ["text", "hardBreak"];
/** What each node may hold. A node that is not here holds nothing. */
const CHILDREN: Record<string, string[]> = {
  doc: BLOCKS,
  paragraph: INLINE,
  heading: INLINE,
  codeBlock: ["text"],
  blockquote: BLOCKS,
  bulletList: ["listItem"],
  orderedList: ["listItem"],
  listItem: BLOCKS,
};

type Loose = { type?: unknown; text?: unknown; marks?: unknown; attrs?: Record<string, unknown>; content?: unknown };

/** The body as it may be stored: only the nodes, marks and attributes above. Null if it holds anything else. */
export function parseDoc(json: string): { doc: PostDoc; mediaIds: Set<string>; videoIds: Set<string> } | null {
  const mediaIds = new Set<string>();
  const videoIds = new Set<string>();

  function mark(value: Loose): Mark {
    const type = value.type as Mark["type"];
    if (type === "link") {
      const link = safeHref(value.attrs?.href);
      if (!link) throw new Error("link");
      return { type, attrs: { href: link.href } };
    }
    if (!(PLAIN_MARKS as readonly string[]).includes(type)) throw new Error("mark");
    return { type } as Mark;
  }

  function node(value: Loose, allowed: string[], depth: number): PostNode {
    const type = value.type as string;
    if (!allowed.includes(type) || depth > MAX_DEPTH) throw new Error("node");
    if (type === "text") {
      if (typeof value.text !== "string" || !value.text) throw new Error("text");
      const marks = ((value.marks as Loose[] | undefined) ?? []).map(mark);
      return { type, text: value.text, ...(marks.length && { marks }) };
    }
    if (type === "horizontalRule" || type === "hardBreak") return { type };
    if (type === "image" || type === "youtube") {
      const mediaId = value.attrs?.mediaId;
      if (typeof mediaId !== "string" || !/^[0-9a-f-]{36}$/.test(mediaId)) throw new Error("media");
      mediaIds.add(mediaId);
      if (type === "youtube") videoIds.add(mediaId);
      return { type, attrs: { mediaId } };
    }
    const content = ((value.content as Loose[] | undefined) ?? []).map((child) => node(child, CHILDREN[type], depth + 1));
    const out: Record<string, unknown> = { type, ...(content.length && { content }) };
    if (type === "heading") {
      const level = value.attrs?.level;
      if (level !== 2 && level !== 3 && level !== 4) throw new Error("heading");
      out.attrs = { level };
    }
    if (type === "heading" || type === "paragraph") {
      const textAlign = value.attrs?.textAlign ?? "left";
      if (textAlign === "center" || textAlign === "right") out.attrs = { ...(out.attrs as object), textAlign };
      else if (textAlign !== "left") throw new Error("align");
    }
    const start = value.attrs?.start;
    if (type === "orderedList" && Number.isInteger(start) && start !== 1) out.attrs = { start };
    return out as PostNode;
  }

  if (json.length > MAX_CONTENT_LENGTH) return null;
  try {
    const value = JSON.parse(json) as Loose;
    if (value.type !== "doc") return null;
    const content = ((value.content as Loose[] | undefined) ?? []).map((child) => node(child, BLOCKS, 1));
    return { doc: { type: "doc", content }, mediaIds, videoIds };
  } catch {
    return null;
  }
}

export const kindLabel = { article: "Bài viết", diary: "Nhật ký", video: "Video" };
