"use client";

import { useRef, useState } from "react";
import { savePost, type PostInput, type SaveResult } from "@/app/admin/post-actions";
import type { Question } from "@/components/admin/confirm-dialog";
import { slugify, stateLabel, type PostState } from "@/lib/admin/post-state";
import { useLeaveWarning } from "./use-leave-warning";

export type SavedPost = Omit<PostInput, "id" | "seenAt" | "content"> & { id: string; updatedAt: string; publishedAt: string | null; content: unknown };
export type Fields = Omit<PostInput, "id" | "seenAt" | "content">;

export const OFFLINE = "Không gửi được lên máy chủ. Chữ vẫn còn đây, kiểm tra mạng rồi thử lại.";

const blank = (topicId: string): Fields => ({ title: "", slug: "", excerpt: "", topicId, kind: "article", state: "draft", tags: [], coverId: null, coverAlt: "" });

function fieldsOf({ title, slug, excerpt, topicId, kind, state, tags, coverId, coverAlt }: SavedPost): Fields {
  return { title, slug, excerpt, topicId, kind, state, tags, coverId, coverAlt };
}

/** The form's values, what has been saved of them, and saving. */
export function usePost(post: SavedPost | null, firstTopic: string, ask: (question: Question) => Promise<boolean>) {
  const [fields, setFields] = useState<Fields>(() => (post ? fieldsOf(post) : blank(firstTopic)));
  const [saved, setSaved] = useState({
    id: post?.id ?? null,
    slug: post?.slug ?? "",
    state: post?.state ?? null,
    publishedAt: post?.publishedAt ?? null,
    updatedAt: post?.updatedAt ?? null,
  });
  const seenAt = useRef(post?.updatedAt ?? null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const working = useRef(false);
  const version = useRef(0);
  // The ref is for the leave warning's listeners, the state for what the writer reads.
  const dirty = useRef(false);
  const [unsaved, setUnsaved] = useState(false);
  const followTitle = useRef(!post || post.slug === slugify(post.title));
  useLeaveWarning(dirty, ask);

  function mark(changed: boolean) {
    dirty.current = changed;
    setUnsaved(changed);
  }

  function touch() {
    version.current += 1;
    mark(true);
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
      const text = `Bài này đã được lưu ở nơi khác (đang là ${stateLabel[result.newer.state]}). Ghi đè bằng bản ở đây (${stateLabel[state]})?`;
      if (await ask({ title: "Ghi đè bản mới hơn?", text, yes: "Ghi đè" })) {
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
    setSaved({ id: result.id, slug: fields.slug, state: result.state, publishedAt: result.publishedAt, updatedAt: result.updatedAt });
    if (version.current === sent) mark(false);
    setMessage(result.warning ?? "");
    return result.id;
  }

  return { fields, saved, message, setMessage, busy, change, touch, run, store, unsaved, mark };
}
