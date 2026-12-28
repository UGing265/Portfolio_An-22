"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deletePost } from "@/app/admin/post-actions";
import { useConfirm } from "./confirm-dialog";

const item = "press block w-full cursor-pointer px-4 py-2 text-left hover:bg-night/10";

/** The three dots of a row: edit, view (a public post only), delete. */
export function RowMenu({ id, title, slug, open: viewable }: { id: string; title: string; slug: string; open: boolean }) {
  const router = useRouter();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { ask, dialog } = useConfirm();

  async function remove() {
    setOpen(false);
    // Back to the dots first, so that the dialog returns there.
    button.current!.focus();
    if (!(await ask({ title: "Xóa bài này?", text: `“${title}” sẽ mất cùng ảnh của nó. Không lấy lại được.`, yes: "Xóa bài" }))) return;
    setBusy(true);
    setError("");
    const result = await deletePost(id).catch(() => ({ ok: false as const, error: "Không gửi được lên máy chủ. Kiểm tra mạng rồi thử lại." }));
    if (!result.ok) setError(result.error);
    else router.refresh();
    setBusy(false);
  }

  return (
    <div
      className="relative inline-block text-left"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current!.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        aria-label={`Thao tác với bài “${title}”`}
        aria-expanded={open}
        disabled={busy}
        // Safari does not focus a clicked button, and the menu closes when the focus leaves.
        onClick={(event) => {
          event.currentTarget.focus();
          setOpen(!open);
        }}
        className="press grid size-10 cursor-pointer place-items-center rounded hover:bg-night/10 disabled:opacity-40"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      {open && (
        <ul className="pop origin-top-right absolute right-0 z-20 w-40 rounded border border-night/20 bg-white py-1 shadow-lg">
          <li>
            <Link href={`/admin/posts/${id}`} className={item}>
              Sửa
            </Link>
          </li>
          {viewable && (
            <li>
              <Link href={`/blog/${slug}`} className={item}>
                Xem
              </Link>
            </li>
          )}
          <li>
            <button type="button" onClick={remove} className={`${item} text-[#a4161a]`}>
              Xóa
            </button>
          </li>
        </ul>
      )}
      {error && (
        <p role="alert" className="absolute right-0 z-10 w-56 rounded bg-night p-2 text-sm text-fuselage">
          {error}
        </p>
      )}
      {dialog}
    </div>
  );
}
