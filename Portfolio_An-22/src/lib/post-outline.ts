import { fold } from "./post-search";

// The content comes from the database, so nothing about its shape is trusted.
type Loose = { type?: unknown; text?: unknown; attrs?: Record<string, unknown>; content?: unknown };

const MAX_DEPTH = 50;
const children = (node: Loose) => (Array.isArray(node.content) ? (node.content.filter((item) => item && typeof item === "object") as Loose[]) : []);
const textOf = (node: Loose, depth: number): string =>
  typeof node.text === "string" ? node.text : node.type === "hardBreak" ? " " : depth > MAX_DEPTH ? "" : children(node).map((child) => textOf(child, depth + 1)).join("");

export type Heading = { id: string; text: string; level: 2 | 3 };

/** The headings, keyed by their node, with unique ids from their words; and the first video of the body. */
export function postOutline(content: unknown) {
  const headings = new Map<object, Heading>();
  const used = new Set<string>();
  let firstVideo: string | undefined;

  function walk(node: Loose, depth: number) {
    if (depth > MAX_DEPTH) return;
    if (node.type === "youtube" && typeof node.attrs?.mediaId === "string") firstVideo ??= node.attrs.mediaId;
    // The contents list keeps to levels 2 and 3.
    if (node.type === "heading" && node.attrs?.level !== 4) {
      const text = textOf(node, depth).trim();
      if (text) {
        // The prefix keeps a heading from taking an id the page already uses.
        const base = `muc-${fold(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "muc"}`;
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
        headings.set(node, { id, text, level: node.attrs?.level === 3 ? 3 : 2 });
      }
    }
    children(node).forEach((child) => walk(child, depth + 1));
  }

  if (content && typeof content === "object") walk(content as Loose, 0);
  return { headings, firstVideo };
}
