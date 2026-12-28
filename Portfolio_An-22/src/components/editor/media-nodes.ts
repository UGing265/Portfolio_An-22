import { mergeAttributes, Node } from "@tiptap/react";

export type Preview = ({ url: string } | { youtubeId: string }) & { caption?: string | null };
/** What the editor shows for each media row. The short signed links are never saved. */
export type Previews = Record<string, Preview>;

/** A picture or video in the body: only the id of its media row. */
function mediaNode(name: "image" | "youtube", previews: Previews) {
  return Node.create({
    name,
    group: "block",
    atom: true,
    draggable: true,
    addAttributes: () => ({
      mediaId: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("data-media-id"),
        renderHTML: ({ mediaId }) => ({ "data-media-id": mediaId }),
      },
    }),
    // Only our own marker comes back in from the clipboard, so a pasted <img> is dropped.
    parseHTML: () => [{ tag: `div[data-media="${name}"][data-media-id]` }],
    renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-media": name })],
    addNodeView:
      () =>
      ({ node }) => {
        const dom = document.createElement("figure");
        const preview = previews[node.attrs.mediaId];
        if (preview && "url" in preview && preview.url) {
          const image = dom.appendChild(document.createElement("img"));
          image.src = preview.url;
          image.alt = "Ảnh trong bài";
        } else {
          const box = dom.appendChild(document.createElement("p"));
          box.className = "media-box";
          box.textContent = preview && "youtubeId" in preview ? `▶ Video YouTube ${preview.youtubeId}` : "Không xem trước được tệp này.";
        }
        return { dom };
      },
  });
}

export const mediaNodes = (previews: Previews) => [mediaNode("image", previews), mediaNode("youtube", previews)];
