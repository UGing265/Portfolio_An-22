"use client";

import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { safeHref } from "@/lib/post-content";
import { fieldClass, quietButton } from "./field";

export type PanelKind = "link" | "youtube";

type Props = {
  kind: PanelKind;
  editor: Editor;
  addVideo: (address: string) => Promise<string | null>;
  close: () => void;
};

/** A link or a video address, asked beside the toolbar. The editor keeps its selection meanwhile. */
export function ToolbarPanel({ kind, editor, addVideo, close }: Props) {
  const [value, setValue] = useState(() => (kind === "link" ? ((editor.getAttributes("link").href as string) ?? "") : ""));
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function back() {
    close();
    editor.commands.focus();
  }

  function link() {
    // Built when needed: focus() moves the cursor at once, even if the chain is never run.
    const chain = () => editor.chain().focus().extendMarkRange("link");
    const text = value.trim();
    if (!text) {
      chain().unsetLink().run();
      return close();
    }
    const href = /^([a-z][a-z0-9+.-]*:|\/)/i.test(text) ? text : `https://${text}`;
    if (!safeHref(href)) return setError("Liên kết này không được phép. Dùng địa chỉ http, https, mailto hoặc đường dẫn trong trang.");
    if (editor.state.selection.empty && !editor.isActive("link")) chain().insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href } }] }).run();
    else chain().setLink({ href }).run();
    close();
  }

  async function video() {
    if (sending) return;
    setSending(true);
    setError("");
    const problem = await addVideo(value);
    setSending(false);
    if (problem) setError(problem);
    else close();
  }

  const apply = () => void (kind === "link" ? link() : video());

  return (
    <div
      role="group"
      aria-label={kind === "link" ? "Liên kết" : "Video YouTube"}
      className="pop origin-top border-t border-night/15 p-2"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        back();
      }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 grow basis-60 text-sm">
          {kind === "link" ? "Địa chỉ liên kết (để trống để bỏ)" : "Địa chỉ video YouTube"}
          <input
            autoFocus
            value={value}
            spellCheck={false}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              // The editor is inside a form: Enter here must not save the post.
              event.preventDefault();
              apply();
            }}
            className={fieldClass}
          />
        </label>
        <button type="button" disabled={sending} onClick={apply} className={quietButton}>
          {kind === "link" ? "Gắn" : "Chèn"}
        </button>
        <button type="button" onClick={back} className={quietButton}>
          Đóng
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm text-[#a4161a]">
          {error}
        </p>
      )}
    </div>
  );
}
