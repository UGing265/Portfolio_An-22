"use client";

import "./editor.css";
import { EditorContent, useEditor, type Content } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { addYoutube, uploadImage } from "@/app/admin/media-actions";
import { deletePost } from "@/app/admin/post-actions";
import { safeHref } from "@/lib/post-content";
import { quietButton } from "./field";
import { mediaNodes, type Previews } from "./media-nodes";
import { PostFields } from "./post-fields";
import { shrinkImage } from "./shrink-image";
import { Toolbar } from "./toolbar";
import { usePost, type SavedPost } from "./use-post";

type Props = { post: SavedPost | null; topics: { id: string; name: string }[]; previews: Previews };

export function PostEditor({ post, topics, previews: initial }: Props) {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const { fields, saved, message, setMessage, busy, change, touch, run, store, dirty } = usePost(post, topics[0]?.id ?? "");
  // One object for the editor's life: the media nodes read it when they appear.
  const [previews] = useState(() => ({ ...initial }));
  const [extensions] = useState(() => [
    // Only what lib/post-content.ts allows.
    StarterKit.configure({
      underline: false,
      heading: { levels: [2, 3] },
      link: { openOnClick: false, isAllowedUri: (url) => safeHref(url) !== null },
    }),
    ...mediaNodes(previews),
  ]);
  const editor = useEditor({
    extensions,
    content: (post?.content ?? "") as Content,
    immediatelyRender: false,
    onUpdate: touch,
    editorProps: { attributes: { class: "post-editor", role: "textbox", "aria-multiline": "true", "aria-label": "Nội dung bài" } },
  });

  function save() {
    if (fields.state === "public" && saved.state !== "public" && !window.confirm("Đăng công khai? Ai cũng đọc được bài này.")) return;
    void run("Đang lưu", async () => void (await store(fields.state, JSON.stringify(editor!.getJSON()))));
  }

  function link() {
    const answer = window.prompt("Địa chỉ liên kết (để trống để bỏ liên kết)", editor!.getAttributes("link").href ?? "");
    if (answer === null) return;
    const chain = editor!.chain().focus().extendMarkRange("link");
    const text = answer.trim();
    if (!text) return void chain.unsetLink().run();
    const href = /^([a-z][a-z0-9+.-]*:|\/)/i.test(text) ? text : `https://${text}`;
    if (!safeHref(href)) return setMessage("Liên kết này không được phép. Dùng địa chỉ http, https, mailto hoặc đường dẫn trong trang.");
    if (editor!.state.selection.empty && !editor!.isActive("link")) chain.insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
  }

  /** A picture or video needs a post to belong to: the first one saves a private draft. */
  async function postId() {
    if (saved.id) return saved.id;
    if (!fields.title.trim()) {
      setMessage("Đặt tiêu đề trước khi thêm ảnh hoặc video.");
      return null;
    }
    // Inserting then marks the form as changed, so a state picked in the form still has to be saved.
    return store("draft", JSON.stringify(editor!.getJSON()));
  }

  function insert(type: "image" | "youtube", mediaId: string) {
    editor!.chain().focus().insertContentAt(editor!.state.selection.to, { type, attrs: { mediaId } }).run();
    setMessage("Đã thêm. Bấm Lưu để giữ lại trong bài.");
  }

  function addImage(picked: File) {
    void run("Đang tải ảnh lên", async () => {
      const blob = await shrinkImage(picked).catch(() => null);
      if (!blob) return setMessage("Không đọc được ảnh này.");
      const id = await postId();
      if (!id) return;
      const form = new FormData();
      form.set("postId", id);
      form.set("file", blob, "anh");
      const result = await uploadImage(form);
      if (!result.ok) return setMessage(result.error);
      previews[result.id] = { url: result.url };
      insert("image", result.id);
    });
  }

  function addVideo() {
    const address = window.prompt("Địa chỉ video YouTube");
    if (!address) return;
    void run("Đang thêm video", async () => {
      const id = await postId();
      if (!id) return;
      const result = await addYoutube(id, address);
      if (!result.ok) return setMessage(result.error);
      previews[result.id] = { youtubeId: result.youtubeId };
      insert("youtube", result.id);
    });
  }

  function remove() {
    if (!window.confirm("Xóa bài này cùng ảnh của nó? Không lấy lại được.")) return;
    void run("Đang xóa", async () => {
      const result = await deletePost(saved.id!);
      if (!result.ok) return setMessage(result.error);
      dirty.current = false;
      router.push("/admin");
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-4xl font-bold uppercase">{saved.id ? "Sửa bài" : "Bài mới"}</h1>
        <Link href="/admin" className="text-cobalt underline underline-offset-4">
          Về danh sách
        </Link>
      </div>
      <PostFields fields={fields} change={change} topics={topics} />
      <div className="rounded border border-night/25 bg-white">
        {editor && <Toolbar editor={editor} disabled={!!busy} onLink={link} onImage={() => file.current!.click()} onYoutube={addVideo} />}
        <EditorContent editor={editor} />
      </div>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = "";
          if (picked) addImage(picked);
        }}
      />
      <p role="status" className="empty:hidden">
        {busy || message}
      </p>
      <div className="flex flex-wrap justify-between gap-3">
        <button type="submit" disabled={!!busy || !editor} className="primary-button on-light cursor-pointer rounded px-6 py-2 font-semibold disabled:opacity-60">
          {fields.state === "draft" ? "Lưu nháp" : fields.state === "public" && saved.state !== "public" ? "Đăng công khai" : "Lưu"}
        </button>
        {saved.id && (
          <button type="button" disabled={!!busy} onClick={remove} className={quietButton}>
            Xóa bài
          </button>
        )}
      </div>
    </form>
  );
}
