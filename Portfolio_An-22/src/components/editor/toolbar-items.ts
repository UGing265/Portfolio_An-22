import type { Editor } from "@tiptap/react";

export const ICONS = {
  undo: "M9 7H5V3M5 7c2-2 4.500-3 7-3a8 8 0 1 1-7 12",
  redo: "M15 7h4V3M19 7c-2-2-4.500-3-7-3a8 8 0 1 0 7 12",
  paragraph: "M13 5v14M17 5v14M19 5h-9a4 4 0 0 0 0 8h3",
  h2: "M4 6v12M12 6v12M4 12h8M15 10c.500-2 5-2.500 5 .500 0 2-3 4-5 7.500h5",
  h3: "M4 6v12M12 6v12M4 12h8M15 9h5l-3 4c4-.500 4 5 .500 5-1 0-2-.300-2.500-1",
  h4: "M4 6v12M12 6v12M4 12h8M19 18V9l-4 6h6",
  bold: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z",
  italic: "M11 5h6M7 19h6M14 5l-4 14",
  underline: "M7 4v7a5 5 0 0 0 10 0V4M6 20h12",
  strike: "M5 12h14M16 7c-1-1.5-2.5-2-4-2-2.5 0-4 1.3-4 3 0 1 .5 1.8 1.5 2.3M8 17c1 1.500 2.500 2 4 2 2.500 0 4-1.300 4-3 0-.700-.200-1.300-.600-1.800",
  highlight: "M9 14l-2 3v2h3l2-2M9 14l7-9 4 3-7 9zM4 22h16",
  code: "M9 7l-5 5 5 5M15 7l5 5-5 5",
  superscript: "M4 8l9 11M13 8L4 19M16 5c.500-1.500 4-1.500 4 0s-2 2.500-4 5h4",
  subscript: "M4 5l9 11M13 5L4 16M16 15c.500-1.500 4-1.500 4 0s-2 2.500-4 5h4",
  left: "M4 6h16M4 10h10M4 14h16M4 18h10",
  center: "M4 6h16M7 10h10M4 14h16M7 18h10",
  right: "M4 6h16M10 10h10M4 14h16M10 18h10",
  bulletList: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  orderedList: "M10 6h10M10 12h10M10 18h10M4 5l1.500-1v5M3.500 15.500c.500-1.500 3-1 2.500.500L3.500 19H6.500",
  quote: "M5 5v14M10 8h10M10 12h10M10 16h6",
  codeBlock: "M4 4h16v16H4zM10 9l-3 3 3 3M14 9l3 3-3 3",
  rule: "M4 12h16",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  unlink: "M14 7l1-1a4 4 0 0 1 4 6l-1 1M10 17l-1 1a4 4 0 0 1-4-6l1-1M4 4l16 16",
  image: "M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15 9h.01",
  youtube: "M3 6h18v12H3zM10 9l5 3-5 3z",
  clear: "M6 5h13M12 5l-3 14M5 5l14 14",
};

export type Tool = {
  icon: keyof typeof ICONS;
  label: string;
  /** As Tiptap binds it, for the tooltip and assistive tech. */
  keys?: string;
  run: () => void;
  pressed?: (editor: Editor) => boolean;
  off?: (editor: Editor) => boolean;
};

export type Actions = { onLink: () => void; onImage: () => void; onYoutube: () => void };

export function toolGroups(editor: Editor, { onLink, onImage, onYoutube }: Actions): [string, Tool[]][] {
  const chain = () => editor.chain().focus();
  const mark = (icon: "bold" | "italic" | "underline" | "strike" | "highlight" | "code" | "superscript" | "subscript", label: string, keys: string): Tool => ({
    icon,
    label,
    keys,
    run: () => chain().toggleMark(icon).run(),
    pressed: (e) => e.isActive(icon),
  });
  const heading = (level: 2 | 3 | 4): Tool => ({
    icon: `h${level}`,
    label: `Tiêu đề cấp ${level}`,
    keys: `Control+Alt+${level}`,
    run: () => chain().toggleHeading({ level }).run(),
    pressed: (e) => e.isActive("heading", { level }),
  });
  const align = (to: "left" | "center" | "right", label: string, keys: string): Tool => ({
    icon: to,
    label,
    keys,
    run: () => chain().setTextAlign(to).run(),
    pressed: (e) => (to === "left" ? !e.isActive({ textAlign: "center" }) && !e.isActive({ textAlign: "right" }) : e.isActive({ textAlign: to })),
  });
  const block = (icon: "bulletList" | "orderedList" | "quote" | "codeBlock", node: string, label: string, keys: string, run: () => void): Tool => ({
    icon,
    label,
    keys,
    run,
    pressed: (e) => e.isActive(node),
  });

  return [
    ["Hoàn tác", [
      { icon: "undo", label: "Hoàn tác", keys: "Control+Z", run: () => chain().undo().run(), off: (e) => !e.can().undo() },
      { icon: "redo", label: "Làm lại", keys: "Control+Shift+Z", run: () => chain().redo().run(), off: (e) => !e.can().redo() },
    ]],
    ["Đoạn", [
      { icon: "paragraph", label: "Đoạn thường", keys: "Control+Alt+0", run: () => chain().setParagraph().run(), pressed: (e) => e.isActive("paragraph") },
      heading(2),
      heading(3),
      heading(4),
    ]],
    ["Chữ", [
      mark("bold", "Đậm", "Control+B"),
      mark("italic", "Nghiêng", "Control+I"),
      mark("underline", "Gạch dưới", "Control+U"),
      mark("strike", "Gạch ngang", "Control+Shift+S"),
      mark("highlight", "Tô sáng", "Control+Shift+H"),
      mark("code", "Mã trong dòng", "Control+E"),
    ]],
    ["Chỉ số", [mark("superscript", "Chỉ số trên", "Control+."), mark("subscript", "Chỉ số dưới", "Control+,")]],
    ["Căn lề", [align("left", "Căn trái", "Control+Shift+L"), align("center", "Căn giữa", "Control+Shift+E"), align("right", "Căn phải", "Control+Shift+R")]],
    ["Khối", [
      block("bulletList", "bulletList", "Danh sách chấm", "Control+Shift+8", () => chain().toggleBulletList().run()),
      block("orderedList", "orderedList", "Danh sách số", "Control+Shift+7", () => chain().toggleOrderedList().run()),
      block("quote", "blockquote", "Trích dẫn", "Control+Shift+B", () => chain().toggleBlockquote().run()),
      block("codeBlock", "codeBlock", "Khối mã", "Control+Alt+C", () => chain().toggleCodeBlock().run()),
      { icon: "rule", label: "Đường kẻ ngang", run: () => chain().setHorizontalRule().run() },
    ]],
    ["Chèn", [
      { icon: "link", label: "Liên kết", keys: "Control+K", run: onLink, pressed: (e) => e.isActive("link") },
      { icon: "unlink", label: "Bỏ liên kết", run: () => chain().extendMarkRange("link").unsetLink().run(), off: (e) => !e.isActive("link") },
      { icon: "image", label: "Thêm ảnh", run: onImage },
      { icon: "youtube", label: "Thêm video YouTube", run: onYoutube },
    ]],
    ["Xóa định dạng", [{ icon: "clear", label: "Xóa định dạng", run: () => chain().unsetAllMarks().clearNodes().unsetTextAlign().run() }]],
  ];
}
