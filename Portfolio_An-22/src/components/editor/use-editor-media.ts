import type { Editor } from "@tiptap/react";
import { useEffect, useRef } from "react";
import { addYoutube, uploadImage } from "@/app/admin/media-actions";
import { youtubeId } from "@/lib/admin/post-state";
import type { Previews } from "./media-nodes";
import { shrinkImage } from "./shrink-image";
import type { usePost } from "./use-post";

const NEED_TITLE = "Đặt tiêu đề trước khi thêm ảnh hoặc video.";
const ADDED = "Đã thêm. Bấm Lưu để giữ lại.";

/** Uploading pictures, the cover and videos for the post being written. */
export function useEditorMedia(editor: Editor | null, post: ReturnType<typeof usePost>, previews: Previews) {
  const { fields, saved, setMessage, change, busy, run, store } = post;

  /** Pictures waiting their turn, so one pasted during a save or an upload is not lost. */
  const queue = useRef<File[]>([]);

  /** A picture or video needs a post to belong to: the first one saves a private draft. */
  async function postId() {
    if (saved.id) return saved.id;
    if (!fields.title.trim()) {
      setMessage(NEED_TITLE);
      return null;
    }
    // Inserting then marks the form as changed, so a state picked in the form still has to be saved.
    return store("draft", JSON.stringify(editor!.getJSON()));
  }

  /** Returns the new media row's id, or null after saying why not. */
  async function upload(picked: File, id: string) {
    const blob = await shrinkImage(picked).catch(() => null);
    if (!blob) {
      setMessage("Không đọc được ảnh này.");
      return null;
    }
    const form = new FormData();
    form.set("postId", id);
    form.set("file", blob, "anh");
    const result = await uploadImage(form);
    if (!result.ok) {
      setMessage(result.error);
      return null;
    }
    previews[result.id] = { url: result.url };
    return result.id;
  }

  function addImages(files: File[]) {
    queue.current.push(...files);
    sendQueued();
  }

  function sendQueued() {
    void run("Đang tải ảnh lên", async () => {
      try {
        const id = await postId();
        if (!id) return;
        for (let file = queue.current.shift(); file; file = queue.current.shift()) {
          const mediaId = await upload(file, id);
          if (!mediaId) return;
          editor!.chain().focus().insertContentAt(editor!.state.selection.to, { type: "image", attrs: { mediaId } }).run();
          setMessage(ADDED);
        }
      } finally {
        // After a failure the rest is dropped, not retried for ever.
        queue.current = [];
      }
    });
  }

  useEffect(() => {
    if (!busy && queue.current.length) sendQueued();
  });

  function addCover(file: File) {
    void run("Đang tải ảnh bìa lên", async () => {
      const id = await postId();
      const mediaId = id && (await upload(file, id));
      if (!mediaId) return;
      change({ coverId: mediaId, coverAlt: "" });
      setMessage(ADDED);
    });
  }

  /** At the top of the body it opens a video post. Returns what went wrong, or null. */
  async function addVideo(address: string, at: "top" | "cursor") {
    // Before anything is saved for it.
    if (!youtubeId(address)) return "Đây không phải địa chỉ một video YouTube.";
    if (!saved.id && !fields.title.trim()) return NEED_TITLE;
    let problem: string | null = "Chưa thêm được. Thử lại sau một lúc.";
    await run("Đang thêm video", async () => {
      const id = await postId();
      if (!id) return;
      const result = await addYoutube(id, address);
      if (!result.ok) return void (problem = result.error);
      previews[result.id] = { youtubeId: result.youtubeId };
      const node = { type: "youtube", attrs: { mediaId: result.id } };
      editor!.chain().focus().insertContentAt(at === "top" ? 0 : editor!.state.selection.to, node).run();
      setMessage(ADDED);
      problem = null;
    });
    return problem;
  }

  return { addImages, addCover, addVideo };
}
