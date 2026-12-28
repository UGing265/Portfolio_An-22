"use client";

import { useEditorState, type Editor } from "@tiptap/react";

const ICONS = {
  bold: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z",
  italic: "M11 5h6M7 19h6M14 5l-4 14",
  strike: "M5 12h14M16 7c-1-1.5-2.5-2-4-2-2.5 0-4 1.3-4 3 0 1 .5 1.8 1.5 2.3M8 17c1 1.500 2.500 2 4 2 2.500 0 4-1.300 4-3 0-.700-.200-1.300-.600-1.800",
  code: "M9 7l-5 5 5 5M15 7l5 5-5 5",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  h2: "M4 6v12M12 6v12M4 12h8M15 10c.500-2 5-2.500 5 .500 0 2-3 4-5 7.500h5",
  h3: "M4 6v12M12 6v12M4 12h8M15 9h5l-3 4c4-.500 4 5 .500 5-1 0-2-.300-2.500-1",
  bulletList: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  orderedList: "M10 6h10M10 12h10M10 18h10M4 5l1.500-1v5M3.500 15.500c.500-1.500 3-1 2.500.500L3.500 19H6.500",
  quote: "M5 5v14M10 8h10M10 12h10M10 16h6",
  codeBlock: "M4 4h16v16H4zM10 9l-3 3 3 3M14 9l3 3-3 3",
  rule: "M4 12h16",
  image: "M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15 9h.01",
  youtube: "M3 6h18v12H3zM10 9l5 3-5 3z",
};

type Props = { editor: Editor; disabled: boolean; onLink: () => void; onImage: () => void; onYoutube: () => void };

export function Toolbar({ editor, disabled, onLink, onImage, onYoutube }: Props) {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bulletList: e.isActive("bulletList"),
      orderedList: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
    }),
  });
  const chain = () => editor.chain().focus();
  const items: [keyof typeof ICONS, string, () => void][] = [
    ["bold", "Đậm", () => chain().toggleBold().run()],
    ["italic", "Nghiêng", () => chain().toggleItalic().run()],
    ["strike", "Gạch ngang", () => chain().toggleStrike().run()],
    ["code", "Mã trong dòng", () => chain().toggleCode().run()],
    ["link", "Liên kết", onLink],
    ["h2", "Tiêu đề lớn", () => chain().toggleHeading({ level: 2 }).run()],
    ["h3", "Tiêu đề nhỏ", () => chain().toggleHeading({ level: 3 }).run()],
    ["bulletList", "Danh sách chấm", () => chain().toggleBulletList().run()],
    ["orderedList", "Danh sách số", () => chain().toggleOrderedList().run()],
    ["quote", "Trích dẫn", () => chain().toggleBlockquote().run()],
    ["codeBlock", "Khối mã", () => chain().toggleCodeBlock().run()],
    ["rule", "Đường kẻ ngang", () => chain().setHorizontalRule().run()],
    ["image", "Thêm ảnh", onImage],
    ["youtube", "Thêm video YouTube", onYoutube],
  ];

  return (
    <div role="toolbar" aria-label="Định dạng" className="sticky top-16 z-10 flex flex-wrap gap-1 border-b border-night/20 bg-white p-1">
      {items.map(([name, label, run]) => {
        const pressed = name in active ? active[name as keyof typeof active] : undefined;
        return (
          <button
            key={name}
            type="button"
            aria-label={label}
            title={label}
            aria-pressed={pressed}
            disabled={disabled}
            // A mouse click leaves the caret where it is, so typing goes on at once.
            onMouseDown={(event) => event.preventDefault()}
            onClick={run}
            className={`grid size-9 cursor-pointer place-items-center rounded disabled:opacity-40 ${pressed ? "bg-cobalt text-white" : "hover:bg-night/10"}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
              <path d={ICONS[name]} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
