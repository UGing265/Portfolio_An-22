import { Fragment, type ReactNode } from "react";
import type { MediaItem } from "@/lib/media";
import { safeHref, type Mark, type PostNode } from "@/lib/post-content";
import type { Heading as Anchor } from "@/lib/post-outline";
import { MediaView } from "./media-view";

// The content comes from the database, so nothing about its shape is trusted.
type Loose = { type?: unknown; text?: unknown; marks?: unknown; attrs?: Record<string, unknown>; content?: unknown };

const MAX_DEPTH = 50;
const linkClass = "text-sky underline underline-offset-4";

const list = (value: unknown) => (Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : []);

const plainText = (node: Loose, depth: number): string =>
  typeof node.text === "string" ? node.text : depth > MAX_DEPTH ? "" : list(node.content).map((child) => plainText(child, depth + 1)).join("");

function marked(text: string, marks: unknown): ReactNode {
  return (list(marks) as { type?: Mark["type"]; attrs?: { href?: unknown } }[]).reduce<ReactNode>((inner, mark) => {
    switch (mark.type) {
      case "bold":
        return <strong>{inner}</strong>;
      case "italic":
        return <em>{inner}</em>;
      case "strike":
        return <s>{inner}</s>;
      case "code":
        return <code className="rounded bg-fuselage/10 px-1 font-mono text-[0.9em]">{inner}</code>;
      case "link": {
        const link = safeHref(mark.attrs?.href);
        if (!link) return inner;
        return (
          <a href={link.href} rel={link.external ? "noopener noreferrer" : undefined} className={linkClass}>
            {inner}
          </a>
        );
      }
      default:
        return inner;
    }
  }, text);
}

export function PostBody({ content, media, anchors }: { content: unknown; media: MediaItem[]; anchors?: Map<object, Anchor> }) {
  const byId = new Map(media.map((item) => [item.id, item]));

  function render(node: Loose, key: number, depth: number): ReactNode {
    if (depth > MAX_DEPTH) return null;
    const type = node.type as PostNode["type"];
    const children = list(node.content).map((child, index) => render(child, index, depth + 1));
    switch (type) {
      case "text":
        return typeof node.text === "string" ? <Fragment key={key}>{marked(node.text, node.marks)}</Fragment> : null;
      case "paragraph":
        return <p key={key}>{children}</p>;
      case "heading": {
        const Heading = node.attrs?.level === 3 ? "h3" : "h2";
        const size = Heading === "h2" ? "text-4xl" : "text-3xl";
        return (
          <Heading key={key} id={anchors?.get(node)?.id} className={`pt-4 font-display font-bold leading-[1.15] ${size}`}>
            {children}
          </Heading>
        );
      }
      case "bulletList":
        return (
          <ul key={key} className="list-disc space-y-2 pl-6 marker:text-sky">
            {children}
          </ul>
        );
      case "orderedList": {
        const start = node.attrs?.start;
        return (
          <ol key={key} start={typeof start === "number" ? start : undefined} className="list-decimal space-y-2 pl-6 marker:text-sky">
            {children}
          </ol>
        );
      }
      case "listItem":
        return (
          <li key={key} className="space-y-2">
            {children}
          </li>
        );
      case "blockquote":
        return (
          <blockquote key={key} className="space-y-4 border-l-4 border-sky pl-4 text-sky">
            {children}
          </blockquote>
        );
      case "codeBlock":
        return (
          // Focusable, so a keyboard can scroll a long line.
          <pre key={key} tabIndex={0} className="overflow-x-auto rounded border border-fuselage/20 bg-fuselage/5 p-4 font-mono text-sm">
            <code>{plainText(node, depth)}</code>
          </pre>
        );
      case "horizontalRule":
        return <hr key={key} className="border-fuselage/25" />;
      case "hardBreak":
        return <br key={key} />;
      case "image":
      case "youtube": {
        const item = byId.get(node.attrs?.mediaId as string);
        return item?.kind === type ? <MediaView key={key} item={item} /> : null;
      }
      default:
        return <Fragment key={key}>{children}</Fragment>;
    }
  }

  const doc = content && typeof content === "object" ? (content as Loose) : {};
  return <div className="space-y-6 break-words text-lg leading-[1.8] md:text-[1.1875rem]">{list(doc.content).map((node, index) => render(node, index, 1))}</div>;
}
