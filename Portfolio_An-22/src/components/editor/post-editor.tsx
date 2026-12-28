"use client";

import "./editor.css";
import { EditorContent, useEditor, useEditorState, type Content } from "@tiptap/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deletePost } from "@/app/admin/post-actions";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { MAX } from "@/lib/admin/post-state";
import { kindLabel } from "@/lib/post-content";
import { CoverField } from "./cover-field";
import { EditorBar } from "./editor-bar";
import { editorExtensions } from "./extensions";
import { fieldClass, quietButton } from "./field";
import type { Previews } from "./media-nodes";
import { PostFields } from "./post-fields";
import { PreviewDialog } from "./preview-dialog";
import { previewOf } from "./preview-of";
import { Toolbar } from "./toolbar";
import { ToolbarPanel, type PanelKind } from "./toolbar-panel";
import { useEditorMedia } from "./use-editor-media";
import { usePost, type Fields, type SavedPost } from "./use-post";
import { VideoField } from "./video-field";

type Props = { post: SavedPost | null; topics: { id: string; name: string }[]; previews: Previews; usedTags: string[] };
const imagesIn = (list: FileList | undefined) => [...(list ?? [])].filter((file) => file.type.startsWith("image/"));
export function PostEditor({ post, topics, previews: initial, usedTags }: Props) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const { ask, dialog } = useConfirm();
  const state = usePost(post, topics[0]?.id ?? "", ask);
  const { fields, saved, message, setMessage, busy, change, touch, run, store, unsaved, mark } = state;
  const [panel, setPanel] = useState<PanelKind | null>(null);
  const [preview, setPreview] = useState<ReturnType<typeof previewOf> | null>(null);
  // One object for the editor's life: the media nodes read it when they appear.
  const [previews] = useState(() => ({ ...initial }));
  const [extensions] = useState(() => editorExtensions(previews));
  // The editor keeps the first handlers it was given, so they reach the present ones through this.
  const images = useRef<(files: File[]) => void>(null);
  const editor = useEditor({
    extensions,
    content: (post?.content ?? "") as Content,
    immediatelyRender: false,
    onUpdate: touch,
    // An empty first transaction, or the word count and video check read the editor as empty.
    onCreate: ({ editor: e }) => e.view.dispatch(e.state.tr),
    editorProps: {
      attributes: { class: "post-editor", role: "textbox", "aria-multiline": "true", "aria-label": "Nội dung bài" },
      handlePaste: (_view, event) => {
        const files = imagesIn(event.clipboardData?.files);
        // Text copied from a word processor comes with a picture of itself: keep the text.
        if (!files.length || event.clipboardData!.getData("text/plain")) return false;
        images.current!(files);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = imagesIn(event.dataTransfer?.files);
        // A picture dragged within the text also arrives as a file: that is a move, not an upload.
        if (moved || !files.length) return false;
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
        if (at) editor?.commands.setTextSelection(at.pos);
        images.current!(files);
        return true;
      },
      handleKeyDown: (_view, event) => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return false;
        event.preventDefault(); // the browser's own Ctrl+K
        setPanel("link");
        return true;
      },
    },
  });
  const { addImages, addCover, addVideo } = useEditorMedia(editor, state, previews);
  const hasVideo = useEditorState({ editor, selector: ({ editor: e }) => !!e?.getJSON().content?.some((node) => node.type === "youtube") });

  function save() {
    void run("Đang lưu", async () => {
      if (fields.state === "public" && saved.state !== "public" && !(await ask({ title: "Đăng công khai?", text: "Ai cũng đọc được bài này.", yes: "Đăng" }))) return;
      await store(fields.state, JSON.stringify(editor!.getJSON()));
    });
  }

  useEffect(() => {
    images.current = addImages;
    const keys = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      if (!document.querySelector("dialog[open]")) form.current!.requestSubmit();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });

  async function remove() {
    if (!(await ask({ title: "Xóa bài này?", text: `“${fields.title}” sẽ mất cùng ảnh của nó. Không lấy lại được.`, yes: "Xóa bài" }))) return;
    void run("Đang xóa", async () => {
      const result = await deletePost(saved.id!);
      if (!result.ok) return setMessage(result.error);
      mark(false);
      router.push("/admin");
    });
  }

  const cover = fields.coverId ? previews[fields.coverId] : undefined;

  return (
    <>
      <form
        ref={form}
        onSubmit={(event) => {
          event.preventDefault();
          if (editor) save();
        }}
        className="space-y-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-4xl font-bold uppercase leading-[1.2]">{saved.id ? "Sửa bài" : "Bài mới"}</h1>
          <Link href="/admin" className="text-cobalt underline underline-offset-4">
            Về danh sách
          </Link>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 space-y-4">
            <fieldset>
              <legend className="sr-only">Loại bài</legend>
              <div className="flex flex-wrap gap-2">
                {Object.entries(kindLabel).map(([value, label]) => (
                  <label key={value} className="press cursor-pointer rounded border border-night/25 bg-white px-4 py-2 has-checked:border-night has-checked:bg-night has-checked:text-fuselage has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cobalt">
                    <input type="radio" name="kind" value={value} checked={fields.kind === value} onChange={() => change({ kind: value as Fields["kind"] })} className="sr-only" />
                    {value === "video" ? "Video YouTube" : label}
                  </label>
                ))}
              </div>
            </fieldset>
            {fields.kind === "video" && <VideoField present={!!hasVideo} disabled={!!busy || !editor} add={(address) => addVideo(address, "top")} />}
            <label className="block">
              Tiêu đề
              <input name="title" value={fields.title} maxLength={MAX.title} onChange={(e) => change({ title: e.target.value })} className={`${fieldClass} text-xl font-semibold`} />
            </label>
            <div className="rounded border border-night/25 bg-white">
              {editor && (
                <div className="sticky top-16 z-10 rounded-t border-b border-night/20 bg-white">
                  <Toolbar editor={editor} disabled={!!busy} onLink={() => setPanel("link")} onImage={() => file.current!.click()} onYoutube={() => setPanel("youtube")} />
                  {panel && <ToolbarPanel key={panel} kind={panel} editor={editor} addVideo={(address) => addVideo(address, "cursor")} close={() => setPanel(null)} />}
                </div>
              )}
              <EditorContent editor={editor} />
            </div>
            <input
              ref={file}
              type="file"
              accept="image/*"
              multiple
              hidden
              aria-label="Tệp ảnh trong bài"
              onChange={(event) => {
                const picked = imagesIn(event.target.files ?? undefined);
                event.target.value = "";
                if (picked.length) addImages(picked);
              }}
            />
          </div>
          <div className="min-w-0 space-y-5">
            <PostFields fields={fields} change={change} topics={topics} usedTags={usedTags} oldAddress={saved.state === "public" && fields.slug !== saved.slug ? saved.slug : null} />
            <CoverField
              url={fields.coverId ? (cover && "url" in cover ? cover.url : "") : null}
              alt={fields.coverAlt}
              disabled={!!busy || !editor}
              onPick={addCover}
              onRemove={() => change({ coverId: null, coverAlt: "" })}
              onAlt={(coverAlt) => change({ coverAlt })}
            />
            {saved.id && (
              <button type="button" disabled={!!busy} onClick={remove} className={quietButton}>
                Xóa bài
              </button>
            )}
          </div>
        </div>
        <EditorBar
          editor={editor}
          state={fields.state}
          setState={(value) => change({ state: value })}
          submit={fields.state === "draft" ? "Lưu nháp" : fields.state === "public" && saved.state !== "public" ? "Đăng công khai" : "Lưu"}
          busy={busy}
          message={message}
          unsaved={unsaved}
          savedAt={saved.updatedAt}
          onPreview={() => setPreview(previewOf(fields, editor!.getJSON(), previews, saved.publishedAt, topics))}
        />
      </form>
      {preview && <PreviewDialog {...preview} close={() => setPreview(null)} />}
      {dialog}
    </>
  );
}
