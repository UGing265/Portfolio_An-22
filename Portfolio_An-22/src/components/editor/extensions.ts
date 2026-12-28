import { Highlight } from "@tiptap/extension-highlight";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";
import { safeHref } from "@/lib/post-content";
import { mediaNodes, type Previews } from "./media-nodes";

/** Only what lib/post-content.ts allows. */
export const editorExtensions = (previews: Previews) => [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    link: { openOnClick: false, isAllowedUri: (url) => safeHref(url) !== null },
  }),
  Highlight,
  Subscript,
  Superscript,
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
  ...mediaNodes(previews),
];
