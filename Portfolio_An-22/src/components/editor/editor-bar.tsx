import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { stateLabel, type PostState } from "@/lib/admin/post-state";
import { quietButton } from "./field";

const time = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

type Props = {
  editor: Editor | null;
  state: PostState;
  setState: (state: PostState) => void;
  submit: string;
  busy: string;
  message: string;
  unsaved: boolean;
  savedAt: string | null;
  onPreview: () => void;
};

/** State, preview and save, always at the foot of the window. */
export function EditorBar({ editor, state, setState, submit, busy, message, unsaved, savedAt, onPreview }: Props) {
  const words = useEditorState({
    editor,
    selector: ({ editor: e }) => e?.state.doc.textBetween(0, e.state.doc.content.size, " ", " ").split(/\s+/).filter(Boolean).length ?? 0,
  });
  return (
    <div className="sticky bottom-0 z-20 -mx-4 border-t border-night/20 bg-white px-4 py-3 sm:-mx-6 sm:px-6">
      <p role="status" className="mb-2 break-words empty:hidden">
        {busy || message}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="mr-auto text-sm text-steel">
          {words} từ ·{" "}
          {unsaved ? <strong className="text-night">Có thay đổi chưa lưu</strong> : savedAt ? `Đã lưu lúc ${time.format(new Date(savedAt))}` : "Chưa lưu"}
        </p>
        <label className="flex items-center gap-2">
          Trạng thái
          <select name="state" value={state} onChange={(e) => setState(e.target.value as PostState)} className="min-h-11 rounded border border-night/25 bg-white px-2">
            {Object.entries(stateLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" disabled={!editor} onClick={onPreview} className={`${quietButton} min-h-11`}>
          Xem trước
        </button>
        <button type="submit" disabled={!!busy || !editor} aria-keyshortcuts="Control+S" title="Ctrl+S" className="primary-button on-light min-h-11 cursor-pointer rounded px-5 font-semibold disabled:opacity-60">
          {submit}
        </button>
      </div>
    </div>
  );
}
