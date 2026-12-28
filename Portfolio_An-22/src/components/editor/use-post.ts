"use client";

import { useRef, useState } from "react";
import { savePost, type PostInput, type SaveResult } from "@/app/admin/post-actions";
import { slugify, stateLabel, type PostState } from "@/lib/admin/post-state";
import { useLeaveWarning } from "./use-leave-warning";

export type SavedPost = Omit<PostInput, "id" | "seenAt" | "content"> & { id: string; updatedAt: string; publishedAt: string | null; content: unknown };
export type Fields = Pick<PostInput, "title" | "slug" | "excerpt" | "topicId" | "kind" | "state">;

export const OFFLINE = "Không gửi được lên máy chủ. Chữ vẫn còn đây, kiểm tra mạng rồi thử lại.";

/** The form's values, what has been saved of them, and saving. */
export function usePost(post: SavedPost | null, firstTopic: string) {
  const [fields, setFields] = useState<Fields>(
    post
      ? { title: post.title, slug: post.slug, excerpt: post.excerpt, topicId: post.topicId, kind: post.kind, state: post.state }
      : { title: "", slug: "", excerpt: "", topicId: firstTopic, kind: "article", state: "draft" },
  );
  const [saved, setSaved] = useState({ id: post?.id ?? null, state: post?.state ?? null, publishedAt: post?.publishedAt ?? null });
  const seenAt = useRef(post?.updatedAt ?? null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const working = useRef(false);
  const version = useRef(0);
  const dirty = useRef(false);
  const followTitle = useRef(!post || post.slug === slugify(post.title));
  useLeaveWarning(dirty);

  function touch() {
    version.current += 1;
    dirty.current = true;
  }

  function change(patch: Partial<Fields>) {
    touch();
    if (patch.slug !== undefined) followTitle.current = patch.slug === "";
    setFields((old) => {
      const next = { ...old, ...patch };
      if (patch.title !== undefined && followTitle.current && !saved.publishedAt) next.slug = slugify(patch.title);
      return next;
    });
  }

  /** One thing at a time, so nothing is sent twice. */
  async function run(label: string, work: () => Promise<void>) {
    if (working.current) return;
    working.current = true;
    setBusy(label);
    setMessage("");
    try {
      await work();
    } catch {
      setMessage(OFFLINE);
    } finally {
      working.current = false;
      setBusy("");
    }
  }

  /** Stores the form as it is now. Returns the post's id, or null after saying why not. */
  async function store(state: PostState, content: string) {
    const sent = version.current;
    const send = () => savePost({ ...fields, state, id: saved.id, seenAt: seenAt.current, content });
    let result: SaveResult = await send();
    if (!result.ok && result.newer) {
      const question = `Bài này đã được lưu ở nơi khác (đang là ${stateLabel[result.newer.state]}). Ghi đè bằng bản ở đây (${stateLabel[state]})?`;
      if (window.confirm(question)) {
        seenAt.current = result.newer.updatedAt;
        result = await send();
      }
    }
    if (!result.ok) {
      setMessage(result.error);
      return null;
    }
    // A query, not a new path: the same page stays mounted even if the server redraws it.
    if (!saved.id) window.history.replaceState(null, "", `/admin/posts/new?id=${result.id}`);
    seenAt.current = result.updatedAt;
    setSaved({ id: result.id, state: result.state, publishedAt: result.publishedAt });
    if (version.current === sent) dirty.current = false;
    setMessage(result.warning ?? "Đã lưu.");
    return result.id;
  }

  return { fields, saved, message, setMessage, busy, change, touch, run, store, dirty };
}
